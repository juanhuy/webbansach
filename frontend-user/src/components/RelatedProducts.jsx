import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';
import axios from 'axios';

const RelatedProducts = ({ category, subCategory, productId, onItemClick }) => {
    const { backendUrl, products, buildAssetUrl } = useContext(ShopContext);
    const [related, setRelated] = useState([]);

    // --- HÀM CHUẨN HÓA DỮ LIỆU ---
    const normalizeProduct = (item) => {
        // Tìm ảnh ở mọi ngóc ngách
        const rawImg = item.small_image 
                    || item.image 
                    || item.image_url 
                    || (Array.isArray(item.image) ? item.image[0] : null);

        return {
            id: item.product_id || item._id || item.id,
            name: item.name || item.title,
            image: rawImg ? buildAssetUrl(rawImg) : '', 
            price: Number(item.price || item.price_min || 0),
            // Giữ lại score để debug nếu cần
            score: item.score
        };
    };

    useEffect(() => {
        const fetchRelated = async () => {
            if (!productId) return;

            let aiProducts = [];

            // 1. GỌI AI GỢI Ý (Ưu tiên số 1)
            try {
                const res = await axios.get(`${backendUrl}/api/recommend/similar/${productId}?limit=5`);
                if (res.data.success && res.data.data && res.data.data.length > 0) {
                    aiProducts = res.data.data.map(item => normalizeProduct(item));
                }
            } catch (error) {
                // Nếu lỗi thì bỏ qua, xuống bước 2 dùng Fallback
            }

            // 2. CHẾ ĐỘ FALLBACK (Nếu AI trả về < 5 món)
            // Lấy thêm sản phẩm cùng danh mục từ Context để lấp đầy
            if (aiProducts.length < 5 && products.length > 0) {
                let fallback = products.slice(); 
                
                // Lọc sản phẩm cùng loại
                if (category) fallback = fallback.filter(item => item.category_id === category);
                if (subCategory) fallback = fallback.filter(item => item.subCategory_id === subCategory);
                
                // Loại trừ chính sản phẩm đang xem
                fallback = fallback.filter(item => item.product_id !== productId && item.id !== productId);

                // Chuẩn hóa
                const fallbackFormatted = fallback.map(item => normalizeProduct(item));

                // Gộp lại: AI trước, Fallback sau
                const combined = [...aiProducts, ...fallbackFormatted];
                
                // Lọc trùng lặp (Unique ID)
                const unique = [];
                const seenIds = new Set();
                for (const p of combined) {
                    if (!seenIds.has(p.id)) {
                        seenIds.add(p.id);
                        unique.push(p);
                    }
                }
                
                setRelated(unique.slice(0, 5)); // Chỉ lấy 5 món đẹp nhất
            } else {
                setRelated(aiProducts);
            }
        };

        fetchRelated();
    }, [products, category, subCategory, productId, backendUrl, buildAssetUrl]);

    if (related.length === 0) return null;

    return (
        <div className='my-24'>
            <div className='text-center text-3xl py-2'>
                <Title text1={'SẢN PHẨM'} text2={'LIÊN QUAN'} />
            </div>

            <div className='grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 gap-y-6'>
                {related.map((item, index) => (
                    <div 
                        key={item.id} 
                        onClick={() => onItemClick && onItemClick(item.id, index)} // Tracking click
                        className="cursor-pointer"
                    >
                        {/* Hiển thị nhãn AI nếu sản phẩm này đến từ AI (có score) */}
                        {item.score > 0 && (
                            <div className="absolute z-10 bg-indigo-600 text-white text-[10px] px-2 py-1 rounded-br font-bold">
                                AI
                            </div>
                        )}
                        
                        <ProductItem 
                            id={item.id} 
                            name={item.name} 
                            price={item.price} 
                            image={item.image} 
                        />
                    </div>
                ))}
            </div>
        </div>
    );
};

export default RelatedProducts;