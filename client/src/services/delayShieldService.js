import apiClient from './apiClient';

export const getOrderDelayShield = async (orderId) => {
  const { data } = await apiClient.get(`/delay-shield/orders/${orderId}`);
  return data.data;
};

export const submitComplaint = async (orderId, formData) => {
  const { data } = await apiClient.post(`/delay-shield/orders/${orderId}/complaints`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const triggerSlaCheck = async () => {
  const { data } = await apiClient.post('/delay-shield/check-sla');
  return data.data;
};

export const getAdminTickets = async () => {
  const { data } = await apiClient.get('/delay-shield/admin/tickets');
  return data.data.tickets;
};

export const reviewTicket = async (ticketId, decision, note = '') => {
  const { data } = await apiClient.patch(`/delay-shield/tickets/${ticketId}/review`, {
    decision,
    note,
  });
  return data.data;
};
