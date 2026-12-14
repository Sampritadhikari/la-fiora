import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 15000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('lf_token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url || '';
      const isAuthAction =
        url.includes('/auth/login') ||
        url.includes('/auth/admin-login') ||
        url.includes('/auth/register');

      if (!isAuthAction) {
        localStorage.removeItem('lf_token');
        localStorage.removeItem('lf_user');
        window.dispatchEvent(new Event('lf:unauthorized'));
      }
    }
    return Promise.reject(error);
  }
);

export const resolveMediaUrl = (url) => {
  if (!url) return '/images/hero-cafe.jpg';
  if (url.startsWith('http://') || url.startsWith('https://') || url.startsWith('data:')) {
    return url;
  }
  const mediaBase = import.meta.env.VITE_MEDIA_URL || '';
  if (url.startsWith('/uploads/')) {
    return `${mediaBase}${url}`;
  }
  return url;
};

export default api;
