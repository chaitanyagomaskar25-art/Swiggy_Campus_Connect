import apiClient from './apiClient';

export const listPools = async (params = {}) => {
  const { data } = await apiClient.get('/pools', { params });
  return data.data.pools;
};

export const createPool = async (payload) => {
  const { data } = await apiClient.post('/pools', payload);
  return data.data;
};

export const getPool = async (poolCode) => {
  const { data } = await apiClient.get(`/pools/${poolCode}`);
  return data.data;
};

export const joinPool = async (poolCode) => {
  const { data } = await apiClient.post(`/pools/${poolCode}/join`);
  return data.data;
};

export const updateSubCart = async (poolCode, items) => {
  const { data } = await apiClient.post(`/pools/${poolCode}/items`, { items });
  return data.data;
};

export const payShare = async (poolCode) => {
  const { data } = await apiClient.post(`/pools/${poolCode}/pay`);
  return data.data;
};

export const extendPoolOnce = async (poolCode) => {
  const { data } = await apiClient.post(`/pools/${poolCode}/extend`);
  return data.data;
};

export const removeUnpaid = async (poolCode) => {
  const { data } = await apiClient.post(`/pools/${poolCode}/finalize-unpaid`);
  return data.data;
};

export const convertToSolo = async (poolCode) => {
  const { data } = await apiClient.post(`/pools/${poolCode}/convert-solo`);
  return data.data;
};

export const checkoutPool = async (poolCode) => {
  const { data } = await apiClient.post(`/pools/${poolCode}/checkout`);
  return data.data;
};
