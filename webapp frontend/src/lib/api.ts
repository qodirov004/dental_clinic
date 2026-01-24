import axios from 'axios';

// Use environment variable or fallback to relative path (for proxy)
// Use environment variable or fallback to pythonanywhere production
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://vettakhirov.pythonanywhere.com/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('token');
    if (token) {
        config.headers.Authorization = `Token ${token}`;
    }
    return config;
});

export const ShopAPI = {
    getProducts: () => api.get('/shop/products/'),
    getCategories: () => api.get('/shop/categories/'),
    createOrder: (data: any) => api.post('/shop/orders/', data),
};

export const GamesAPI = {
    getWallet: () => api.get('/games/wallet/'),
    spin: () => api.post('/games/spin/'),
    getLeaderboard: () => api.get('/games/leaderboard/'),
    getPrizes: () => api.get('/games/prizes/'),
    getMyPrizes: () => api.get('/games/my-prizes/'),
    getMyReferrals: () => api.get('/games/my-referrals/'),
};

export default api;
