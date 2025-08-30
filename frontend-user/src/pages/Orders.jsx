import React, { useContext, useEffect, useState } from 'react';
import { ShopContext } from '../context/ShopContext';
import Title from '../components/Title';
import axios from 'axios';
import { toast } from 'react-toastify';
import Rating from 'react-rating';
import { assets } from '../assets/assets';
import '../styles/Orders.css';

const Orders = () => {
  const { backendUrl, token, currency, navigate } = useContext(ShopContext);
  const [orders, setOrders] = useState([]);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [selectedItem, setSelectedItem] = useState(null);
  const [reviewData, setReviewData] = useState({ rate: 0, content: '' });
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [reviewedItems, setReviewedItems] = useState({});

  const checkIfItemReviewed = async (orderItemId) => {
    try {
      const response = await axios.get(
        `${backendUrl}/api/reviews/check-review/${orderItemId}`,
        { headers: { token } }
      );
      return response.data.hasReview;
    } catch (error) {
      console.error('Error checking review status:', error);
      return false;
    }
  };

  const loadReviewStatuses = async (orders) => {
    const statuses = {};
    for (const order of orders) {
      for (const item of order.items) {
        const hasReview = await checkIfItemReviewed(item.order_item_id);
        statuses[item.order_item_id] = hasReview;
      }
    }
    setReviewedItems(statuses);
  };

  const loadOrderData = async () => {
    try {
      if (!token) {
        navigate('/login');
        return;
      }

      const response = await axios.post(
        `${backendUrl}/api/order1/userorders`,
        {},
        { headers: { token } }
      );

      if (response.data.success) {
        const ordersWithItems = await Promise.all(
          response.data.orders.map(async (order) => {
            const itemsResponse = await axios.get(
              `${backendUrl}/api/order1/items/${order.id}`,
              { headers: { token } }
            );
            const updatedItems = itemsResponse.data.items.map((item) => ({
              ...item,
              image: item.image && item.image[0]
                ? [`${backendUrl}${item.image[0]}`]
                : [],
            }));
            return { ...order, items: updatedItems || [] };
          })
        );

        const sortedOrders = ordersWithItems.sort(
          (a, b) => new Date(b.created_at) - new Date(a.created_at)
        );
        setOrders(sortedOrders);
        await loadReviewStatuses(sortedOrders);
      } else {
        console.error('Failed to load orders:', response.data.message);
      }
    } catch (error) {
      console.error('Error loading orders:', error);
    }
  };

  useEffect(() => {
    loadOrderData();
  }, [token]);

  const openReviewModal = (order, item) => {
    setSelectedOrder(order);
    setSelectedItem(item);
    setShowReviewModal(true);
  };

  const closeReviewModal = () => {
    setShowReviewModal(false);
    setSelectedOrder(null);
    setSelectedItem(null);
    setReviewData({ rate: 0, content: '' });
  };

  const handleReviewChange = (field, value) => {
    setReviewData((prevData) => ({ ...prevData, [field]: value }));
  };

  const submitReview = async (e) => {
    e.preventDefault();
    if (reviewData.rate === 0) {
      toast.error('Please select a rating.');
      return;
    }
    if (!reviewData.content.trim()) {
      toast.error('Please enter the review content.');
      return;
    }

    try {
      const response = await axios.post(
        `${backendUrl}/api/reviews/add`,
        {
          product_id: selectedItem.product_id,
          rate: reviewData.rate,
          content: reviewData.content,
          order_item_id: selectedItem.order_item_id,
          status: 'pending',
        },
        { headers: { token } }
      );

      if (response.data.success) {
        toast.success('Review submitted successfully!');
        closeReviewModal();
        await loadOrderData();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error submitting review:', error);
      toast.error('Failed to submit review.');
    }
  };

  const openCancelModal = (order) => {
    setOrderToCancel(order);
    setShowCancelModal(true);
  };

  const closeCancelModal = () => {
    setShowCancelModal(false);
    setOrderToCancel(null);
  };

  const cancelOrder = async () => {
    if (!orderToCancel) return;
    try {
      const response = await axios.post(
        `${backendUrl}/api/order1/cancel-order`,
        { orderId: orderToCancel.id },
        { headers: { token } }
      );
      if (response.data.success) {
        toast.success('Order canceled successfully.');
        closeCancelModal();
        await loadOrderData();
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error('Error canceling order:', error);
      toast.error('Failed to cancel order.');
    }
  };

  const canReviewItem = (item) => {
    return !reviewedItems[item.order_item_id];
  };

  return (
    <div className="orders-container">
      <div className="orders-title">
        <Title text1={'MY'} text2={'ORDERS'} />
      </div>

      <div>
        {orders.length === 0 ? (
          <p className="no-orders">No orders found.</p>
        ) : (
          orders.map((order, index) => (
            <div key={index} className="order-card">
              <div className="order-header">
                <div className="order-info">
                  <p className="order-id">Order #{order.id}</p>
                  <p className="order-date">
                    Placed on: {new Date(order.created_at).toLocaleString()}
                  </p>
                </div>
                <div className="order-actions">
                  <p className="order-total">Total: {currency}{order.total}</p>
                  <div className="order-status">
                    <span className={`status-dot ${order.status === 'cancelled' ? 'red' : 'green'}`}></span>
                    <p>{order.status}</p>
                  </div>
                  <button onClick={loadOrderData} className="btn-refresh">Refresh Status</button>
                  {order.status === 'pending' && (
                    <button onClick={() => openCancelModal(order)} className="btn-cancel">Cancel Order</button>
                  )}
                </div>
              </div>

              {order.items.length === 0 ? (
                <p className="no-items">No items in this order.</p>
              ) : (
                order.items.map((item, i) => (
                  <div key={i} className="order-item">
                    <img crossOrigin="anonymous" src={item.image?.[0] || 'https://via.placeholder.com/80'} alt={item.name} className="item-image" />
                    <div className="item-details">
                      <p className="item-name">{item.name}</p>
                      <div className="item-meta">
                        <p>{currency}{item.price}</p>
                        <p>Quantity: {item.quantity}</p>
                        <p>Size: {item.size}</p>
                      </div>
                      <p>Payment Method: <span>{order.payment_method || 'N/A'}</span></p>
                      <p>Payment Status: <span>{order.payment_status}</span></p>
                    </div>
                    {order.status === 'delivered' && (
                      canReviewItem(item) ? (
                        <button onClick={() => openReviewModal(order, item)} className="btn-review">Review</button>
                      ) : (
                        <div className="reviewed-label">✓ Reviewed</div>
                      )
                    )}
                  </div>
                ))
              )}
            </div>
          ))
        )}
      </div>

      {/* Review Modal */}
      {showReviewModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Review Product: {selectedItem?.name}</h2>
            <form onSubmit={submitReview} className="modal-form">
              <label>Select Rating:</label>
              <Rating
                initialRating={reviewData.rate}
                onChange={(value) => handleReviewChange('rate', value)}
                emptySymbol={<img src={assets.star_dull_icon} className="star" alt="empty star" />}
                fullSymbol={<img src={assets.star_icon} className="star" alt="full star" />}
                fractions={1}
              />
              <label>Review Content:</label>
              <textarea value={reviewData.content} onChange={(e) => handleReviewChange('content', e.target.value)} rows="4" />
              <div className="modal-actions">
                <button type="button" onClick={closeReviewModal} className="btn-cancel">Cancel</button>
                <button type="submit" className="btn-submit">Submit Review</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Cancel Modal */}
      {showCancelModal && (
        <div className="modal-overlay">
          <div className="modal">
            <h2>Cancel Order #{orderToCancel?.id}</h2>
            <p>Are you sure you want to cancel this order? This action cannot be undone.</p>
            <div className="modal-actions">
              <button onClick={closeCancelModal} className="btn-cancel">No</button>
              <button onClick={cancelOrder} className="btn-danger">Yes</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Orders;
