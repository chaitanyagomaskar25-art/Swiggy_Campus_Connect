import apiClient from './apiClient';

export const onboardRunner = async (formData) => {
  const { data } = await apiClient.post('/runners/onboard', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data.profile;
};

export const getRunnerProfile = async () => {
  const { data } = await apiClient.get('/runners/profile');
  return data.data.profile;
};

export const toggleAvailability = async (isOnline) => {
  const { data } = await apiClient.patch('/runners/availability', { isOnline });
  return data.data.profile;
};

export const getAvailableTasks = async () => {
  const { data } = await apiClient.get('/runners/tasks/available');
  return data.data.tasks;
};

export const getMyTasks = async () => {
  const { data } = await apiClient.get('/runners/tasks/my');
  return data.data.tasks;
};

export const acceptTask = async (assignmentId) => {
  const { data } = await apiClient.post(`/runners/tasks/${assignmentId}/accept`);
  return data.data.assignment;
};

export const rejectTask = async (assignmentId) => {
  const { data } = await apiClient.post(`/runners/tasks/${assignmentId}/reject`);
  return data.data.assignment;
};

export const verifyGateOtp = async (assignmentId, otp, foodSafetyChecked) => {
  const { data } = await apiClient.post(`/runners/tasks/${assignmentId}/verify-gate-otp`, {
    otp,
    foodSafetyChecked,
  });
  return data.data;
};

export const markOutForHostel = async (assignmentId) => {
  const { data } = await apiClient.post(`/runners/tasks/${assignmentId}/out-for-hostel`);
  return data.data.assignment;
};

export const verifyStudentOtp = async (assignmentId, otp) => {
  const { data } = await apiClient.post(`/runners/tasks/${assignmentId}/verify-student-otp`, {
    otp,
  });
  return data.data;
};

export const getEarnings = async (params = {}) => {
  const { data } = await apiClient.get('/runners/earnings', { params });
  return data.data;
};
