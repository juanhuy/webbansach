import requests
import json

# Địa chỉ của server Flask đang chạy
url = 'http://127.0.0.1:4000/predict'

# 1. Test chào hỏi
payload1 = {"message": "hi shop"}

# 2. Test hỏi giá
payload2 = {"message": "áo này bao nhiêu tiền"}

# 3. Test câu tào lao (xem nó có bắt được unknown không)
payload3 = {"message": "hôm nay trời đẹp quá"}

def test_bot(data):
    try:
        response = requests.post(url, json=data)
        print(f"Gửi: {data['message']}")
        print("Bot trả lời:", json.dumps(response.json(), indent=4, ensure_ascii=False))
        print("-" * 30)
    except Exception as e:
        print("Lỗi:", e)

print("--- BẮT ĐẦU TEST ---")
test_bot(payload1)
test_bot(payload2)
test_bot(payload3)