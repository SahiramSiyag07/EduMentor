import axios from 'axios';
import { toast } from 'react-toastify';

const API_BASE_URL = process.env.REACT_APP_API_URL || '/api';

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor - add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const { response } = error;
    
    if (response) {
      switch (response.status) {
        case 400:
          toast.error(response.data?.message || 'Bad request');
          break;
        case 401:
          toast.error('Session expired. Please login again.');
          localStorage.removeItem('token');
          localStorage.removeItem('user');
          window.location.href = '/login';
          break;
        case 403:
          toast.error('You do not have permission to perform this action');
          break;
        case 404:
          toast.error('Resource not found');
          break;
        case 422:
          const validationErrors = response.data?.errors;
          if (validationErrors) {
            Object.values(validationErrors).forEach(err => toast.error(err));
          } else {
            toast.error(response.data?.message || 'Validation failed');
          }
          break;
        case 500:
          toast.error('Server error. Please try again later.');
          break;
        default:
          toast.error(response.data?.message || 'An error occurred');
      }
    } else if (!error.response) {
      toast.error('Network error. Please check your connection.');
    }
    
    return Promise.reject(error);
  }
);

// Helper methods
export const get = (url, params) => api.get(url, { params });
export const post = (url, data) => api.post(url, data);
export const put = (url, data) => api.put(url, data);
export const patch = (url, data) => api.patch(url, data);
export const del = (url) => api.delete(url);

// Auth API
export const authAPI = {
  login: (email, password) => post('/auth/login', { email, password }),
  register: (data) => post('/auth/register', data),
  forgotPassword: (email) => post('/auth/forgot-password', { email }),
  verifyOTP: (email, otp) => post('/auth/verify-otp', { email, otp }),
  resetPassword: (token, password) => post('/auth/reset-password', { token, password }),
};

// Users API
export const usersAPI = {
  getAll: (params) => get('/users/all', params),
  getById: (id) => get(`/users/${id}`),
  update: (id, data) => put(`/users/${id}`, data),
  delete: (id) => del(`/users/${id}`),
};

// Teachers API
export const teachersAPI = {
  getAll: (params) => get('/teachers', params),
  getById: (id) => get(`/teachers/${id}`),
  getSubjects: () => get('/teachers/subjects'),
  updateProfile: (id, data) => put(`/teachers/${id}`, data),
};

// Bookings API
export const bookingsAPI = {
  getMy: (params) => get('/bookings/my-bookings', params),
  getAll: (params) => get('/bookings/all', params),
  create: (data) => post('/bookings', data),
  update: (id, data) => put(`/bookings/${id}`, data),
  updateStatus: (id, status) => patch(`/bookings/${id}`, { status }),
  cancel: (id) => patch(`/bookings/${id}`, { status: 'cancelled' }),
};

// Chat API
export const chatAPI = {
  getConversations: () => get('/chat/conversations'),
  getMessages: (conversationId) => get(`/chat/${conversationId}`),
  sendMessage: (conversationId, message) => post(`/chat/${conversationId}`, { message }),
  startConversation: (userId) => post('/chat/start', { userId }),
};

// Meetings API
export const meetingsAPI = {
  getMy: () => get('/meetings/my'),
  getById: (id) => get(`/meetings/${id}`),
  create: (data) => post('/meetings', data),
  join: (id) => post(`/meetings/${id}/join`),
  end: (id) => post(`/meetings/${id}/end`),
};

export default api;