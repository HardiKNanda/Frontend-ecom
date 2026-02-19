import api from './api';
import axios from 'axios';

// Direct Product Service connection (bypass gateway)
const productServiceApi = axios.create({
  baseURL: 'http://localhost:8083',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token to direct service requests
productServiceApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - don't auto-logout on errors
productServiceApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.warn('Product service error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

export const productService = {
  getAllProducts: async (params = {}) => {
    try {
      const response = await productServiceApi.get('/api/products', { params });
      return response.data || [];
    } catch (error) {
      console.warn('Product service error, returning empty array:', error.message);
      return [];
    }
  },

  getProductById: async (id) => {
    const response = await productServiceApi.get(`/api/products/${id}`);
    return response.data;
  },

  searchProducts: async (query) => {
    const response = await productServiceApi.get('/api/products/search', { params: { q: query } });
    return response.data;
  },

  // Admin endpoints
  createProduct: async (productData) => {
    const response = await productServiceApi.post('/api/products', productData);
    return response.data;
  },

  updateProduct: async (id, productData) => {
    const response = await productServiceApi.put(`/api/products/${id}`, productData);
    return response.data;
  },

  deleteProduct: async (id) => {
    const response = await productServiceApi.delete(`/api/products/${id}`);
    return response.data;
  },
};
