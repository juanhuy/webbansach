// src/components/RecoForUser.jsx
import React, { useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';

/** Giới hạn concurrency đơn giản */
async function pLimitMap(list, limit, worker) {
  const ret = new Array(list.length);
  let i = 0, running = 0;
  return new Promise((resolve) => {
    const next = () => {
      if (i >= list.length && running === 0) return resolve(ret);
      while (running < limit && i < list.length) {
        const idx = i++; running++;
        Promise.resolve(worker(list[idx], idx))
          .then((val) => { ret[idx] = val; })
          .catch(() => { ret[idx] = null; })
          .finally(() => { running--; next(); });
      }
    };
    next();
  });
}

export default function RecoForUser({
  title1 = 'GỢI Ý',
  title2 = 'CHO BẠN',
  subtitle = '',
  userId,
  limit = 12,
  minScore = null,              // null để tắt lọc
  onReady,                      // { usedFallback:boolean, ids:number[] }
}) {
  const { backendUrl, buildAssetUrl, bestSeller, products } = useContext(ShopContext);

  // --- resolve userId 1 lần, ổn định ---
  const uid = useMemo(() => {
    if (userId && userId !== 'undefined' && userId !== 'null') return Number(userId);
    try {
      const local = localStorage.getItem('userId');
      if (local && local !== 'undefined' && local !== 'null') return Number(local);
      const t = localStorage.getItem('token');
      if (t) {
        const payload = JSON.parse(atob((t.split('.')[1] || '').trim() || 'null')) || {};
        const id = payload?.user_id ?? payload?.id ?? payload?.userId;
        return id ? Number(id) : null;
      }
    } catch {}
    return null;
  }, [userId]);

  const API_BASE = useMemo(() => (backendUrl || '').replace(/\/+$/, ''), [backendUrl]);
  const apiUrl = useMemo(() => {
    if (!API_BASE || !uid) return null;
    return `${API_BASE}/api/recommend/for-user/${uid}?limit=${limit}`;
  }, [API_BASE, uid, limit]);

  const [list, setList] = useState([]);
  const [usedFallback, setUsedFallback] = useState(false);

  // ===== Anti-spam guards =====
  const lastUrlRef = useRef(null);
  const inFlightRef = useRef(false);

  useEffect(() => {
    (async () => {
      // Nếu chưa có user/backend → fallback local
      if (!apiUrl) {
        const fb = (Array.isArray(bestSeller) && bestSeller.length ? bestSeller : products).slice(0, limit);
        setList(fb);
        setUsedFallback(true);
        onReady && onReady({ usedFallback: true, ids: fb.map(x => Number(x.product_id ?? x.id)).filter(Number.isFinite) });
        return;
      }

      // Chặn fetch lại cùng URL hoặc nếu đang in-flight
      if (lastUrlRef.current === apiUrl || inFlightRef.current) return;
      lastUrlRef.current = apiUrl;
      inFlightRef.current = true;

      try {
        const res = await fetch(apiUrl, { credentials: 'include', headers: { Accept: 'application/json' } });
        const data = await res.json().catch(() => ({}));
        const raw = Array.isArray(data?.items) ? data.items : (Array.isArray(data) ? data : []);

        if (!raw.length) {
          const fb = (Array.isArray(bestSeller) && bestSeller.length ? bestSeller : products).slice(0, limit);
          setList(fb);
          setUsedFallback(true);
          onReady && onReady({ usedFallback: true, ids: fb.map(x => Number(x.product_id ?? x.id)).filter(Number.isFinite) });
          return;
        }

        // --- sort theo score + lọc ngưỡng (nếu có) ---
        let sorted = [...raw].sort((a,b) => Number(b.score ?? -Infinity) - Number(a.score ?? -Infinity));
        if (Number.isFinite(Number(minScore))) {
          const thr = Number(minScore);
          const f = sorted.filter(r => (r.score == null) ? true : Number(r.score) >= thr);
          if (f.length) sorted = f;
        }
        const top = sorted.slice(0, limit);

        // ======= ENRICH =======
        // 1) Từ products trong context
        const byId = new Map(
          (Array.isArray(products) ? products : []).map(p => [
            Number(p.product_id ?? p.id), p
          ])
        );
        const joined1 = top.map(r => {
          const id = Number(r.product_id ?? r.id);
          const base = byId.get(id);
          return {
            ...r,
            __id: id,
            name: base?.name ?? r.name ?? `Product #${id}`,
            image_url:
              base?.small_image ??
              (Array.isArray(base?.images) ? base.images[0] : base?.image) ??
              r.image_url ?? r.image ?? null,
            price:
              Number.isFinite(Number(base?.price)) ? Number(base.price)
              : Number.isFinite(Number(base?.price?.min)) ? Number(base.price.min)
              : (Number.isFinite(Number(r.price)) ? Number(r.price) : null),
          };
        });

        // 2) Với item vẫn thiếu ảnh/tên → gọi /api/products/:id (giới hạn 4 luồng)
        const needFetch = joined1
          .map((x, idx) => ({x, idx}))
          .filter(({x}) => !x.image_url || !x.name || String(x.name).startsWith('Product #'));

        const fetched = await pLimitMap(needFetch, 4, async ({x}) => {
          try {
            const resp = await fetch(`${API_BASE}/api/products/${x.__id}`, {
              credentials: 'include',
              headers: { Accept: 'application/json' }
            });
            const data = await resp.json().catch(() => ({}));
            const prod = data?.product || {};
            const img =
              prod.small_image ??
              (Array.isArray(prod.images) ? prod.images[0] : prod.image) ?? null;
            const price =
              Number.isFinite(Number(prod.price)) ? Number(prod.price)
              : Number.isFinite(Number(prod?.price?.min)) ? Number(prod.price.min)
              : x.price ?? null;
            const name = prod.name ?? prod.title ?? x.name;
            return { id: x.__id, image_url: img, name, price };
          } catch {
            return null;
          }
        });

        const byFetched = new Map(
          (fetched || []).filter(Boolean).map(o => [o.id, o])
        );
        const joined2 = joined1.map(it => {
          const fx = byFetched.get(it.__id);
          return fx ? {
            ...it,
            name: fx.name ?? it.name,
            image_url: fx.image_url ?? it.image_url,
            price: fx.price ?? it.price
          } : it;
        });

        setList(joined2);
        setUsedFallback(false);
        onReady && onReady({
          usedFallback: false,
          ids: joined2.map(x => x.__id).filter(Number.isFinite)
        });
      } catch {
        const fb = (Array.isArray(bestSeller) && bestSeller.length ? bestSeller : products).slice(0, limit);
        setList(fb);
        setUsedFallback(true);
        onReady && onReady({ usedFallback: true, ids: fb.map(x => Number(x.product_id ?? x.id)).filter(Number.isFinite) });
      } finally {
        inFlightRef.current = false;
      }
    })();
  // deps cố ý gọn để tránh refetch: chỉ phụ thuộc URL/limit và nguồn fallback
  }, [apiUrl, limit, bestSeller, products, onReady, API_BASE, minScore]);

  // Chuẩn hoá để xài chung ProductItem
  const normalized = useMemo(() => {
    return (list || []).map((raw) => {
      const id = Number(raw?.__id ?? raw?.product_id ?? raw?.id);
      const name = raw?.name ?? raw?.title ?? `Product #${id}`;
      const imgRaw =
        raw?.image_url ??
        raw?.small_image ??
        (Array.isArray(raw?.images) ? raw.images[0] : raw?.image) ??
        raw?.thumbnail ??
        raw?.imageUrl ??
        raw?.cover ??
        '';
      const image = imgRaw ? buildAssetUrl(imgRaw) : '';
      const p = raw?.price;
      const price = Number.isFinite(Number(p)) ? Number(p)
                  : Number.isFinite(Number(p?.min)) ? Number(p.min)
                  : null;
      return { id, name, image, price, score: raw?.score ?? null };
    });
  }, [list, buildAssetUrl]);

  if (!normalized.length) return null;

  return (
    <div className="best-seller">{/* tái dùng layout BestSeller */}
      <div className="best-seller-header">
        <Title text1={title1} text2={title2} />
        {subtitle ? <p>{subtitle}</p> : null}
      </div>

      <div className="best-seller-grid">
        {normalized.map((item) => (
          <div key={item.id} className="relative">
            <div
              className={`absolute left-1 top-1 z-10 px-1.5 py-0.5 rounded text-[10px] font-semibold text-white ${
                usedFallback ? 'bg-gray-600' : 'bg-red-500'
              }`}
            >
              {usedFallback ? 'FB' : 'RECO'}
            </div>
            {item.score != null && (
              <div className="absolute right-1 top-1 text-[10px] bg-black/50 text-white rounded px-1">
                {Number(item.score).toFixed(2)}
              </div>
            )}
            <ProductItem
              id={item.id}
              image={item.image}
              name={item.name}
              price={item.price}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
