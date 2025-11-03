import React, { useState } from 'react'
import Hero from '../components/Hero'
import LatestCollection from '../components/LatestCollection'
import BestSeller from '../components/BestSeller'
import OurPolicy from '../components/OurPolicy'
import NewsletterBox from '../components/NewsletterBox'
import RecoForUser from '../components/RecoForUser'

export default function Home() {
  // Đọc localStorage đúng 1 lần (lazy initializer)
  const [userId] = useState(() => {
    try {
      const raw = localStorage.getItem('userId')
      if (!raw) return null
      const s = String(raw).trim()
      if (!s || s === 'undefined' || s === 'null') return null
      const n = Number(s)
      return Number.isFinite(n) && n > 0 ? n : null
    } catch {
      return null
    }
  })

  if (import.meta.env.DEV) {
    console.log('[Home] userId =', userId)
  }

  return (
    <div>
      <Hero />
      <RecoForUser userId={userId} limit={12} />
      <LatestCollection />
      <BestSeller />
      <OurPolicy />
      <NewsletterBox />
    </div>
  )
}
