import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE || 'http://localhost:4000';

const api = axios.create({ baseURL });

api.interceptors.request.use(config => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export default {
  login: (payload) => api.post('/auth/login', payload),
  signup: (payload) => api.post('/auth/signup', payload),
  getProfile: () => api.get('/auth/profile'),
  createCategory: (payload) => api.post('/category', payload),
  getCategories: () => api.get('/categories'),
  updateCategory: (categoryId, payload) => api.put(`/category/${categoryId}`, payload),
  deleteCategory: (categoryId) => api.delete(`/category/${categoryId}`),
  createService: (categoryId, payload) => api.post(`/category/${categoryId}/service`, payload),
  getServices: (categoryId) => api.get(`/category/${categoryId}/services`),
  updateService: (categoryId, serviceId, payload) => api.put(`/category/${categoryId}/service/${serviceId}`, payload),
  deleteService: (categoryId, serviceId) => api.delete(`/category/${categoryId}/service/${serviceId}`)
};
