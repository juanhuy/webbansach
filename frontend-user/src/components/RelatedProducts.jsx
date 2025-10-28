// src/components/RelatedProducts.jsx
import React, { useEffect, useRef, useState, useContext } from 'react';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';

const SCORE_THRESHOLD = 0.05;
const MAX_RESULTS = 10;
const MIN_FALLBACK = 4;

const RelatedProducts = ({ productId, onItemClick }) => {
  const { backendUrl } = useContext(ShopContext);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const lastImpressionIdsRef = useRef('');

  // API base (dùng proxy nếu cùng origin)
  const apiBase = (() => {
    try {
      const be = (backendUrl || '').replace(/\/+$/, '');
      if (!be) return '';
      const w = window?.location?.origin || '';
      return be && be !== w ? be : '';
    } catch {
      return '';
    }
  })();

  const makeApiUrl = (path) => {
    const p = path.startsWith('/') ? path : `/${path}`;
    return apiBase ? `${apiBase}${p}` : p;
  };

  // === FIX QUAN TRỌNG: dựng URL ảnh đúng thư mục ===
  // Quy ước:
  // - nếu đã là absolute URL → trả về nguyên vẹn
  // - nếu bắt đầu bằng 'uploads/' → thêm '/'
  // - nếu bắt đầu bằng 'products/' → thêm '/uploads/'
  // - nếu chỉ là tên file (không chứa '/') → '/uploads/products/<file>'
  // - nếu là 'some/subdir/file' → '/uploads/some/subdir/file'
  const asUrl = (p) => {
    if (!p) return '';
    const raw = String(p).trim();
    if (!raw) return '';
    if (/^https?:\/\//i.test(raw)) return raw; // absolute

    // xoá slash đầu
    const s = raw.replace(/^\/+/, '');

    if (s.startsWith('uploads/')) {
      return makeApiUrl(`/${s}`);
    }
    if (s.startsWith('products/')) {
      return makeApiUrl(`/uploads/${s}`);
    }
    if (!s.includes('/')) {
      // CHỈ là tên file → mặc định nằm trong uploads/products
      return makeApiUrl(`/uploads/products/${s}`);
    }
    // có subdir khác → để nguyên dưới /uploads
    return makeApiUrl(`/uploads/${s}`);
  };

  // bóc tách fields
  const pickProductFields = (raw, score = 0) => {
    const p = raw?.product || raw;

    const id = Number(
      p?.product_id ??
      p?.id ??
      p?.inventory?.product_id ??
      p?.product?.id ??
      NaN
    ) || undefined;

    const firstNum = (v) => {
      const n = Number(v);
      return Number.isFinite(n) ? n : undefined;
    };

    const minFromArray = (arr, keys = ['price', 'sale_price', 'final_price', 'unit_price', 'base_price']) => {
      if (!Array.isArray(arr) || arr.length === 0) return undefined;
      const nums = [];
      for (const it of arr) {
        for (const k of keys) {
          const v = firstNum(it?.[k]);
          if (v !== undefined) nums.push(v);
        }
        for (const inner of ['inventory', 'variant', 'pivot']) {
          if (it?.[inner]) {
            for (const k of keys) {
              const v = firstNum(it[inner]?.[k]);
              if (v !== undefined) nums.push(v);
            }
          }
        }
      }
      return nums.length ? Math.min(...nums) : undefined;
    };

    let price =
      firstNum(p?.price?.min) ??
      firstNum(p?.min_price) ??
      firstNum(p?.minPrice) ??
      undefined;

    if (price === undefined) {
      price =
        minFromArray(p?.product_inventories) ??
        minFromArray(p?.inventories) ??
        minFromArray(p?.inventory) ??
        minFromArray(p?.variants) ??
        minFromArray(p?.items) ??
        undefined;
    }

    if (price === undefined) price = 0;

    const name = p?.name ?? p?.title ?? `#${id ?? ''}`;

    // Mở rộng danh sách key ảnh hay gặp
    const image =
      p?.small_image ??
      p?.image ??
      p?.thumbnail ??
      p?.images?.[0] ??
      p?.product_images?.[0]?.image ??
      p?.product_images?.[0]?.image_url ??   // <-- bổ sung
      p?.product_images?.[0]?.url ??         // <-- bổ sung
      p?.image_url ??                        // <-- bổ sung
      p?.image_path ??                       // <-- bổ sung
      '';

    return { id, name, price, small_image: image, score };
  };

  useEffect(() => {
    if (!productId) return;
    const controller = new AbortController();

    (async () => {
      try {
        setLoading(true);

        // 1) similar
        const { data } = await axios.get(
          makeApiUrl(`/api/recommend/similar/${productId}`),
          { params: { limit: MAX_RESULTS }, signal: controller.signal }
        );

        const rawItems = Array.isArray(data?.items) ? data.items : [];

        // 2) chuẩn hóa
        const recs = rawItems
          .map((it) => ({
            id: Number(it?.product_id ?? it?.id ?? NaN),
            score: Number(it?.score ?? 0),
          }))
          .filter((x) => Number.isFinite(x.id) && x.id !== Number(productId));

        // 3) lọc & sort
        let filtered = recs.filter((x) => x.score >= SCORE_THRESHOLD);
        filtered.sort((a, b) => b.score - a.score);

        // 4) fallback nếu ít
        if (filtered.length < MIN_FALLBACK) {
          const fallback = [...recs].sort((a, b) => b.score - a.score).slice(0, MIN_FALLBACK);
          const setIds = new Set(filtered.map((x) => x.id));
          for (const f of fallback) if (!setIds.has(f.id)) filtered.push(f);
          filtered.sort((a, b) => b.score - a.score);
        }

        // 5) giới hạn
        filtered = filtered.slice(0, MAX_RESULTS);

        // 6) chi tiết
        const details = await Promise.all(
          filtered.map(async (r) => {
            try {
              const res = await axios.get(
                makeApiUrl(`/api/products/${r.id}`),
                { signal: controller.signal }
              );
              const payload = res?.data ?? {};
              return pickProductFields(payload, r.score);
            } catch {
              return { id: r.id, name: `#${r.id}`, price: 0, small_image: '', score: r.score };
            }
          })
        );

        // 7) unique theo id
        const unique = Array.from(
          new Map(details.filter((d) => d?.id).map((p) => [p.id, p])).values()
        );

        setRelated(unique);

        // 8) impression
        const idsKey = unique.map((p) => p.id).join(',');
        if (idsKey && idsKey !== lastImpressionIdsRef.current) {
          lastImpressionIdsRef.current = idsKey;
          window.dispatchEvent(
            new CustomEvent('reco-impression', {
              detail: { source: 'pd_similar', product_list: unique.map((p) => p.id) },
            })
          );
        }
      } catch (err) {
        if (err?.name !== 'CanceledError') {
          console.error('Failed to load related products', err);
          setRelated([]);
        }
      } finally {
        setLoading(false);
      }
    })();

    return () => controller.abort();
  }, [productId, backendUrl]);

  if (loading) return <p className="text-center mt-6">Loading related products…</p>;
  if (!related.length) return null;

  return (
    <div className="my-24">
      <div className="text-center text-3xl py-2">
        <Title text1="RELATED" text2="PRODUCTS" />
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6">
        {related.map((item, index) => (
          <button
            key={`${item?.id ?? 'pid'}-${index}`}
            onClick={() => onItemClick?.(item.id, index)}
            className="cursor-pointer text-left"
            style={{ background: 'transparent' }}
            title={`similarity: ${item.score?.toFixed?.(3) ?? ''}`}
          >
            <ProductItem
              id={item.id}
              name={item.name}
              price={Number.isFinite(Number(item.price)) ? Number(item.price) : 0}
              image={asUrl(item.small_image)}
            />
          </button>
        ))}
      </div>
    </div>
  );
};

export default RelatedProducts;
