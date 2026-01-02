import React, { useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';

export default function RecoForUser({
  title1 = 'GỢI Ý',
  title2 = 'CHO BẠN',
  subtitle = '',
  userId,
  limit = 6, 
  minScore = 0.0,
}) {
  const { backendUrl, bestSeller, products, buildAssetUrl } = useContext(ShopContext);
  const [list, setList] = useState([]);
  const [status, setStatus] = useState('loading');

  const effectiveUserId = useMemo(() => {
    if (userId && userId !== 'undefined' && userId !== 'null') return Number(userId);
    try {
      const local = localStorage.getItem('userId');
      if (local) return Number(local);
      const t = localStorage.getItem('token');
      if (t) {
        const payload = JSON.parse(atob(t.split('.')[1]));
        return Number(payload.user_id || payload.id);
      }
    } catch (e) { return null; }
    return null;
  }, [userId]);

  // --- HÀM CHUẨN HÓA DỮ LIỆU ---
  const normalizeProduct = (item, isAI = false) => {
    const rawImg = item.small_image 
                || item.image 
                || item.image_url 
                || (Array.isArray(item.image) ? item.image[0] : null);

    return {
        id: item.product_id || item._id || item.id,
        name: item.name || item.title,
        image: rawImg ? buildAssetUrl(rawImg) : '', 
        price: Number(item.price || item.price_min || 0),
        score: isAI ? item.score : null
    };
  };

  const useFallbackData = () => {
    const source = (bestSeller && bestSeller.length > 0) ? bestSeller : products;
    // Cắt đúng giới hạn limit cho fallback luôn
    const fallbackItems = source.slice(0, limit);
    setList(fallbackItems.map(item => normalizeProduct(item, false)));
    setStatus('fallback');
  };

  useEffect(() => {
    const fetchData = async () => {
      if (!effectiveUserId) { useFallbackData(); return; }

      try {
        // Gọi API, xin dư ra một chút để về lọc cho chắc
        const res = await axios.get(`${backendUrl}/api/recommend/for-user/${effectiveUserId}`, {
          params: { limit: 12 } // Xin 12 để về frontend lọc lại Top 6 tốt nhất
        });

        if (res.data.success && res.data.data && res.data.data.length > 0) {
          let items = res.data.data;

          // 1. SẮP XẾP: Điểm cao nhất lên đầu (Quan trọng)
          items.sort((a, b) => b.score - a.score);

          // 2. LỌC ĐIỂM SÀN (Nếu có)
          if (minScore > 0) items = items.filter(i => i.score >= minScore);

          // 3. CẮT ĐÚNG SỐ LƯỢNG: Chỉ lấy 'limit' (6) sản phẩm đầu tiên
          items = items.slice(0, limit);
          
          if (items.length === 0) { useFallbackData(); return; }

          setList(items.map(item => normalizeProduct(item, true)));
          setStatus('reco');
        } else {
          useFallbackData();
        }
      } catch (error) {
        console.error("Reco API Error:", error);
        useFallbackData();
      }
    };
    fetchData();
  }, [effectiveUserId, backendUrl, limit, bestSeller, products, buildAssetUrl]);

  if (list.length === 0 && status !== 'loading') return null;

  return (
    <div className="my-10">
      <div className="text-center py-8 text-3xl">
        <Title text1={title1} text2={title2} />
        <p className="w-3/4 m-auto text-xs sm:text-sm md:text-base text-gray-600">
          {subtitle || (status === 'reco' ? 'Gợi ý riêng cho bạn.' : 'Sản phẩm nổi bật.')}
        </p>
      </div>

      {/* Grid hiển thị 6 sản phẩm */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 gap-y-6">
        {list.map((item) => (
          <div key={item.id} className="relative group">
            <div className={`absolute left-2 top-2 z-10 px-2 py-0.5 rounded text-[10px] font-bold text-white shadow-sm ${
                status === 'fallback' ? 'bg-gray-400' : 'bg-indigo-600'
            }`}>
              {status === 'fallback' ? 'HOT' : 'AI'}
            </div>
            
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