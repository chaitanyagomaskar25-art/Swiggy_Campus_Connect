import apiClient from './apiClient';

export const createRoom = async () => {
  const { data } = await apiClient.post('/crave-match/rooms');
  return data.data;
};

export const getRoom = async (roomCode) => {
  const { data } = await apiClient.get(`/crave-match/rooms/${roomCode}`);
  return data.data;
};

export const joinRoom = async (roomCode) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/join`);
  return data.data;
};

export const leaveRoom = async (roomCode) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/leave`);
  return data.data;
};

export const toggleReady = async (roomCode, isReady) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/ready`, { isReady });
  return data.data;
};

export const startSwiping = async (roomCode) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/start`);
  return data.data;
};

export const submitSwipe = async (roomCode, foodItemId, direction) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/swipe`, {
    foodItemId,
    direction,
  });
  return data.data;
};

export const finalizeTieBreaker = async (roomCode) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/finalize`);
  return data.data;
};

export const confirmItems = async (roomCode, selectedItems) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/confirm-items`, {
    selectedItems,
  });
  return data.data;
};

export const checkoutRoom = async (roomCode) => {
  const { data } = await apiClient.post(`/crave-match/rooms/${roomCode}/checkout`);
  return data.data;
};
