import axios from 'axios';
const API = axios.create({ baseURL: 'http://localhost:5000/api' });

export const register = (body) => API.post('/auth/register', body);
export const login = (body) => API.post('/auth/login', body);
export const getInstruments = () => API.get('/instruments');
export const placeOrder = (token, body) => API.post('/orders', body, { headers: { Authorization: 'Bearer ' + token }});
export const myOrders = (token) => API.get('/orders/my', { headers: { Authorization: 'Bearer ' + token }});
export const getTrades = () => API.get('/orders/trades');
