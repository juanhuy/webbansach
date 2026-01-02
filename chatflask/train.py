import json
import numpy as np
import pickle
import random
from underthesea import word_tokenize
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Dense, Dropout
from tensorflow.keras.optimizers import SGD

# --- PHẦN 1: XỬ LÝ DỮ LIỆU ---
print("dang xu ly du lieu...")

# Load file intents.json
data_file = open('intents.json', encoding='utf-8').read()
intents = json.loads(data_file)

words = []
classes = []
documents = []
ignore_words = ['?', '!', '.', ',', 'ạ', 'nhé', 'với', 'shop', 'ơi'] # Từ không mang nhiều ý nghĩa

for intent in intents['intents']:
    for pattern in intent['patterns']:
        # Tách từ tiếng Việt bằng underthesea
        w = word_tokenize(pattern)
        words.extend(w)
        documents.append((w, intent['tag']))
        if intent['tag'] not in classes:
            classes.append(intent['tag'])

# Chuẩn hóa: chuyển về chữ thường, loại bỏ từ trùng
words = [w.lower() for w in words if w not in ignore_words]
words = sorted(list(set(words)))
classes = sorted(list(set(classes)))

print(f"-> Tim thay {len(documents)} mau cau va {len(classes)} nhom y dinh.")

# Lưu lại từ điển (QUAN TRỌNG: Cần file này cho hệ thống bán hàng)
pickle.dump(words, open('words.pkl', 'wb'))
pickle.dump(classes, open('classes.pkl', 'wb'))

# --- PHẦN 2: TẠO DATA ĐỂ TRAIN (Bag of Words) ---
training = []
output_empty = [0] * len(classes)

for doc in documents:
    bag = []
    pattern_words = doc[0]
    pattern_words = [word.lower() for word in pattern_words]
    
    # Đánh dấu 1 nếu từ xuất hiện, 0 nếu không
    for w in words:
        bag.append(1) if w in pattern_words else bag.append(0)
    
    output_row = list(output_empty)
    output_row[classes.index(doc[1])] = 1
    
    training.append([bag, output_row])

# Xáo trộn dữ liệu ngẫu nhiên
random.shuffle(training)
training = np.array(training, dtype=object)

# Tách ra Input (X) và Output (Y)
train_x = list(training[:, 0])
train_y = list(training[:, 1])

print("-> Da tao xong du lieu train.")

# --- PHẦN 3: XÂY DỰNG MẠNG NƠ-RON (Neural Network) ---
model = Sequential()
# Lớp Input: Số lượng nơ-ron bằng số lượng từ vựng
model.add(Dense(128, input_shape=(len(train_x[0]),), activation='relu'))
model.add(Dropout(0.5)) # Ngắt kết nối ngẫu nhiên để tránh học vẹt
model.add(Dense(64, activation='relu'))
model.add(Dropout(0.5))
# Lớp Output: Số lượng nơ-ron bằng số nhóm (Intents)
model.add(Dense(len(train_y[0]), activation='softmax'))

# Cấu hình thuật toán học (SGD)
sgd = SGD(learning_rate=0.01, momentum=0.9, nesterov=True)
model.compile(loss='categorical_crossentropy', optimizer=sgd, metrics=['accuracy'])

# --- PHẦN 4: BẮT ĐẦU TRAIN ---
print("-> Bat dau train model (Cho xiu nhe)...")
# epochs=200: Học đi học lại 200 lần
model.fit(np.array(train_x), np.array(train_y), epochs=200, batch_size=5, verbose=1)

# Lưu bộ não lại
model.save('chatbot_model.h5')
print("--- XONG! DA TAO FILE chatbot_model.h5 ---")