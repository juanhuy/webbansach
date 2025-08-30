import React, { useContext, useEffect, useState } from 'react'
import { ShopContext } from '../context/ShopContext'
import Title from './Title';
import ProductItem from './ProductItem';
import '../styles/LatestCollection.css';   

const LatestCollection = () => {

    const { products } = useContext(ShopContext);
    const [latestProducts,setLatestProducts] = useState([]);

    useEffect(()=>{
        setLatestProducts(products.slice(0,10));
    },[products])

  return (
    <div className='latest-collection'>
      <div className='latest-collection-header'>
          <Title text1={'BỘ SƯU TẬP'} text2={'MỚI NHẤT'} />
          <p className='latest-collection-desc'>
            Khám phá những thiết kế thời trang mới nhất, mang đến phong cách hiện đại và cá tính cho bạn.
          </p>
      </div>

      {/* Rendering Products */}
      <div className='latest-collection-grid'>
        {
          latestProducts.map((item,index)=>(
            <ProductItem 
              key={index} 
              id={item.id} 
              image={item.small_image} 
              name={item.name} 
              price={item.price.min} 
            />
          ))
        }
      </div>
    </div>
  )
}

export default LatestCollection
