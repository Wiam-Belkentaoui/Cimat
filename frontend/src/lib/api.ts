import axios from 'axios';
import { useAuthStore } from '../stores/auth.store';
import toast from 'react-hot-toast';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // Send cookies automatically
  headers: {
    'Content-Type': 'application/json'
  }
});

// Request Interceptor: Attach Token
api.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().token;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor: Handle Errors globally
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const message = error.response?.data?.message || error.message || 'Une erreur est survenue';
    
    // Auth errors
    if (error.response?.status === 401) {
      useAuthStore.getState().logout();
      toast.error('Session expirée. Veuillez vous reconnecter.');
      window.location.href = '/auth';
    } 
    // Permissions
    else if (error.response?.status === 403) {
      toast.error('Accès refusé. Vous n\'avez pas les droits nécessaires.');
    }
    // Others
    else {
      console.error('API Error:', message);
    }
    
    return Promise.reject(error);
  }
);

export default api;
