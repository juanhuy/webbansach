import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from './Title';
import ProductItem from './ProductItem';
import '../styles/BestSeller.css'; // Import CSS

const BestSeller = () => {
  const { bestSeller: bestSellerData } = useContext(ShopContext);
  const [bestSeller, setBestSeller] = useState([]);

  useEffect(() => {
    setBestSeller(bestSellerData.slice(0, 10));
  }, [bestSellerData]);

  return (
    <div className="best-seller">
      <div className="best-seller-header">
        <Title text1={'SẢN PHẨM'} text2={'BÁN CHẠY NHẤT'} />
        <p>
          Những sản phẩm được yêu thích và chọn mua nhiều nhất bởi khách hàng
        </p>
      </div>

      <div className="best-seller-grid">
        {bestSeller.map((item, index) => (
          <ProductItem
            key={index}
            id={item.id}
            image={item.small_image}
            name={item.name}
            price={item.price.min}
          />
        ))}
      </div>
    </div>
  );
};

export default BestSeller;
