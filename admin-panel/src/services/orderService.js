// src/services/orderService.js
import axios from 'axios';
import { backendUrl } from '../App';

const orderService = {
  /**
   * Get paginated list of orders with filtering options
   * @param {Object} options - Query parameters for filtering, sorting and pagination
   */
  getOrders: async (options = {}) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(options).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.append(k, v);
      });
      const { data } = await axios.get(
        `${backendUrl}/api/orders${qs.toString() ? `?${qs.toString()}` : ''}`,
        {
          headers: {
            token: localStorage.getItem('token'),
            // Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * Get detailed information for a single order
   * @param {string|number} orderId
   */
  getOrderDetails: async (orderId) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/orders/${orderId}`,
        {
          headers: {
            token: localStorage.getItem('token'),
            // Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * Update order status
   * @param {string|number} orderId
   * @param {string} status
   */
  updateOrderStatus: async (orderId, status) => {
    try {
      const { data } = await axios.patch(
        `${backendUrl}/api/orders/${orderId}/status`,
        { status },
        {
          headers: {
            token: localStorage.getItem('token'),
            // Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * Get orders for a specific date with pagination and filter support
   * @param {Object} options - { date, page, limit, status, ... }
   */
  getOrdersByDate: async (options = {}) => {
    try {
      const qs = new URLSearchParams();
      Object.entries(options).forEach(([k, v]) => {
        if (v !== undefined && v !== null && v !== '') qs.append(k, v);
      });
      const { data } = await axios.get(
        `${backendUrl}/api/orders/by-date${qs.toString() ? `?${qs.toString()}` : ''}`,
        {
          headers: {
            token: localStorage.getItem('token'),
            // Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * Get order statistics 
   * @param {string} startDate - YYYY-MM-DD
   * @param {string} endDate   - YYYY-MM-DD
   */
  getOrderStatistics: async (startDate, endDate) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/orders/statistics`,
        {
          params: { start_date: startDate, end_date: endDate },
          headers: {
            token: localStorage.getItem('token'),
            // Authorization: `Bearer ${localStorage.getItem('token')}`,
          },
        }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },
};

export default orderService;
