// src/components/ProductItem.jsx
import React, { useContext, useMemo } from 'react';
import { ShopContext } from '../context/ShopContext';
import { Link } from 'react-router-dom';
import { assets } from '../assets/assets';

const envBackendUrl = (import.meta.env?.VITE_BACKEND_URL || '').replace(/\/+$/, '');

const ProductItem = ({ id, image, name, price }) => {
  const { currency, backendUrl: ctxBackendUrl } = useContext(ShopContext);

  // Ưu tiên dùng backendUrl từ context nếu khác origin hiện tại.
  // Nếu backendUrl trùng origin FE (đang dùng proxy) → để rỗng để dùng path tương đối.
  const apiBase = useMemo(() => {
    try {
      const be = (ctxBackendUrl || envBackendUrl || '').replace(/\/+$/, '');
      if (!be) return '';
      const fe = window?.location?.origin || '';
      return be && be !== fe ? be : '';
    } catch {
      return '';
    }
  }, [ctxBackendUrl]);

  // Chuẩn hoá URL ảnh
  const buildImageUrl = (src) => {
    if (!src) return '';

    const raw = String(src).trim();
    if (!raw) return '';

    // 1) Absolute URL → giữ nguyên
    if (/^https?:\/\//i.test(raw)) return raw;

    // 2) Bỏ slash đầu, chuẩn hoá
    const s = raw.replace(/^\/+/, '');

    // 3) Các trường hợp thường gặp
    if (s.startsWith('uploads/')) {
      // Đã nằm dưới uploads
      return (apiBase ? `${apiBase}` : '') + `/${s}`;
    }

    if (s.startsWith('products/')) {
      // Thư mục con products trong uploads
      return (apiBase ? `${apiBase}` : '') + `/uploads/${s}`;
    }

    if (!s.includes('/')) {
      // Chỉ là tên file → mặc định /uploads/products/<file>
      return (apiBase ? `${apiBase}` : '') + `/uploads/products/${s}`;
    }

    // Có subdir khác → coi như nằm dưới uploads/<subdir...>
    return (apiBase ? `${apiBase}` : '') + `/uploads/${s}`;
  };

  const imageSrc = buildImageUrl(image);

  // Fallback thứ tự ưu tiên: assets.productPlaceholder → assets.placeholder → /placeholder.png
  const fallbackSrc =
    assets?.productPlaceholder ||
    assets?.placeholder ||
    '/placeholder.png';

  return (
    <Link
      onClick={() => window.scrollTo?.(0, 0)}
      className="text-gray-700 cursor-pointer"
      to={`/product/${id}`}
    >
      <div className="overflow-hidden">
        <img
          className="hover:scale-110 transition ease-in-out w-[239px] h-[276px] object-cover"
          src={imageSrc}
          alt={name || `product-${id}`}
          loading="lazy"
          // crossOrigin thường không cần nếu cùng origin/proxy; để an toàn có thể bỏ đi.
          // crossOrigin="anonymous"
          onError={(e) => {
            if (!e.currentTarget.dataset.fallback) {
              e.currentTarget.dataset.fallback = '1';
              e.currentTarget.src = buildImageUrl(fallbackSrc) || fallbackSrc;
            }
          }}
        />
      </div>
      <p className="pt-3 pb-1 text-sm line-clamp-2">{name}</p>
      <p className="text-sm font-medium">
        {currency}{Number.isFinite(Number(price)) ? Number(price) : 0}
      </p>
    </Link>
  );
};

export default ProductItem;
