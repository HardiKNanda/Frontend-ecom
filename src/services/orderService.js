import api, { userServiceApi } from './api';
import axios from 'axios';

// Direct Order Service connection (bypass gateway)
const orderServiceApi = axios.create({
  baseURL: 'http://localhost:8010',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token and User ID to direct service requests
orderServiceApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    if (userId) {
      config.headers['X-User-Id'] = userId;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - don't auto-logout on errors
orderServiceApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.warn('Order service error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

export const orderService = {
  checkout: async (orderData) => {
    const response = await orderServiceApi.post('/api/orders/place', orderData);
    return response.data;
  },

  getMyOrders: async () => {
    const response = await orderServiceApi.get('/api/orders/user');
    return response.data;
  },

  getOrderById: async (id) => {
    const response = await orderServiceApi.get(`/api/orders/${id}`);
    return response.data;
  },

  // Admin endpoints
  getAllOrders: async () => {
    try {
      const response = await orderServiceApi.get('/api/orders');
      return response.data || [];
    } catch (error) {
      console.warn('Order service responded with error, returning empty array:', error.message);
      return [];
    }
  },

  updateOrderStatus: async (id, status) => {
    const response = await orderServiceApi.put(`/api/orders/${id}/status`, { status });
    return response.data;
  },
};
