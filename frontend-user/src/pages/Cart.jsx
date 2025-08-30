import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import { assets } from '../assets/assets';
import CartTotal from '../components/CartTotal';
import { toast } from 'react-toastify';
import '../styles/Cart.css';

const Cart = () => {
  const { products, currency, cartItems, updateQuantity, navigate, backendUrl, removeFromCart } = useContext(ShopContext);

  const [cartData, setCartData] = useState([]);
  const [localQuantities, setLocalQuantities] = useState({});
  const [prevQuantities, setPrevQuantities] = useState({});

  useEffect(() => {
    if (cartItems && cartItems.items && cartItems.items.length > 0) {
      const tempData = cartItems.items.map((item) => ({
        _id: item.product.id,
        size: item.size,
        quantity: item.quantity,
        cart_item_id: item.cart_item_id,
        product: item.product,
        price: item.price,
        quantityinventory: item.product.quantity || 0,
      }));

      const newLocalQuantities = {};
      const newPrevQuantities = {};
      tempData.forEach((item) => {
        newLocalQuantities[item.cart_item_id] = item.quantity;
        newPrevQuantities[item.cart_item_id] = item.quantity;
      });

      setCartData(tempData);
      setLocalQuantities(newLocalQuantities);
      setPrevQuantities(newPrevQuantities);
    } else {
      setCartData([]);
      setLocalQuantities({});
      setPrevQuantities({});
    }
  }, [cartItems, products]);

  const handleQuantityChange = (cart_item_id, value, quantityinventory) => {
    const newQuantity = Number(value);

    if (value === '' || value === '0') {
      setLocalQuantities((prev) => ({
        ...prev,
        [cart_item_id]: '',
      }));
      return;
    }

    if (isNaN(newQuantity) || newQuantity < 1) {
      toast.error('Quantity must be at least 1');
      setLocalQuantities((prev) => ({
        ...prev,
        [cart_item_id]: prevQuantities[cart_item_id],
      }));
      return;
    }

    if (quantityinventory === 0) {
      toast.error('Product is completely out of stock');
      setLocalQuantities((prev) => ({
        ...prev,
        [cart_item_id]: prevQuantities[cart_item_id],
      }));
      return;
    }

    if (newQuantity > quantityinventory) {
      toast.error(`Only ${quantityinventory} items left in stock`);
      setLocalQuantities((prev) => ({
        ...prev,
        [cart_item_id]: prevQuantities[cart_item_id],
      }));
      return;
    }

    setLocalQuantities((prev) => ({
      ...prev,
      [cart_item_id]: newQuantity,
    }));
    updateQuantity(cart_item_id, newQuantity, quantityinventory);
  };

  return (
    <div className="cart-container">
      <div className="cart-title">
        <Title text1={'YOUR'} text2={'CART'} />
      </div>

      <div>
        {cartData.map((item, index) => {
          const imageUrl = `${backendUrl}${item.product.small_image}`;

          return (
            <div key={index} className="cart-item">
              <div className="cart-item-left">
                <img crossOrigin="anonymous" className="cart-item-img" src={imageUrl} alt={item.product.name} />
                <div>
                  <p className="cart-item-name">{item.product.name}</p>
                  <div className="cart-item-details">
                    <p>
                      {currency}
                      {item.price}
                    </p>
                    <p className="cart-size">{item.size}</p>
                  </div>
                  <p className="cart-stock">Available Stock: {item.quantityinventory}</p>
                </div>
              </div>
              <input
                value={localQuantities[item.cart_item_id] || ''}
                onChange={(e) => handleQuantityChange(item.cart_item_id, e.target.value, item.quantityinventory)}
                className="cart-qty-input"
                type="number"
                min={1}
              />
              <img
                onClick={() => removeFromCart(item.cart_item_id)}
                className="cart-remove"
                src={assets.bin_icon}
                alt="Remove"
              />
            </div>
          );
        })}
      </div>

      <div className="cart-summary">
        <div className="cart-summary-box">
          <CartTotal />
          <div className="cart-checkout-btn">
            <button
              onClick={() => navigate('/place-order')}
              className={cartData.length === 0 ? 'disabled' : 'enabled'}
              disabled={cartData.length === 0}
            >
              PROCEED TO CHECKOUT
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Cart;
