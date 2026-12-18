import apiClient from './apiClient';
import { API_ENDPOINTS } from './apiEndpoints';

export const getStudentChatMessages = async () => {
  const response = await apiClient.get(API_ENDPOINTS.chat.messages);
  return response.data;
};

export const sendStudentChatMessage = async (message) => {
  const response = await apiClient.post(API_ENDPOINTS.chat.messages, { message });
  return response.data;
};
