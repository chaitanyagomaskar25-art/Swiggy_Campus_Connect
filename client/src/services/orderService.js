import apiClient from './apiClient';

export const placeSoloOrder = async (payload) => {
  const { data } = await apiClient.post('/orders/solo', payload);
  return data.data.order;
};

export const getMyOrders = async (params = {}) => {
  const { data } = await apiClient.get('/orders/my', { params });
  return data.data;
};

export const getOrderDetail = async (orderId) => {
  const { data } = await apiClient.get(`/orders/${orderId}`);
  return data.data;
};

export const cancelOrder = async (orderId, reason) => {
  const { data } = await apiClient.post(`/orders/${orderId}/cancel`, { reason });
  return data.data.order;
};
