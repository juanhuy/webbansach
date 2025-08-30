import React, { useContext, useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { ShopContext } from '../context/ShopContext';
import { assets } from '../assets/assets';
import RelatedProducts from '../components/RelatedProducts';
import axios from 'axios';
import { toast } from 'react-toastify';
import '../styles/Product.css';  // ✅ Import CSS mới

const Product = () => {
  // ... giữ nguyên logic useState, useEffect, fetchData của bạn

  return productData ? (
    <div className="product-page">
      <div className="product-layout">
        
        {/* Thumbnails + Main image */}
        <div className="flex-1 flex flex-col-reverse gap-3 sm:flex-row">
          <div className="thumbnail-list">
            {productData.small_image && (
              <img
                onClick={() => setImage(`${baseImageUrl}${productData.small_image}`)}
                src={`${baseImageUrl}${productData.small_image}`}
                className="thumbnail"
                alt=""
              />
            )}
            {productData.image.map((item, index) => (
              <img
                onClick={() => setImage(`${baseImageUrl}${item}`)}
                src={`${baseImageUrl}${item}`}
                key={index}
                className="thumbnail"
                alt=""
              />
            ))}
          </div>
          <div className="w-full sm:w-[80%]">
            {image ? (
              <img className="w-full h-auto" src={image} alt="" />
            ) : (
              <p>No image available</p>
            )}
          </div>
        </div>

        {/* Product details */}
        <div className="flex-1">
          <h1 className="product-title">{productData.name}</h1>
          <p className="product-price">{currency}{getPriceBySize()}</p>
          <p className="product-desc">{productData.description}</p>

          {/* Sizes */}
          <div>
            {productData.sizes.map((item, index) => {
              const isOutOfStock = isOutOfStockForSize(item);
              return (
                <button
                  key={index}
                  onClick={() => !isOutOfStock && setSize(item)}
                  className={`size-btn 
                    ${item === size ? 'active' : ''} 
                    ${isOutOfStock ? 'disabled' : ''}`}
                  disabled={isOutOfStock}
                >
                  {item}
                </button>
              );
            })}
          </div>

          {/* Add to cart */}
          <button
            onClick={() => addToCart(productData.id, size)}
            className="add-btn"
            disabled={productData.out_of_stock || !size || isOutOfStockForSize()}
          >
            {!size ? 'SELECT SIZE' : isOutOfStockForSize() ? 'OUT OF STOCK' : 'ADD TO CART'}
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="mt-20">
        <div className="tabs">
          <button
            onClick={() => setActiveTab('description')}
            className={`tab-btn ${activeTab === 'description' ? 'active' : ''}`}
          >
            Description
          </button>
          <button
            onClick={() => setActiveTab('reviews')}
            className={`tab-btn ${activeTab === 'reviews' ? 'active' : ''}`}
          >
            Reviews ({reviews.length})
          </button>
        </div>

        <div>
          {activeTab === 'description' ? (
            <p>{productData.description}</p>
          ) : (
            reviews.map((review) => (
              <div key={review.review_id} className="review-card">
                <p className="review-user">{review.user_id?.username}</p>
                <p className="review-date">{new Date(review.creation_at).toLocaleString()}</p>
                <p className="review-content">{review.content}</p>
              </div>
            ))
          )}
        </div>
      </div>

      <RelatedProducts
        category={productData.category}
        subCategory={productData.subCategory}
        productId={productData.id}
      />
    </div>
  ) : null;
};

export default Product;
