import axios from 'axios';
import { ApiError } from '../mocks/utils';

const TOKEN_KEY = 'helpdesk_token';

const client = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'https://localhost:7292/api',
});

client.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

client.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status || 0;
    const data = error.response?.data;

    let message = 'Bir hata oluştu. Lütfen tekrar deneyin.';
    let fieldErrors = null;

    if (data?.message) {
      message = data.message;
    } else if (data?.errors) {
      fieldErrors = {};
      for (const key in data.errors) {
        fieldErrors[key.charAt(0).toLowerCase() + key.slice(1)] = data.errors[key][0];
      }
      message = data.title || 'Form bilgileri eksik.';
    } else if (status === 401) {
      message = 'Oturum süresi dolmuş, lütfen tekrar giriş yapın.';
    } else if (status === 0) {
      message = 'Sunucuya ulaşılamıyor. Backend çalışıyor mu kontrol edin.';
    }

    return Promise.reject(new ApiError(message, status, fieldErrors));
  }
);

export default client;