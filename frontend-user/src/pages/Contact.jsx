import React from 'react'
import Title from '../components/Title'
import { assets } from '../assets/assets'
import NewsletterBox from '../components/NewsletterBox'
import '../styles/Contact.css'  // <-- Import CSS

const Contact = () => {
  return (
    <div>
      <div className="contact-container">
        <Title text1={'CONTACT'} text2={'US'} />
      </div>

      <div className="contact-content">
        <img className="contact-image" src={assets.contact_img} alt="" />
        <div className="contact-info">
          <p className="title">Our Store</p>
          <p>54709 Willms Station <br /> Suite 350, Washington, USA</p>
          <p>Tel: (415) 555-0132 <br /> Email: admin@forever.com</p>
          <p className="title">Careers at Forever</p>
          <p>Learn more about our teams and job openings.</p>
          <button className="contact-button">Explore Jobs</button>
        </div>
      </div>

      <NewsletterBox/>
    </div>
  )
}

export default Contact
