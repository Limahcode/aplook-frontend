// Create API Service

import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const api = axios.create({
    baseURL: `${API_URL}/api`,
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
    },
});

// Add token to requests if it exists
api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Products API
export const productsAPI = {
    getAll: (params) => api.get('/products', { params }),
    getBySlug: (slug) => api.get(`/products/${slug}`),
    getFeatured: () => api.get('/products/featured'),
};

// Categories API
export const categoriesAPI = {
    getAll: () => api.get('/categories'),
};

// Auth API
export const authAPI = {
    register: (data) => api.post('/register', data),
    login: (data) => api.post('/login', data),
    logout: () => api.post('/logout'),
    getUser: () => api.get('/user'),
};

// Orders API
export const ordersAPI = {
    create: (data) => api.post('/orders', data),
    getByOrderNumber: (orderNumber) => api.get(`/orders/${orderNumber}`),
    getMyOrders: () => api.get('/my-orders'),
};

// Reviews API
export const reviewsAPI = {
    getProductReviews: (productId, params) => api.get(`/products/${productId}/reviews`, { params }),
    canReview: (productId) => api.get(`/products/${productId}/can-review`),
    createReview: (productId, data) => api.post(`/products/${productId}/reviews`, data),
    updateReview: (reviewId, data) => api.put(`/reviews/${reviewId}`, data),
    deleteReview: (reviewId) => api.delete(`/reviews/${reviewId}`),
    markHelpful: (reviewId) => api.post(`/reviews/${reviewId}/helpful`),
};

// Coupons API
export const couponsAPI = {
    validate: (data) => api.post('/coupons/validate', data),
    getAll: () => api.get('/coupons'),
};

// Admin APIs
export const adminAPI = {
    // Dashboard
    getDashboardStats: () => api.get('/admin/dashboard'),
    
    // Products
    products: {
        getAll: (params) => api.get('/admin/products', { params }),
        getById: (id) => api.get(`/admin/products/${id}`),
        create: (data) => api.post('/admin/products', data),
        update: (id, data) => api.put(`/admin/products/${id}`, data),
        delete: (id) => api.delete(`/admin/products/${id}`),
    },
    
    // Orders
    orders: {
        getAll: (params) => api.get('/admin/orders', { params }),
        getById: (id) => api.get(`/admin/orders/${id}`),
        updateStatus: (id, status) => api.patch(`/admin/orders/${id}/status`, { status }),
    },
    
    // Coupons
    coupons: {
        getAll: () => api.get('/admin/coupons'),
        getById: (id) => api.get(`/admin/coupons/${id}`),
        create: (data) => api.post('/admin/coupons', data),
        update: (id, data) => api.put(`/admin/coupons/${id}`, data),
        delete: (id) => api.delete(`/admin/coupons/${id}`),
    },
};

export default api;