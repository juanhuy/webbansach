import React from 'react'
import { assets } from '../assets/assets'
import '../styles/Hero.css'

const Hero = () => {
  return (
    <div className='hero-container'>
      {/* Hero Left Side */}
      <div className='hero-left'>
        <div className='hero-left-content'>
          <div className='hero-tag'>
            <p className='hero-tag-line'></p>
            <p className='hero-tag-text'>HÀNG MỚI VỀ</p>
          </div>
          <h1 className='hero-title'>Khám phá những thiết kế mới nhất vừa cập bến!</h1>
          <div className='hero-cta'>
            <p className='hero-cta-text'>MUA NGAY</p>
            <p className='hero-cta-line'></p>
          </div>
        </div>
      </div>
      {/* Hero Right Side */}
      <img className='hero-img' src={assets.hero_img} alt="" />
    </div>
  )
}

export default Hero
