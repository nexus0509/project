import { useEffect } from 'react';
import {
  clearAllUserData,
  readUserFromLocal,
  setTokenExpiration,
} from '../domAuth/session';
import { refreshSession } from '../services/authService';

const TOKEN_REFRESH_INTERVAL = 10 * 60 * 1000;

export default function useSessionRefresh() {
  useEffect(() => {
    const interval = setInterval(async () => {
      const activeUser = readUserFromLocal();

      if (!activeUser) {
        return;
      }

      try {
        await refreshSession();
        setTokenExpiration(Date.now() + 15 * 60 * 1000);
      } catch (err) {
        if (err.response?.status === 401 || err.response?.status === 403) {
          clearAllUserData();
        }
      }
    }, TOKEN_REFRESH_INTERVAL);

    return () => {
      clearInterval(interval);
    };
  }, []);
}