import axios from 'axios';

const api = axios.create({
    baseURL: 'https://83675c623fbbfa.lhr.life/api',
    headers: {
        'Content-Type': 'application/json',
    },
});

export const ShopAPI = {
    getProducts: () => api.get('/shop/products/'),
    createOrder: (data: any) => api.post('/shop/orders/', data),
};

export default api;
