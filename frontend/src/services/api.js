
import axios from 'axios';

export const API_ORIGIN = import.meta.env.VITE_API_ORIGIN || '';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api'
});

export const resolveImageUrl = (image) => {
  if (!image) return '';
  if (/^(https?:|data:|blob:)/i.test(image)) return image;
  if (image.startsWith('/')) return `${API_ORIGIN}${image}`;
  return `${API_ORIGIN}/${image}`;
};

// Automatically attach login token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('kara-token');

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
