import api from './api';
import axios from 'axios';

// Direct Cart Service connection (bypass gateway - use order service for cart)
const cartServiceApi = axios.create({
  baseURL: 'http://localhost:8010',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add JWT token and User ID to direct service requests
cartServiceApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    const userId = localStorage.getItem('userId');
    console.log('CartService - Token:', !!token, 'UserId:', userId); // DEBUG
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
cartServiceApi.interceptors.response.use(
  (response) => response,
  (error) => {
    console.warn('Cart service error:', error.response?.status, error.message);
    return Promise.reject(error);
  }
);

export const cartService = {
  getCart: async () => {
    try {
      const response = await cartServiceApi.get('/api/cart');
      return response.data || [];
    } catch (error) {
      console.warn('Get cart error:', error.message);
      return [];
    }
  },

  addToCart: async (productId, quantity = 1, size = null) => {
    try {
      const response = await cartServiceApi.post('/api/cart/add', { productId, quantity, size });
      return response.data;
    } catch (error) {
      console.error('Add to cart error:', error);
      throw error;
    }
  },

  updateCartItem: async (productId, quantity) => {
    try {
      const response = await cartServiceApi.put('/api/cart/update', { productId, quantity });
      return response.data;
    } catch (error) {
      console.error('Update cart error:', error);
      throw error;
    }
  },

  removeFromCart: async (productId) => {
    try {
      const response = await cartServiceApi.delete(`/api/cart/remove?productId=${productId}`);
      return response.data;
    } catch (error) {
      console.error('Remove from cart error:', error);
      throw error;
    }
  },

  clearCart: async () => {
    try {
      const response = await cartServiceApi.delete('/api/cart/clear');
      return response.data;
    } catch (error) {
      console.error('Clear cart error:', error);
      throw error;
    }
  },
};
