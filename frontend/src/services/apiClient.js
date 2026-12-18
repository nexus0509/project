import axios from 'axios';
const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 10000,
});

export const resolveApiAssetUrl = (assetPath) => {
  if (typeof assetPath !== 'string' || !assetPath) return '';
  if (/^https?:\/\//i.test(assetPath)) return assetPath;
  const configuredBaseUrl = apiClient.defaults.baseURL || '/api';
  if (/^https?:\/\//i.test(configuredBaseUrl)) {
    return new URL(assetPath, configuredBaseUrl).toString();
  }
  return assetPath;
};

apiClient.interceptors.request.use((config) => {
  try {
    const activeUser = JSON.parse(sessionStorage.getItem('user') || 'null');
    if (activeUser?.role === 'admin' || activeUser?.role === 'student') {
      config.headers['X-Session-Role'] = activeUser.role;
    }
  } catch {
    // Ignore invalid tab-local user state; authentication endpoints will reject the request.
  }

  return config;
});

export default apiClient;
