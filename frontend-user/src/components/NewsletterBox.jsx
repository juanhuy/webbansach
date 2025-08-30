import React from 'react'
import '../styles/NewsletterBox.css'

const NewsletterBox = () => {

  const onSubmitHandler = (event) => {
    event.preventDefault();
  }

  return (
    <div className="newsletter-container">
      <p className="newsletter-title">Đăng ký nhận ưu đãi - Giảm ngay 20%</p>
      <p className="newsletter-subtitle">
        Hãy để lại email để nhận thông tin mới nhất và ưu đãi hấp dẫn từ chúng tôi.
      </p>
      <form onSubmit={onSubmitHandler} className="newsletter-form">
        <input
          className="newsletter-input"
          type="email"
          placeholder="Nhập email của bạn"
          required
        />
        <button type="submit" className="newsletter-button">ĐĂNG KÝ</button>
      </form>
    </div>
  )
}

export default NewsletterBox
