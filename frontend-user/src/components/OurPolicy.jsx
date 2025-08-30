import React from 'react'
import { assets } from '../assets/assets'
import '../styles/OurPolicy.css'

const OurPolicy = () => {
  return (
    <div className="our-policy">
      <div className="our-policy-item">
        <img src={assets.exchange_icon} alt="" />
        <p>Chính sách đổi hàng dễ dàng</p>
        <p>Chúng tôi cung cấp chính sách đổi hàng miễn phí, không rắc rối.</p>
      </div>
      <div className="our-policy-item">
        <img src={assets.quality_icon} alt="" />
        <p>Chính sách hoàn trả trong 7 ngày</p>
        <p>Chúng tôi hỗ trợ hoàn trả miễn phí trong vòng 7 ngày.</p>
      </div>
      <div className="our-policy-item">
        <img src={assets.support_img} alt="" />
        <p>Hỗ trợ khách hàng tốt nhất</p>
        <p>Chúng tôi cung cấp dịch vụ hỗ trợ khách hàng 24/7.</p>
      </div>
    </div>
  )
}

export default OurPolicy
