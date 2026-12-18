import apiClient from './apiClient';
import { API_ENDPOINTS } from './apiEndpoints';

export const getCurrentUser = async () => {
  const response = await apiClient.get(API_ENDPOINTS.auth.me);
  return response.data;
};

export const submitInternshipApplication = async (formData) => {
  const response = await apiClient.post(API_ENDPOINTS.internships.apply, formData);
  return response.data;
};

export const getMyStudentProfileCard = async () => {
  const response = await apiClient.get(API_ENDPOINTS.internships.myProfileCard);
  return response.data;
};

export const getMyCertificates = async () => {
  const response = await apiClient.get(API_ENDPOINTS.internships.myCertificates);
  return response.data;
};

export const verifyCertificate = async (certificateNumber) => {
  const response = await apiClient.get(API_ENDPOINTS.internships.verifyCertificate(certificateNumber));
  return response.data;
};

export const getVerifiedCertificatePreview = async (certificateNumber) => {
  const response = await apiClient.get(API_ENDPOINTS.internships.verifiedCertificatePreview(certificateNumber), {
    responseType: 'blob',
  });
  return response.data;
};

export const downloadMyCertificate = async (certificateId) => {
  const response = await apiClient.get(API_ENDPOINTS.internships.certificateDownload(certificateId), {
    responseType: 'blob',
  });
  return response.data;
};

export const getInternshipOpportunities = async () => {
  const response = await apiClient.get(API_ENDPOINTS.catalog.root);
  return response.data;
};

export const getInternshipOpportunity = async (slug) => {
  const response = await apiClient.get(API_ENDPOINTS.catalog.opportunity(slug));
  return response.data;
};

export const getInternshipDomains = async () => {
  const response = await apiClient.get(API_ENDPOINTS.domains.root);
  return response.data;
};

export const getMyAssignmentSubmissions = async () => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.mySubmissions);
  return response.data;
};

export const submitAssignment = async (formData) => {
  const response = await apiClient.post(API_ENDPOINTS.assignments.submit, formData);
  return response.data;
};

export const getWeeklyAssignments = async () => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.weekly);
  return response.data;
};
