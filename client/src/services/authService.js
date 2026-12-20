import apiClient from './apiClient';

export const getCampuses = async () => {
  const { data } = await apiClient.get('/campuses');
  return data.data;
};

export const getCities = async () => {
  const { data } = await apiClient.get('/campuses/cities');
  return data.data.cities;
};

export const getCollegesByCity = async (city = '') => {
  const { data } = await apiClient.get('/campuses/colleges', {
    params: city ? { city } : {},
  });
  return data.data.colleges;
};

export const getHostelsByCollege = async (collegeId = '') => {
  const { data } = await apiClient.get('/campuses/hostels', {
    params: collegeId ? { collegeId } : {},
  });
  return data.data.hostels;
};

export const register = async (payload) => {
  const { data } = await apiClient.post('/auth/register', payload);
  return data.data;
};

export const login = async (payload) => {
  const { data } = await apiClient.post('/auth/login', payload);
  return data.data;
};

export const refreshSession = async () => {
  const { data } = await apiClient.post('/auth/refresh');
  return data.data;
};

export const logout = async () => {
  const { data } = await apiClient.post('/auth/logout');
  return data.data;
};

export const getMe = async () => {
  const { data } = await apiClient.get('/auth/me');
  return data.data;
};

export const updateProfile = async (payload) => {
  const { data } = await apiClient.patch('/auth/me', payload);
  return data.data;
};

export const uploadVerificationDocument = async (file) => {
  const formData = new FormData();
  formData.append('document', file);
  const { data } = await apiClient.post('/auth/verification-document', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data.data;
};

export const checkRestrictedStudent = async () => {
  const { data } = await apiClient.get('/auth/student-restricted-check');
  return data.data;
};

export const checkRestrictedRunner = async () => {
  const { data } = await apiClient.get('/auth/runner-restricted-check');
  return data.data;
};
