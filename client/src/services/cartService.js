import apiClient from './apiClient';

export const fetchCart = async () => {
  const { data } = await apiClient.get('/cart');
  return data.data;
};

export const addToCart = async ({ foodItemId, qty = 1, replaceCart = false }) => {
  const { data } = await apiClient.post('/cart/items', { foodItemId, qty, replaceCart });
  return data.data;
};

export const updateCartQty = async (foodItemId, qty) => {
  const { data } = await apiClient.patch(`/cart/items/${foodItemId}`, { qty });
  return data.data;
};

export const removeCartItem = async (foodItemId) => {
  const { data } = await apiClient.delete(`/cart/items/${foodItemId}`);
  return data.data;
};

export const clearCart = async () => {
  const { data } = await apiClient.delete('/cart');
  return data.data;
};
