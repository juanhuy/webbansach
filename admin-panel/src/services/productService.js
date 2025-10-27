// src/services/productService.js
import axios from 'axios';
import { backendUrl } from '../App';

/** Gắn header auth từ localStorage */
const withAuthHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['token'] = token; // tương thích backend cũ nếu còn dùng
  }
  return { headers };
};

/** Object -> query string, bỏ undefined/null/'' */
const toQueryString = (obj = {}) => {
  const qs = new URLSearchParams();
  Object.entries(obj).forEach(([k, v]) => {
    if (v === undefined || v === null || v === '') return;
    if (Array.isArray(v)) v.forEach((i) => qs.append(k, i));
    else qs.append(k, v);
  });
  return qs.toString();
};

/** Chuẩn hoá lỗi */
const normalizeError = (err) => {
  if (err?.response?.data) return err.response.data;
  if (err?.message) return { success: false, message: err.message };
  return { success: false, message: 'Unknown error' };
};

const productService = {
  /**
   * Get paginated list of products with filtering options
   * options: { page, limit, search, category_id, sort_by, sort_order, min_price, max_price, in_stock }
   */
  async getProducts(options = {}) {
    try {
      const q = toQueryString(options);
      const url = `${backendUrl}/api/products${q ? `?${q}` : ''}`;
      const res = await axios.get(url, withAuthHeaders());
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Get detailed information for a single product */
  async getProductDetails(productId) {
    try {
      const res = await axios.get(
        `${backendUrl}/api/products/details/${productId}`,
        withAuthHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Get product information for editing */
  async getProductForEdit(productId) {
    try {
      const res = await axios.get(
        `${backendUrl}/api/products/edit/${productId}`,
        withAuthHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Add a new product (FormData với ảnh) */
  async addProduct(formData) {
    try {
      // KHÔNG set Content-Type để browser tự set boundary
      const res = await axios.post(
        `${backendUrl}/api/products`,
        formData,
        withAuthHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Update an existing product (FormData với ảnh) */
  async updateProduct(productId, formData) {
    try {
      const res = await axios.put(
        `${backendUrl}/api/products/:id${productId}`,
        formData,
        withAuthHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Delete a product */
  async deleteProduct(productId) {
    try {
      const res = await axios.delete(
        `${backendUrl}/api/products/${productId}`,
        withAuthHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Delete a product image */
  async deleteProductImage(imageId) {
    try {
      const res = await axios.delete(
        `${backendUrl}/api/products/image/${imageId}`,
        withAuthHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** (Tuỳ chọn) Best-sellers */
  async getBestSellers() {
    try {
      const res = await axios.get(
        `${backendUrl}/api/products/best-sellers`,
        withAuthHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },
};

export default productService;
