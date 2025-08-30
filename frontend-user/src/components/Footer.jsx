import React from 'react'
import { assets } from '../assets/assets'
import '../styles/Footer.css'

const Footer = () => {
  return (
    <div className="footer">
      <div className="footer-main">
        <div className="footer-intro">
          <img src={assets.logo} className="footer-logo" alt="" />
          <p className="footer-desc">
            Forever là thương hiệu thời trang hiện đại, luôn đổi mới trong thiết kế để đem đến trải nghiệm tuyệt vời cho khách hàng. Chúng tôi cam kết chất lượng và dịch vụ tốt nhất.
          </p>
        </div>

        <div className="footer-company">
          <p className="footer-title">CÔNG TY</p>
          <ul className="footer-list">
            <li>Trang chủ</li>
            <li>Giới thiệu</li>
            <li>Giao hàng</li>
            <li>Chính sách bảo mật</li>
          </ul>
        </div>

        <div className="footer-contact">
          <p className="footer-title">LIÊN HỆ</p>
          <ul className="footer-list">
            <li>+1-212-456-7890</li>
            <li>contact@foreveryou.com</li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <hr />
        <p className="footer-credit">CÁC HỆ THỐNG THÔNG MINH</p>
      </div>
    </div>
  )
}

export default Footer
