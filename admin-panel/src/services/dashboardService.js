// services/dashboardService.js
import axios from 'axios';

// Lấy URL từ env của Vite (tạo .env nếu chưa có)
const backendUrl = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';

// Axios instance + tự gắn Authorization
const api = axios.create({
  baseURL: backendUrl,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const t = localStorage.getItem('token');
  if (t) config.headers.Authorization = `Bearer ${t}`;
  return config;
});

const dashboardService = {
  // luôn return res.data
  getDashboardStats: async (startDate, endDate) => {
    const res = await api.get('/api/dashboard/stats', {
      params: { start_date: startDate, end_date: endDate },
    });
    return res.data;
  },

  getRevenueData: async (startDate, endDate) => {
    const res = await api.get('/api/dashboard/revenue', {
      params: { start_date: startDate, end_date: endDate },
    });
    return res.data;
  },

  getTopProducts: async (startDate, endDate) => {
    const res = await api.get('/api/dashboard/top-products', {
      params: { start_date: startDate, end_date: endDate },
    });
    return res.data;
  },

  getKOLPerformance: async (startDate, endDate, sortBy = 'commission') => {
    const res = await api.get('/api/dashboard/kol-performance', {
      params: { start_date: startDate, end_date: endDate, sort_by: sortBy },
    });
    return res.data;
  },

  getCustomerStats: async (startDate, endDate) => {
    const res = await api.get('/api/dashboard/customer-stats', {
      params: { start_date: startDate, end_date: endDate },
    });
    return res.data;
  },

  exportData: async (startDate, endDate, format = 'csv') => {
    const res = await api.get('/api/dashboard/export', {
      params: { start_date: startDate, end_date: endDate, format },
      responseType: 'blob',
      headers: { Accept: 'application/octet-stream' },
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `dashboard-export-${startDate}-${endDate}.${format}`);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);

    return true;
  },

  // ⚠️ Không .data lần nữa vì các hàm trên đã trả res.data
  refreshDashboard: async (startDate, endDate) => {
    const [stats, revenue, products, kol, customers] = await Promise.all([
      dashboardService.getDashboardStats(startDate, endDate),
      dashboardService.getRevenueData(startDate, endDate),
      dashboardService.getTopProducts(startDate, endDate),
      dashboardService.getKOLPerformance(startDate, endDate),
      dashboardService.getCustomerStats(startDate, endDate),
    ]);

    return { stats, revenue, products, kol, customers };
  },
};

export default dashboardService;
