// src/components/RelatedProducts.jsx
import React, { useEffect, useRef, useState, useContext } from 'react';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';

const SCORE_THRESHOLD = 0.05; //  NGƯỠNG LỌC 
const MAX_RESULTS = 10;       // số SP hiển thị tối đa
const MIN_FALLBACK = 4;       // nếu sau khi lọc còn quá ít, sẽ bổ sung tới ít nhất N sp (lấy theo score cao nhất)

const RelatedProducts = ({ productId, onItemClick }) => {
  const { backendUrl } = useContext(ShopContext);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const lastImpressionIdsRef = useRef('');

 
  const asUrl = (p) => {
    if (!p) return '';
    const s = String(p).replace(/^\/+/, '');
    if (/^https?:\/\//i.test(s)) return s;
    return `${String(backendUrl || '').replace(/\/+$/, '')}/uploads/${s}`;
  };

  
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
      // lồng bên trong (inventory/variant/pivot)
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
  const image =
    p?.small_image ??
    p?.image ??
    p?.thumbnail ??
    p?.images?.[0] ??
    p?.product_images?.[0]?.image ??
    '';

  return { id, name, price, small_image: image, score };
};


  useEffect(() => {
    if (!productId || !backendUrl) return;
    const controller = new AbortController();

    (async () => {
      try {
        setLoading(true);

        // 1) Gọi API gợi ý → trả về [{ product_id, score }, ...]
        const { data } = await axios.get(
          `${backendUrl.replace(/\/+$/, '')}/api/recommend/similar/${productId}`,
          { params: { limit: MAX_RESULTS }, signal: controller.signal }
        );

        const rawItems = Array.isArray(data?.items) ? data.items : [];

        // 2) Chuẩn hoá & loại chính nó
        const recs = rawItems
          .map((it) => ({
            id: Number(it?.product_id ?? it?.id ?? NaN),
            score: Number(it?.score ?? 0),
          }))
          .filter((x) => Number.isFinite(x.id) && x.id !== Number(productId));

        // 3) Lọc theo ngưỡng score, sắp xếp giảm dần
        let filtered = recs.filter((x) => x.score >= SCORE_THRESHOLD);
        filtered.sort((a, b) => b.score - a.score);

        // 4) Nếu sau lọc còn ít hơn MIN_FALLBACK thì lấy bổ sung top theo score (đảm bảo hiển thị được)
        if (filtered.length < MIN_FALLBACK) {
          const fallback = [...recs].sort((a, b) => b.score - a.score).slice(0, MIN_FALLBACK);
          // hợp nhất fallback vào filtered (tránh trùng)
          const setIds = new Set(filtered.map((x) => x.id));
          for (const f of fallback) if (!setIds.has(f.id)) filtered.push(f);
          filtered.sort((a, b) => b.score - a.score);
        }

        // 5) Giới hạn số lượng hiển thị
        filtered = filtered.slice(0, MAX_RESULTS);

        // 6) Fetch chi tiết từng sản phẩm để render (name/price/image)
        //    (Nếu bạn có endpoint bulk, đổi sang 1 call cho nhanh)
        const details = await Promise.all(
          filtered.map(async (r) => {
            try {
              const res = await axios.get(
                `${backendUrl.replace(/\/+$/, '')}/api/products/${r.id}`,
                { signal: controller.signal }
              );
              const payload = res?.data ?? {};
              return pickProductFields(payload, r.score);
            } catch {
              // Nếu lỗi fetch chi tiết, vẫn trả object tối thiểu để không vỡ UI
              return { id: r.id, name: `#${r.id}`, price: 0, small_image: '', score: r.score };
            }
          })
        );

        // 7) Loại trùng & loại item thiếu id
        const unique = Array.from(
          new Map(details.filter((d) => d?.id).map((p) => [p.id, p])).values()
        );

        setRelated(unique);

        // 8) Dispatch impression 1 lần theo danh sách id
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
