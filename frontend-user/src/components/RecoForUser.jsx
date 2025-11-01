import { useEffect, useMemo, useState } from 'react'

function parseJwt(token) {
  try {
    const payload = token.split('.')[1]
    return JSON.parse(atob(payload))
  } catch {
    return null
  }
}

export default function RecoForUser({
  userId,
  limit = 12,
  className = '',
  showWhenEmpty = true,
}) {
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  // Lấy userId: prop → localStorage → JWT
  const uid = useMemo(() => {
    if (userId && userId !== 'undefined') return Number(userId)
    const raw = typeof window !== 'undefined' ? localStorage.getItem('userId') : null
    if (raw && raw !== 'undefined' && raw !== 'null') return Number(raw)
    const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null
    const payload = token ? parseJwt(token) : null
    const idFromJwt = payload?.user_id ?? payload?.id
    return typeof idFromJwt === 'number' && idFromJwt > 0 ? idFromJwt : null
  }, [userId])

  // ✅ Nhận host từ ENV (nếu có). Không tự thêm '/api' ở đây.
  const apiHost = (import.meta?.env?.VITE_BACKEND_URL || '').replace(/\/+$/, '')

  useEffect(() => {
    let canceled = false
    async function run() {
      setLoading(true)
      setError(null)
      try {
        // Luôn ghép '/api/...' đúng 1 lần
        const path = uid
          ? `/api/recommend/for-user/${uid}?limit=${limit}`
          : `/api/recommend/trending?limit=${limit}` // cần endpoint trending ở backend
        console.log('VITE_BACKEND_URL =', import.meta.env.VITE_BACKEND_URL)

        const url = apiHost ? `${apiHost}${path}` : path
        console.log('[RecoForUser] fetch:', url)

        const res = await fetch(url, { credentials: 'include' })
        const ct = res.headers.get('content-type') || ''

        if (!res.ok) {
          const txt = await res.text().catch(() => '')
          throw new Error(`HTTP ${res.status} — ${txt.slice(0, 120)}`)
        }
        if (!ct.includes('application/json')) {
          const txt = await res.text().catch(() => '')
          throw new Error(`Non-JSON response — starts with: ${txt.slice(0, 120)}`)
        }

        const data = await res.json()
        if (!canceled) setItems(Array.isArray(data.items) ? data.items : [])
      } catch (e) {
        if (!canceled) setError(String(e))
      } finally {
        if (!canceled) setLoading(false)
      }
    }
    run()
    return () => { canceled = true }
  }, [uid, apiHost, limit])

  // Loading skeleton
  if (loading) {
    return (
      <section className={`mt-8 ${className}`}>
        <h2 className="text-lg font-semibold mb-4">Gợi ý cho bạn</h2>
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
          {Array.from({ length: Math.min(limit, 12) }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="aspect-[3/4] rounded-lg bg-gray-200" />
              <div className="h-3 mt-2 rounded bg-gray-200" />
            </div>
          ))}
        </div>
      </section>
    )
  }

  // Error
  if (error) {
    return showWhenEmpty ? (
      <section className={`mt-8 ${className}`}>
        <h2 className="text-lg font-semibold mb-4">Gợi ý cho bạn</h2>
        <div className="text-red-500">Không tải được gợi ý: {error}</div>
      </section>
    ) : null
  }

  // Empty
  if (!items.length) {
    return showWhenEmpty ? (
      <section className={`mt-8 ${className}`}>
        <h2 className="text-lg font-semibold mb-4">Gợi ý cho bạn</h2>
        <div className="text-gray-500">Không có gợi ý nào</div>
      </section>
    ) : null
  }

  // Data
  return (
    <section className={`mt-8 ${className}`}>
      <h2 className="text-lg font-semibold mb-4">Gợi ý cho bạn</h2>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
        {items.map((p) => {
          const id = p.product_id ?? p.id
          const name = p.name ?? `Sản phẩm #${id}`
          const img = p.image_url ?? '/images/placeholder-product.jpg'
          const price = Number.isFinite(Number(p.price)) ? Number(p.price) : null

          return (
            <a key={id} href={`/product/${id}`} className="block hover:opacity-90 transition">
              <div className="aspect-[3/4] overflow-hidden rounded-lg shadow">
                <img
                  src={img}
                  alt={name}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  onError={(e) => { e.currentTarget.src = '/images/placeholder-product.jpg' }}
                />
              </div>
              <div className="mt-2 text-sm line-clamp-2">{name}</div>
              {price !== null && (
                <div className="text-sm font-semibold text-red-500">
                  {price.toLocaleString()}₫
                </div>
              )}
              {p.score != null && (
                <div className="text-xs text-gray-400">score: {p.score.toFixed(3)}</div>
              )}
            </a>
          )
        })}
      </div>
    </section>
  )
}
