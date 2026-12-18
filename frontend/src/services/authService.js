import apiClient from './apiClient';
import { API_ENDPOINTS } from './apiEndpoints';

export const registerUser = async (formData) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.register, formData);
  return response.data;
};

export const requestRegistrationEmailOtp = async (email) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.registrationEmailOtp, { email });
  return response.data;
};

export const verifyRegistrationEmail = async (email, otp) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.verifyRegistrationEmail, { email, otp });
  return response.data;
};

export const registerAdminUser = async (formData) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.registerAdmin, formData);
  return response.data;
};

export const loginUser = async (formData) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.login, formData);
  return response.data;
};

export const loginAdminUser = async (formData) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.adminLogin, formData);
  return response.data;
};

export const requestPasswordReset = async (email) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.forgotPassword, { email });
  return response.data;
};

export const verifyPasswordResetCode = async (email, otp) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.verifyResetOtp, { email, otp });
  return response.data;
};

export const resetPassword = async ({ email, resetToken, newPassword }) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.resetPassword, { email, resetToken, newPassword });
  return response.data;
};

export const refreshSession = async () => {
  const response = await apiClient.post(API_ENDPOINTS.auth.refresh);

  return response.data;
};

export const logoutUser = async (role) => {
  const response = await apiClient.post(API_ENDPOINTS.auth.logout, {}, {
    headers: role === 'admin' || role === 'student' ? { 'X-Session-Role': role } : undefined,
  });
  return response.data;
};
