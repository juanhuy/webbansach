import React from 'react'
import Hero from '../components/Hero'
import LatestCollection from '../components/LatestCollection'
import BestSeller from '../components/BestSeller'
import OurPolicy from '../components/OurPolicy'
import NewsletterBox from '../components/NewsletterBox'
import RecoForUser from '../components/RecoForUser'  // ✅ tên đúng

const Home = () => {
  const raw = localStorage.getItem('userId')
  const userId = raw && raw !== 'undefined' ? Number(raw) : null

  console.log('[Home] userId =', userId) // debug

  return (
    <div>
      <Hero />
      <RecoForUser userId={userId} />   {/* ✅ block gợi ý */}
      <LatestCollection />
      <BestSeller />
      <OurPolicy />
      <NewsletterBox />
    </div>
  )
}

export default Home
