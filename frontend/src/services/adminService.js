import apiClient from './apiClient';
import { API_ENDPOINTS } from './apiEndpoints';

export const registerAdminUser = async (formData) => {
  const response = await apiClient.post(API_ENDPOINTS.admin.register, formData);
  return response.data;
};

export const getAdminProfile = async () => {
  const response = await apiClient.get(API_ENDPOINTS.admin.profile);
  return response.data;
};

export const getAdminAccounts = async () => {
  const response = await apiClient.get(API_ENDPOINTS.admin.accounts);
  return response.data;
};

export const updateAdminProfile = async (profileData) => {
  const response = await apiClient.put(API_ENDPOINTS.admin.profile, profileData);
  return response.data;
};

export const getAdminOverview = async (search = '') => {
  const response = await apiClient.get(API_ENDPOINTS.admin.overview, { params: search ? { q: search } : {} });
  return response.data;
};

export const getAdminUserDetails = async (userId) => {
  const response = await apiClient.get(API_ENDPOINTS.admin.userDetails(userId));
  return response.data;
};

export const getAdminChats = async () => {
  const response = await apiClient.get(API_ENDPOINTS.admin.chats);
  return response.data;
};

export const getAdminChatMessages = async (studentId) => {
  const response = await apiClient.get(API_ENDPOINTS.admin.chatMessages(studentId));
  return response.data;
};

export const sendAdminChatMessage = async (studentId, message) => {
  const response = await apiClient.post(API_ENDPOINTS.admin.chatMessages(studentId), { message });
  return response.data;
};

export const getAdminApplications = async (page = 1, limit = 25, search = '') => {
  const response = await apiClient.get(API_ENDPOINTS.admin.applications, {
    params: { page, limit, ...(search ? { q: search } : {}) },
  });
  return response.data;
};

export const getAdminCertificates = async (page = 1, limit = 25) => {
  const response = await apiClient.get(API_ENDPOINTS.admin.certificates, { params: { page, limit } });
  return response.data;
};

export const getAdminApplicationResumeUrl = (applicationId) => {
  const baseUrl = (apiClient.defaults.baseURL || '/api').replace(/\/$/, '');
  return `${baseUrl}${API_ENDPOINTS.admin.applicationResume(applicationId)}`;
};

export const deleteAdminApplication = async (applicationId) => {
  const response = await apiClient.delete(API_ENDPOINTS.admin.application(applicationId));
  return response.data;
};

export const issueAdminCertificate = async (applicationId) => {
  const response = await apiClient.post(API_ENDPOINTS.admin.applicationCertificate(applicationId));
  return response.data;
};

export const getAdminCertificatePreview = async (applicationId) => {
  const response = await apiClient.get(API_ENDPOINTS.admin.applicationCertificatePreview(applicationId), {
    responseType: 'blob',
  });
  return response.data;
};

export const updateAdminPassword = async (passwordData) => {
  const response = await apiClient.put(API_ENDPOINTS.admin.profilePassword, passwordData);
  return response.data;
};

export const deleteAdminUser = async (userId) => {
  const response = await apiClient.delete(API_ENDPOINTS.admin.user(userId));
  return response.data;
};

export const deleteAdminCertificate = async (applicationId) => {
  const response = await apiClient.delete(API_ENDPOINTS.admin.applicationCertificate(applicationId));
  return response.data;
};

const createInternshipFormData = (opportunityData) => {
  const formData = new FormData();
  Object.entries(opportunityData).forEach(([key, value]) => {
    if (key === 'logoFile') {
      if (value instanceof File) formData.append('logo', value);
      return;
    }
    if (key === 'logoUrl') return;
    if (key === 'tags') {
      formData.append(key, JSON.stringify(Array.isArray(value) ? value : []));
      return;
    }
    formData.append(key, String(value ?? ''));
  });
  return formData;
};

export const createAdminInternshipOpportunity = async (opportunityData) => {
  const response = await apiClient.post(API_ENDPOINTS.catalog.root, createInternshipFormData(opportunityData));
  return response.data;
};

export const getAdminInternshipOpportunities = async () => {
  const response = await apiClient.get(API_ENDPOINTS.catalog.admin);
  return response.data;
};

export const updateAdminInternshipOpportunity = async (opportunityId, opportunityData) => {
  const response = await apiClient.put(API_ENDPOINTS.catalog.opportunity(opportunityId), createInternshipFormData(opportunityData));
  return response.data;
};

export const deleteAdminInternshipOpportunity = async (opportunityId) => {
  const response = await apiClient.delete(API_ENDPOINTS.catalog.opportunity(opportunityId));
  return response.data;
};

export const getAdminInternshipDomains = async () => {
  const response = await apiClient.get(API_ENDPOINTS.domains.admin);
  return response.data;
};

export const createAdminInternshipDomain = async (domainData) => {
  const response = await apiClient.post(API_ENDPOINTS.domains.root, domainData);
  return response.data;
};

export const updateAdminInternshipDomain = async (domainId, domainData) => {
  const response = await apiClient.put(API_ENDPOINTS.domains.domain(domainId), domainData);
  return response.data;
};

export const deleteAdminInternshipDomain = async (domainId) => {
  const response = await apiClient.delete(API_ENDPOINTS.domains.domain(domainId));
  return response.data;
};

export const getAdminSiteContent = async () => {
  const response = await apiClient.get(API_ENDPOINTS.siteContent.admin);
  return response.data;
};

export const updateAdminSiteContent = async (content) => {
  const response = await apiClient.put(API_ENDPOINTS.siteContent.admin, { content });
  return response.data;
};

export const getAdminWeeklyAssignments = async () => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.adminWeekly);
  return response.data;
};

export const getAdminAssignmentSubmissions = async () => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.adminSubmissions);
  return response.data;
};

export const getAdminStudentAssignmentSubmissions = async (studentId) => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.adminStudentSubmissions(studentId));
  return response.data;
};

export const approveAdminAssignmentSubmission = async (submissionId) => {
  const response = await apiClient.patch(API_ENDPOINTS.assignments.adminSubmissionApproval(submissionId));
  return response.data;
};

export const getAdminAssignmentSubmissionPdf = async (submissionId) => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.adminSubmissionFile(submissionId), {
    responseType: 'blob',
  });
  return response.data;
};

export const getAssignmentFields = async () => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.adminFields);
  return response.data;
};

export const previewAssignmentSlot = async (slot) => {
  const response = await apiClient.get(API_ENDPOINTS.assignments.adminPreview, { params: slot });
  return response.data;
};

export const createAdminWeeklyAssignment = async (assignmentData) => {
  const response = await apiClient.post(API_ENDPOINTS.assignments.adminWeekly, assignmentData);
  return response.data;
};

export const deleteAdminWeeklyAssignmentGroup = async (weekNumber, field) => {
  const response = await apiClient.delete(API_ENDPOINTS.assignments.adminWeeklyGroup, { params: { weekNumber, field } });
  return response.data;
};

export const getAdminEducationCourses = async () => (await apiClient.get(API_ENDPOINTS.educationCourses.admin)).data;
export const saveAdminEducationCourses = async (courses) => (await apiClient.put(API_ENDPOINTS.educationCourses.admin, { courses })).data;
export const deleteAdminEducationCourse = async (id) => (await apiClient.delete(API_ENDPOINTS.educationCourses.course(id))).data;

