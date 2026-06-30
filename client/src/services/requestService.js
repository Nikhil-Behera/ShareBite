import api from './api';

export const createRequest = (data) => api.post('/requests', data);
export const getMyRequests = () => api.get('/requests/my-requests');
export const getRequestsForFood = (foodId) => api.get(`/requests/food/${foodId}`);
export const updateRequestStatus = (id, status) => api.put(`/requests/${id}/status`, { status });
