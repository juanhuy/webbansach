// src/services/reviewService.js
import axios from 'axios';
import { backendUrl } from '../App';

const getAuthHeaders = () => {
  const token = localStorage.getItem('token') || '';
  return {
    token,                                // middleware của bạn chấp nhận 'token'
    Authorization: token ? `Bearer ${token}` : undefined, // và cả Bearer
  };
};

const buildQuery = (options = {}) => {
  const qs = new URLSearchParams();
  Object.entries(options).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      qs.append(key, value);
    }
  });
  const s = qs.toString();
  return s ? `?${s}` : '';
};

const reviewService = {
  /**
   * ADMIN: Get paginated list of reviews with filtering options
   * @param {Object} options
   *  - page, limit, search, status ('all'|'pending'|'approved'|'rejected')
   *  - product (text search by product name), rating ('all'|1..5)
   *  - sort_by ('creation_at'|'rate'|'status'), sort_order ('ASC'|'DESC')
   */
  getReviews: async (options = {}) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/reviews${buildQuery(options)}`,
        { headers: getAuthHeaders() }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * ADMIN: Get detailed information for a single review
   * @param {string|number} reviewId
   */
  getReviewDetails: async (reviewId) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/reviews/${reviewId}`,
        { headers: getAuthHeaders() }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * ADMIN: Update review status (approve/reject)
   * @param {string|number} reviewId
   * @param {'approved'|'rejected'|'pending'} status
   * @param {string} [rejectionReason] - required if status === 'rejected'
   */
  updateReviewStatus: async (reviewId, status, rejectionReason = '') => {
    try {
      const payload = { status };
      if (status === 'rejected') payload.rejection_reason = rejectionReason;

      const { data } = await axios.put(
        `${backendUrl}/api/reviews/${reviewId}/status`,
        payload,
        { headers: getAuthHeaders() }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * ADMIN: Get review statistics (status counts, rating counts, top products)
   */
  getReviewStatistics: async () => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/reviews/statistics`,
        { headers: getAuthHeaders() }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * ADMIN: Delete a review
   * @param {string|number} reviewId
   */
  deleteReview: async (reviewId) => {
    try {
      const { data } = await axios.delete(
        `${backendUrl}/api/reviews/${reviewId}`,
        { headers: getAuthHeaders() }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * PUBLIC (user-facing): Get approved reviews list
   * @param {Object} options
   *  - product_id, rating ('all'|1..5), page, limit
   *  - sort_by ('creation_at'|'rate'|'status'), sort_order ('ASC'|'DESC')
   */
  getUserReviews: async (options = {}) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/reviews/list${buildQuery(options)}`
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * CUSTOMER: Add a review (requires auth)
   * @param {Object} payload
   *  - product_id (number) (required)
   *  - rate (1..5) (required)
   *  - content (string)
   *  - order_item_id (number) (required)
   *  - status? (optional; server defaults to 'pending')
   */
  addReview: async (payload) => {
    try {
      const { data } = await axios.post(
        `${backendUrl}/api/reviews/add`,
        payload,
        { headers: getAuthHeaders() }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },

  /**
   * CUSTOMER: Check if current user already reviewed an order item
   * @param {number|string} orderItemId
   * @returns {Promise<{success:boolean, hasReview:boolean}>}
   */
  checkReviewExists: async (orderItemId) => {
    try {
      const { data } = await axios.get(
        `${backendUrl}/api/reviews/check-review/${orderItemId}`,
        { headers: getAuthHeaders() }
      );
      return data;
    } catch (error) {
      throw error.response ? error.response.data : error;
    }
  },
};

export default reviewService;
