import axios from 'axios';

const api = axios.create({
  baseURL: 'https://social-media-platform-yd36.onrender.com/api',
});

// Add a request interceptor for JWT token injection
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
