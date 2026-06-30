import api from './api';

export const getFoodPosts = (params) => api.get('/food', { params });
export const getFoodPost = (id) => api.get(`/food/${id}`);
export const getMyPosts = () => api.get('/food/donor/my-posts');
export const createPost = (data) => api.post('/food', data);
export const updatePost = (id, data) => api.put(`/food/${id}`, data);
export const deletePost = (id) => api.delete(`/food/${id}`);
