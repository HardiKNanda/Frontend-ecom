import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080';
const USER_SERVICE_URL = 'http://localhost:8000'; // Direct User Service URL

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Create a separate instance for User Service (temporary workaround)
const userServiceApi = axios.create({
  baseURL: USER_SERVICE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add JWT token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

userServiceApi.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor - handle 401 only for login/auth endpoints
api.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only logout on 401 for auth-related endpoints
    if (error.response?.status === 401) {
      const requestUrl = error.config?.url || '';
      // Only redirect if it's an auth endpoint that failed
      if (requestUrl.includes('/login') || requestUrl.includes('/register')) {
        return Promise.reject(error);
      }
      // For other endpoints, just reject without clearing auth
      console.warn('API returned 401:', requestUrl);
    }
    return Promise.reject(error);
  }
);

userServiceApi.interceptors.response.use(
  (response) => response,
  (error) => {
    // Only reject, don't auto-logout
    if (error.response?.status === 401) {
      console.warn('User service returned 401');
    }
    return Promise.reject(error);
  }
);

export default api;
export { userServiceApi };
