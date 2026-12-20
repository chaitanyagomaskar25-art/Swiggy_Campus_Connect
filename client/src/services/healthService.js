import apiClient from './apiClient';

export const checkHealth = async () => {
  const { data } = await apiClient.get('/health');
  return data.data;
};
