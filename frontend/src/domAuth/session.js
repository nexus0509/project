const STORAGE_KEYS = {
  token: 'token',
  tokenExpiration: 'tokenExpiration',
  user: 'user',
};

export const readAuthToken = () => sessionStorage.getItem(STORAGE_KEYS.token);

export const writeAuthToken = () => {
  sessionStorage.setItem(STORAGE_KEYS.token, 'cookie-session');
};

export const clearAuthSession = () => {
  sessionStorage.removeItem(STORAGE_KEYS.token);
  sessionStorage.removeItem(STORAGE_KEYS.tokenExpiration);
  sessionStorage.removeItem(STORAGE_KEYS.user);
  window.dispatchEvent(new Event('auth-change'));
};

export const getTokenExpiration = () => sessionStorage.getItem(STORAGE_KEYS.tokenExpiration);

export const setTokenExpiration = (expirationTime) => {
  sessionStorage.setItem(STORAGE_KEYS.tokenExpiration, String(expirationTime));
};

export const isTokenValid = () => {
  const token = readAuthToken();
  const expirationTime = getTokenExpiration();

  if (token !== 'cookie-session' || !expirationTime) {
    return false;
  }

  return Date.now() < Number(expirationTime);
};

export const saveUser = (user) => {
  sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
};

export const readUser = () => {
  const storedUser = sessionStorage.getItem(STORAGE_KEYS.user);
  return storedUser ? JSON.parse(storedUser) : null;
};

export const saveUserToLocal = (user) => {
  sessionStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
};

export const readUserFromLocal = () => {
  try {
    const storedUser = sessionStorage.getItem(STORAGE_KEYS.user);
    return storedUser ? JSON.parse(storedUser) : null;
  } catch {
    return null;
  }
};

export const clearAllUserData = () => {
  clearAuthSession();
  window.dispatchEvent(new Event('auth-change'));
};
