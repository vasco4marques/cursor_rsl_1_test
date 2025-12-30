import axios from 'axios';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token if available
api.interceptors.request.use((config) => {
  // Get CSRF token from cookies if available
  const csrftoken = document.cookie
    .split('; ')
    .find(row => row.startsWith('csrftoken='))
    ?.split('=')[1];
  
  if (csrftoken) {
    config.headers['X-CSRFToken'] = csrftoken;
  }
  
  return config;
});

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized
      if (typeof window !== 'undefined') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// API endpoints
export const vatAPI = {
  list: () => api.get('/vat/'),
  get: (id: number) => api.get(`/vat/${id}/`),
  create: (data: any) => api.post('/vat/', data),
  update: (id: number, data: any) => api.put(`/vat/${id}/`, data),
  delete: (id: number) => api.delete(`/vat/${id}/`),
};

export const productAPI = {
  list: (params?: any) => api.get('/products/', { params }),
  get: (id: number) => api.get(`/products/${id}/`),
  create: (data: any) => api.post('/products/', data),
  update: (id: number, data: any) => api.put(`/products/${id}/`, data),
  delete: (id: number) => api.delete(`/products/${id}/`),
};

export const customerAPI = {
  list: (params?: any) => api.get('/customers/', { params }),
  get: (id: number) => api.get(`/customers/${id}/`),
  create: (data: any) => api.post('/customers/', data),
  update: (id: number, data: any) => api.put(`/customers/${id}/`, data),
  delete: (id: number) => api.delete(`/customers/${id}/`),
};

export const customerVIPAPI = {
  list: () => api.get('/customers-vip/'),
  get: (id: number) => api.get(`/customers-vip/${id}/`),
  create: (data: any) => api.post('/customers-vip/', data),
  update: (id: number, data: any) => api.put(`/customers-vip/${id}/`, data),
  delete: (id: number) => api.delete(`/customers-vip/${id}/`),
};

export const invoiceAPI = {
  list: (params?: any) => api.get('/invoices/', { params }),
  get: (id: number) => api.get(`/invoices/${id}/`),
  create: (data: any) => api.post('/invoices/', data),
  update: (id: number, data: any) => api.put(`/invoices/${id}/`, data),
  delete: (id: number) => api.delete(`/invoices/${id}/`),
  approve: (id: number) => api.post(`/invoices/${id}/approve/`),
  reject: (id: number) => api.post(`/invoices/${id}/reject/`),
  issue: (id: number) => api.post(`/invoices/${id}/issue/`),
  confirmPayment: (id: number) => api.post(`/invoices/${id}/confirm_payment/`),
  deleteInvoice: (id: number) => api.delete(`/invoices/${id}/delete_invoice/`),
  print: (id: number) => api.get(`/invoices/${id}/print/`),
  archivePaidInvoices: (year?: number) => api.post('/invoices/archive_paid_invoices/', { year }),
};

export const userAPI = {
  list: (params?: any) => api.get('/users/', { params }),
  get: (id: number) => api.get(`/users/${id}/`),
  create: (data: any) => api.post('/users/', data),
  update: (id: number, data: any) => api.put(`/users/${id}/`, data),
  delete: (id: number) => api.delete(`/users/${id}/`),
};

export const closedInvoiceAPI = {
  list: () => api.get('/closed-invoices/'),
  get: (id: number) => api.get(`/closed-invoices/${id}/`),
};

export const authAPI = {
  getCsrfToken: () => api.get('/auth/csrf-token/'),
  login: (username: string, password: string) => 
    api.post('/auth/login/', { username, password }),
  logout: () => api.post('/auth/logout/'),
  currentUser: () => api.get('/auth/current-user/'),
};

