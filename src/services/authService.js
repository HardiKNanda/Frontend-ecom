import api, { userServiceApi } from './api';

export const authService = {
  register: async (userData) => {
    // Use direct User Service connection (temporary workaround for Gateway issue)
    const response = await userServiceApi.post('/api/users/register', userData);
    return response.data;
  },

  login: async (credentials) => {
    // Use direct User Service connection (temporary workaround for Gateway issue)
    const response = await userServiceApi.post('/api/users/login', credentials);
    if (response.data.token) {
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('userId', response.data.id); // Store userId for cart operations
      // Store user info from response including role
      const userInfo = {
        id: response.data.id,
        name: response.data.name,
        email: response.data.email,
        role: response.data.role || 'CUSTOMER' // Use role from response
      };
      localStorage.setItem('user', JSON.stringify(userInfo));
    }
    return response.data;
  },

  logout: () => {
    localStorage.removeItem('token');
    localStorage.removeItem('userId');
    localStorage.removeItem('user');
  },

  getCurrentUser: () => {
    const user = localStorage.getItem('user');
    return user ? JSON.parse(user) : null;
  },

  isAuthenticated: () => {
    return !!localStorage.getItem('token');
  },

  isAdmin: () => {
    const user = authService.getCurrentUser();
    return user?.role === 'ADMIN';
  },
};
