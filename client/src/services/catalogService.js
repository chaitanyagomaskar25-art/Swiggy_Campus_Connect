import apiClient from './apiClient';

export const getRestaurants = async (params = {}) => {
  const { data } = await apiClient.get('/restaurants', { params });
  return data.data;
};

export const getRestaurantDetail = async (id, params = {}) => {
  const { data } = await apiClient.get(`/restaurants/${id}`, { params });
  return data.data;
};

export const getFoodDetail = async (id) => {
  const { data } = await apiClient.get(`/foods/${id}`);
  return data.data.food;
};
