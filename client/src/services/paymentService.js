import apiClient from './apiClient';

export const getPaymentConfig = async () => {
  const { data } = await apiClient.get('/payments/config');
  return data.data;
};

export const getWalletLedger = async () => {
  const { data } = await apiClient.get('/payments/ledger');
  return data.data;
};

export const createRazorpayOrder = async ({ amount, purpose = 'WALLET_TOPUP', orderId = null }) => {
  const { data } = await apiClient.post('/payments/razorpay/create-order', {
    amount,
    purpose,
    orderId,
  });
  return data.data;
};

export const verifyRazorpayPayment = async (payload) => {
  const { data } = await apiClient.post('/payments/razorpay/verify', payload);
  return data.data;
};
