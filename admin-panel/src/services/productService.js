// src/services/productService.js
import axios from 'axios';
import { backendUrl } from '../App';

/** Gắn header auth từ localStorage */
const authHeaders = () => {
  const token = localStorage.getItem('token');
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
    headers['token'] = token; // nếu backend cũ vẫn đọc header này
  }
  return headers;
};

/** Gắn headers theo kiểu dữ liệu */
const withHeaders = ({ isFormData = false } = {}) => {
  const headers = authHeaders();
  // KHÔNG set Content-Type khi là FormData để browser tự set boundary
  if (!isFormData) headers['Content-Type'] = 'application/json';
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
  /** Get paginated list of products with filtering options */
  async getProducts(options = {}) {
    try {
      const q = toQueryString(options);
      const url = `${backendUrl}/api/products${q ? `?${q}` : ''}`;
      const res = await axios.get(url, withHeaders());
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
        withHeaders()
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
        withHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Add a new product (FormData với ảnh) */
  async addProduct(formData) {
    try {
      const res = await axios.post(
        `${backendUrl}/api/products`,
        formData,
        withHeaders({ isFormData: true })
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
        `${backendUrl}/api/products/${productId}`,      // ✅ Sửa ở đây
        formData,
        withHeaders({ isFormData: true })
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** (Tuỳ chọn) Update JSON-only khi không upload ảnh */
  async updateProductJson(productId, payload) {
    try {
      const res = await axios.put(
        `${backendUrl}/api/products/${productId}`,
        payload,
        withHeaders({ isFormData: false })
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
        withHeaders()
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
        withHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },

  /** Best-sellers */
  async getBestSellers() {
    try {
      const res = await axios.get(
        `${backendUrl}/api/products/best-sellers`,
        withHeaders()
      );
      return res.data;
    } catch (error) {
      throw normalizeError(error);
    }
  },
};

export default productService;
