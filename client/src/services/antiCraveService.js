import apiClient from './apiClient';

export const getAntiCraveDishes = async (params = {}) => {
  const { data } = await apiClient.get('/anti-crave/dishes', { params });
  return data.data;
};

export const getPresets = async () => {
  const { data } = await apiClient.get('/anti-crave/presets');
  return data.data;
};

export const saveCustomPreset = async (payload) => {
  const { data } = await apiClient.post('/anti-crave/presets', payload);
  return data.data.preset;
};

export const updateCustomPreset = async (presetId, payload) => {
  const { data } = await apiClient.patch(`/anti-crave/presets/${presetId}`, payload);
  return data.data.preset;
};

export const deleteCustomPreset = async (presetId) => {
  const { data } = await apiClient.delete(`/anti-crave/presets/${presetId}`);
  return data.data;
};
