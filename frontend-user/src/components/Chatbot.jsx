// src/components/Chatbot/Chatbot.jsx
import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';
import { FaCommentDots, FaPaperPlane, FaTimes } from 'react-icons/fa'; // Icon cho đẹp
import '../styles/Chat.css';

const Chatbot = () => {
  const [isOpen, setIsOpen] = useState(false); // Trạng thái mở/đóng box
  const [messages, setMessages] = useState([
    { sender: 'bot', text: 'Chào bạn! Shop GenZ có thể giúp gì cho bạn?' }
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  
  // Ref để tự động cuộn xuống cuối khi có tin nhắn mới
  const messagesEndRef = useRef(null);

  // Thay đổi URL này thành cổng Node.js của bạn (ví dụ 3000)
  const API_URL = 'http://localhost:3000/api/chat';

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    // 1. Hiển thị tin nhắn người dùng ngay lập tức
    const userMessage = { sender: 'user', text: inputValue };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsLoading(true);

    try {
      // 2. Gọi API sang Node.js
      const response = await axios.post(API_URL, { message: userMessage.text });
      
      // 3. Hiển thị phản hồi của Bot
      const botMessage = { sender: 'bot', text: response.data.reply };
      setMessages((prev) => [...prev, botMessage]);

    } catch (error) {
      console.error("Lỗi Chatbot:", error);
      const errorMessage = { sender: 'bot', text: "Xin lỗi, hệ thống đang bận. Vui lòng thử lại sau!" };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  // Xử lý khi nhấn Enter
  const handleKeyPress = (e) => {
    if (e.key === 'Enter') handleSendMessage();
  };

  return (
    <>
      {/* Nút tròn để mở chat */}
      <button className="chatbot-toggler" onClick={() => setIsOpen(!isOpen)}>
        {isOpen ? <FaTimes /> : <FaCommentDots />}
      </button>

      {/* Khung chat chính */}
      <div className={`chatbot-container ${isOpen ? 'open' : ''}`}>
        <div className="chatbot-header">
          <span>Trợ lý Foo</span>
          <span className="close-btn" onClick={() => setIsOpen(false)}>
            <FaTimes />
          </span>
        </div>

        <div className="chatbox">
          {messages.map((msg, index) => (
            <div key={index} className={`chat-message ${msg.sender}`}>
              {msg.text}
            </div>
          ))}
          {isLoading && (
            <div className="chat-message bot">
              <span className="loading-dots">Đang nhập...</span>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input">
          <input
            type="text"
            placeholder="Nhập tin nhắn..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyPress}
            disabled={isLoading}
          />
          <button onClick={handleSendMessage} disabled={isLoading}>
            <FaPaperPlane />
          </button>
        </div>
      </div>
    </>
  );
};

export default Chatbot;