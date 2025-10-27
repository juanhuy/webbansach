// src/pages/PlaceOrder.jsx
import React, { useContext, useState } from 'react';
import Title from '../components/Title';
import CartTotal from '../components/CartTotal';
import { assets } from '../assets/assets';
import { ShopContext } from '../context/ShopContext';
import axios from 'axios';
import { toast } from 'react-toastify';
import momoLogo from '../assets/momo_logo.png';

const PlaceOrder = () => {
  const [method, setMethod] = useState('cod');
  const {
    navigate,
    backendUrl,
    token,
    cartItems,        // có thể là { session_id, items:[...] } HOẶC { [productKey]: { [size]: qty } }
    setCartItems,
    getCartAmount,
    delivery_fee,
    products,         // có thể rỗng khi submit
    currency,
  } = useContext(ShopContext);

  const [formData, setFormData] = useState({
    fullName: '',
    phone_num: '',
    address: '',
    city: '',
    country: '',
    note: '',
  });

  const apiBase = String(backendUrl || '').replace(/\/+$/, '');
  const authHeaders = token ? { Authorization: `Bearer ${token}`, token } : {};
  console.log('[apiBase]', apiBase); // ✅ phải là http://localhost:<PORT BACKEND>, KHÔNG phải :3000

  const onChangeHandler = (e) => {
    const { name, value } = e.target;
    setFormData((d) => ({ ...d, [name]: value }));
  };

  // -------- Helpers --------
  const findProductByAnyKey = (key) => {
    const K = String(key);
    return (products || []).find((p) => {
      const candidates = [p?.product_id, p?.id, p?._id, p?.sku]
        .filter((v) => v !== undefined && v !== null)
        .map(String);
      return candidates.includes(K);
    }) || null;
  };

  const pickUnitPriceFromProduct = (p, size) => {
    if (!p) return 0;
    const min = Number(p?.price?.min);
    if (Number.isFinite(min) && min > 0) return min;
    const invs = p?.product_inventories || p?.inventories || p?.inventory || [];
    if (Array.isArray(invs) && invs.length) {
      const matched = invs.find((it) => String(it?.size ?? '') === String(size ?? ''));
      if (matched && Number.isFinite(Number(matched.price))) return Number(matched.price);
      const prices = invs.map((it) => Number(it?.price)).filter(Number.isFinite);
      if (prices.length) return Math.min(...prices);
    }
    return 0;
  };

  // Chuẩn hoá 1 item về format chung
  const normalizeLine = (raw) => {
    const productKey =
      raw?.product_id ?? raw?.id ?? raw?._id ?? raw?.sku ?? raw?.productKey ?? raw?.product;
    const size =
      raw?.size ?? raw?.variant ?? raw?.option ?? raw?.inventory_size ?? raw?.selected_size;
    const quantity =
      Number(raw?.quantity ?? raw?.qty ?? raw?.count ?? raw?.amount ?? raw?.num) || 0;
    const price =
      Number(raw?.price ?? raw?.unit_price ?? raw?.unitPrice) || undefined;
    const inventory_id = raw?.inventory_id ?? raw?.inventoryId ?? raw?.variant_id;
    return { productKey, size, quantity, price, inventory_id };
  };

  // Duyệt cả 2 dạng cart
  const iterateCart = () => {
    const out = [];
    if (Array.isArray(cartItems?.items)) {
      for (const it of cartItems.items) out.push(normalizeLine(it));
    } else if (cartItems && typeof cartItems === 'object') {
      for (const prodKey of Object.keys(cartItems)) {
        const sizeMap = cartItems[prodKey];
        if (!sizeMap || typeof sizeMap !== 'object') continue;
        for (const size of Object.keys(sizeMap)) {
          out.push(normalizeLine({ productKey: prodKey, size, quantity: sizeMap[size] }));
        }
      }
    }
    return out;
  };

  const buildOrderItems = () => {
    const lines = iterateCart();
    const items = [];

    for (const ln of lines) {
      if (!ln || !ln.quantity || ln.quantity <= 0) continue;

      // Ưu tiên inventory_id nếu có
      if (ln.inventory_id) {
        items.push({
          inventory_id: ln.inventory_id,
          quantity: ln.quantity,
          price: ln.price,
        });
        continue;
      }

      // Map productKey -> product_id số nếu có products
      const p = ln.productKey !== undefined ? findProductByAnyKey(ln.productKey) : null;
      const numericProductId = Number(p?.product_id ?? p?.id);
      const hasNumericId = Number.isFinite(numericProductId);
      const unitPrice = (ln.price && Number.isFinite(Number(ln.price)))
        ? Number(ln.price)
        : pickUnitPriceFromProduct(p, ln.size);

      if (hasNumericId) {
        items.push({
          product_id: numericProductId,
          size: ln.size,
          quantity: ln.quantity,
          price: unitPrice || undefined,
        });
      } else {
        // fallback: gửi external_key để backend tự tra (nếu backend hỗ trợ)
        items.push({
          external_key: String(ln.productKey ?? ''),
          size: ln.size,
          quantity: ln.quantity,
          price: unitPrice || undefined,
        });
      }
    }
    return items;
  };

  const hasQty = (() => {
    if (Array.isArray(cartItems?.items)) {
      return cartItems.items.some((it) => Number(it?.quantity ?? it?.qty ?? it?.count) > 0);
    }
    if (cartItems && typeof cartItems === 'object') {
      return Object.values(cartItems).some((sizeMap) =>
        sizeMap && typeof sizeMap === 'object' &&
        Object.values(sizeMap).some((q) => Number(q) > 0)
      );
    }
    return false;
  })();

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    if (!token) {
      toast.error('Please login first.');
      navigate('/login');
      return;
    }
    if (!formData.fullName || !formData.phone_num || !formData.address || !formData.city || !formData.country) {
      toast.error('Please fill all required delivery fields.');
      return;
    }

    const orderItems = buildOrderItems();
    if (!hasQty || orderItems.length === 0) {
      console.warn('[checkout] cartItems=', cartItems, 'orderItems=', orderItems, 'products.len=', products?.length);
      toast.error('Your cart is empty.');
      return;
    }

    const amount = Number(getCartAmount()) + Number(delivery_fee || 0);
    const orderData = {
      address: {
        recipient_name: formData.fullName,
        phone_num: formData.phone_num,
        address: formData.address,
        city: formData.city,
        country: formData.country,
        note: formData.note,
      },
      items: orderItems,
      amount,
      payment_method: method,
    };

    try {
      if (method === 'cod') {
        const res = await axios.post(`${apiBase}/api/order1/place`, orderData, { headers: authHeaders, withCredentials: true });
        if (res.data?.success) {
          setCartItems({});
          toast.success('Order placed successfully!');
          navigate('/orders');
        } else {
          toast.error(res.data?.message || 'Failed to place order.');
        }
      } else if (method === 'stripe') {
        const res = await axios.post(`${apiBase}/api/orders/stripe`, orderData, { headers: authHeaders });
        if (res.data?.success) {
          const { session_url, session_id } = res.data;
          localStorage.setItem('stripe_session_id', session_id);
          localStorage.setItem('order_address', JSON.stringify(orderData.address));
          localStorage.setItem('order_amount', String(amount));
          window.location.replace(session_url);
        } else {
          toast.error(res.data?.message || 'Stripe checkout failed.');
        }
      } else if (method === 'momo') {
        const res = await axios.post(`${apiBase}/api/orders/momo`, orderData, { headers: authHeaders });
        if (res.data?.success) {
          const { paymentUrl } = res.data;
          localStorage.setItem('momo_address', JSON.stringify(orderData.address));
          localStorage.setItem('momo_amount', String(amount));
          window.location.replace(paymentUrl);
        } else {
          toast.error(res.data?.message || 'MoMo init payment failed.');
        }
      }
    } catch (err) {
      console.error(err);
      toast.error(err?.response?.data?.message || err.message || 'Checkout error');
    }
  };

  return (
    <form onSubmit={onSubmitHandler} className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t">
      {/* Left */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1={'DELIVERY'} text2={'INFORMATION'} />
        </div>
        <input required name="fullName" value={formData.fullName} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Full name" />
        <input required name="phone_num" value={formData.phone_num} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="tel" placeholder="Phone number" />
        <input required name="address" value={formData.address} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Address" />
        <div className="flex gap-3">
          <input required name="city" value={formData.city} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="City" />
          <input required name="country" value={formData.country} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" type="text" placeholder="Country" />
        </div>
        <textarea name="note" value={formData.note} onChange={onChangeHandler} className="border border-gray-300 rounded py-1.5 px-3.5 w-full" placeholder="Note (optional)" rows="3" />
      </div>

      {/* Right */}
      <div className="mt-8">
        <div className="mt-8 min-w-80">
          <CartTotal />
          <div className="text-sm text-gray-600 mt-2">
            <div>Items: <b>{currency}{getCartAmount()}</b></div>
            <div>Delivery: <b>{currency}{delivery_fee || 0}</b></div>
            <div>Total: <b>{currency}{(Number(getCartAmount()) + Number(delivery_fee || 0)).toFixed(2)}</b></div>
          </div>
        </div>

        <div className="mt-12">
          <Title text1={'PAYMENT'} text2={'METHOD'} />
          <div className="flex gap-3 flex-col lg:flex-row">
            <div onClick={() => setMethod('stripe')} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'stripe' ? 'bg-green-400' : ''}`}></p>
              <img className="h-5 mx-4" src={assets.stripe_logo} alt="Stripe" />
            </div>
            <div onClick={() => setMethod('momo')} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'momo' ? 'bg-green-400' : ''}`}></p>
              <img className="h-5 mx-4" src={momoLogo} alt="MoMo" />
            </div>
            <div onClick={() => setMethod('cod')} className="flex items-center gap-3 border p-2 px-3 cursor-pointer">
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-400' : ''}`}></p>
              <p className="text-gray-500 text-sm font-medium mx-4">CASH ON DELIVERY</p>
            </div>
          </div>

          <div className="w-full text-end mt-8">
            <button type="submit" className="bg-black text-white px-16 py-3 text-sm">
              PLACE ORDER
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

export default PlaceOrder;
