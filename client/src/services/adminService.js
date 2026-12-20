import apiClient from './apiClient';

export const getAnalytics = async () => {
  const { data } = await apiClient.get('/admin/analytics');
  return data.data.analytics;
};

export const getVerifications = async (params = {}) => {
  const { data } = await apiClient.get('/admin/verifications', { params });
  return data.data;
};

export const reviewStudentVerification = async (userId, status, note = '') => {
  const { data } = await apiClient.patch(`/admin/verifications/students/${userId}`, { status, note });
  return data.data;
};

export const reviewRunnerVerification = async (runnerId, status) => {
  const { data } = await apiClient.patch(`/admin/verifications/runners/${runnerId}`, { status });
  return data.data;
};

export const getCollegesAndHostels = async () => {
  const { data } = await apiClient.get('/admin/colleges');
  return data.data;
};

export const createCollege = async (payload) => {
  const { data } = await apiClient.post('/admin/colleges', payload);
  return data.data.college;
};

export const deleteCollege = async (id) => {
  const { data } = await apiClient.delete(`/admin/colleges/${id}`);
  return data.data;
};

export const createHostel = async (payload) => {
  const { data } = await apiClient.post('/admin/hostels', payload);
  return data.data.hostel;
};

export const deleteHostel = async (id) => {
  const { data } = await apiClient.delete(`/admin/hostels/${id}`);
  return data.data;
};

export const updateCampusConfig = async (collegeId, payload) => {
  const { data } = await apiClient.patch(`/admin/config/${collegeId}`, payload);
  return data.data.config;
};

export const getAdminRestaurants = async (params = {}) => {
  const { data } = await apiClient.get('/admin/restaurants', { params });
  return data.data.restaurants;
};

export const createRestaurant = async (payload) => {
  const { data } = await apiClient.post('/admin/restaurants', payload);
  return data.data.restaurant;
};

export const deleteRestaurant = async (id) => {
  const { data } = await apiClient.delete(`/admin/restaurants/${id}`);
  return data.data;
};

export const getAdminFoods = async (params = {}) => {
  const { data } = await apiClient.get('/admin/foods', { params });
  return data.data;
};

export const createFoodItem = async (payload) => {
  const { data } = await apiClient.post('/admin/foods', payload);
  return data.data.food;
};

export const updateFoodItem = async (id, payload) => {
  const { data } = await apiClient.patch(`/admin/foods/${id}`, payload);
  return data.data.food;
};

export const deleteFoodItem = async (id) => {
  const { data } = await apiClient.delete(`/admin/foods/${id}`);
  return data.data;
};

export const getMonitoring = async () => {
  const { data } = await apiClient.get('/admin/monitoring');
  return data.data;
};

export const getAdminOrders = async (params = {}) => {
  const { data } = await apiClient.get('/admin/orders', { params });
  return data.data;
};

export const simulateOrderStatus = async (orderId, status, note) => {
  const { data } = await apiClient.patch(`/admin/orders/${orderId}/simulate-status`, { status, note });
  return data.data.order;
};

export const getAuditAndNotifications = async () => {
  const { data } = await apiClient.get('/admin/audit-notifications');
  return data.data;
};

export const broadcastNotification = async (payload) => {
  const { data } = await apiClient.post('/admin/notifications/broadcast', payload);
  return data.data;
};
