import api from './api';
import axios from 'axios';

// Direct Payment Service connection
const paymentServiceApi = axios.create({
  baseURL: 'http://localhost:8084',
  headers: {
    'Content-Type': 'application/json',
  },
});

paymentServiceApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

export const paymentService = {
  createPayment: async (orderId, userId, amount) => {
    const response = await paymentServiceApi.post('/api/payments/create', {
      orderId,
      userId,
      amount
    });
    return response.data;
  },

  verifyPayment: async (razorpayOrderId, razorpayPaymentId, signature) => {
    const response = await paymentServiceApi.post('/api/payments/verify', {
      razorpayOrderId,
      razorpayPaymentId,
      signature
    });
    return response.data;
  },

  // Legacy method for compatibility
  processPayment: async (paymentData) => {
    return await paymentService.createPayment(
      paymentData.orderId,
      paymentData.userId,
      paymentData.amount
    );
  },

  getPaymentStatus: async (paymentId) => {
    const response = await paymentServiceApi.get(`/api/payments/${paymentId}/status`);
    return response.data;
  },
};
