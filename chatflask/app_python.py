import numpy as np
from flask import Flask, request, jsonify
from flask_cors import CORS
import pickle
import json
from tensorflow.keras.models import load_model
from underthesea import word_tokenize
import random

app = Flask(__name__)
CORS(app) # Cho phép Node.js gọi vào thoải mái

print("Dang tai mo hinh AI...")
# 1. Load các file quan trọng
model = load_model('chatbot_model.h5')
intents = json.loads(open('intents.json', encoding='utf-8').read())
words = pickle.load(open('words.pkl', 'rb'))
classes = pickle.load(open('classes.pkl', 'rb'))
print("-> Da tai xong! Server san sang.")

# Hàm xử lý câu văn (giống hệt lúc train)
def clean_up_sentence(sentence):
    sentence_words = word_tokenize(sentence)
    sentence_words = [word.lower() for word in sentence_words]
    return sentence_words

# Hàm biến đổi câu thành vector số (Bag of Words)
def bow(sentence, words):
    sentence_words = clean_up_sentence(sentence)
    bag = [0] * len(words)
    for s in sentence_words:
        for i, w in enumerate(words):
            if w == s:
                bag[i] = 1
    return np.array(bag)

# Hàm dự đoán
def predict_class(sentence):
    # Biến đổi câu thành số
    p = bow(sentence, words)
    # Đưa vào não bot để dự đoán
    res = model.predict(np.array([p]))[0]
    
    # Lấy ngưỡng tự tin > 25% mới chấp nhận
    ERROR_THRESHOLD = 0.25
    results = [[i, r] for i, r in enumerate(res) if r > ERROR_THRESHOLD]
    
    # Sắp xếp kết quả (khả năng cao nhất lên đầu)
    results.sort(key=lambda x: x[1], reverse=True)
    
    return_list = []
    for r in results:
        return_list.append({"intent": classes[r[0]], "probability": str(r[1])})
    return return_list

# --- API ENDPOINT ---
@app.route('/predict', methods=['POST'])
def predict():
    try:
        # Nhận tin nhắn từ Node.js
        data = request.json
        message = data['message']
        
        # Dự đoán
        ints = predict_class(message)
        
        # Logic chọn câu trả lời
        if len(ints) > 0:
            tag = ints[0]['intent']
            prob = ints[0]['probability']
            
            # Lấy câu trả lời ngẫu nhiên từ intents.json
            result = "Xin lỗi, shop chưa hiểu ý bạn."
            for i in intents['intents']:
                if i['tag'] == tag:
                    result = random.choice(i['responses'])
                    break
        else:
            tag = "unknown"
            prob = "0"
            result = "Xin lỗi, shop chưa hiểu ý bạn. Vui lòng nói rõ hơn ạ."
            
        # Trả về kết quả JSON
        return jsonify({
            "intent": tag,
            "probability": prob,
            "response": result
        })

    except Exception as e:
        return jsonify({"error": str(e)})

if __name__ == '__main__':
    # Chạy server ở cổng 5000
    app.run(port=4000, debug=True)