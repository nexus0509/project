import React, { useEffect, useState } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import {
  clearAuthSession,
  saveUserToLocal,
  setTokenExpiration,
  writeAuthToken,
} from '../domAuth/session';
import { getCurrentUser } from '../services/internshipService';

const ProtectedRoute = ({ children, requiredRole }) => {
  const [authState, setAuthState] = useState({ status: 'checking', user: null });

  useEffect(() => {
    let cancelled = false;

    getCurrentUser()
      .then((response) => {
        if (cancelled) return;
        const authenticatedUser = response?.user;
        if (!authenticatedUser || !['admin', 'student'].includes(authenticatedUser.role)) {
          clearAuthSession();
          setAuthState({ status: 'anonymous', user: null });
          return;
        }

        saveUserToLocal(authenticatedUser);
        writeAuthToken();
        setTokenExpiration(Date.now() + 15 * 60 * 1000);
        window.dispatchEvent(new Event('auth-change'));
        setAuthState({ status: 'authenticated', user: authenticatedUser });
      })
      .catch(() => {
        if (cancelled) return;
        clearAuthSession();
        setAuthState({ status: 'anonymous', user: null });
      });

    return () => {
      cancelled = true;
    };
  }, []);

  if (authState.status === 'checking') {
    return (
      <div className="flex min-h-[50vh] items-center justify-center px-4 text-sm text-slate-300" role="status">
        Verifying your session...
      </div>
    );
  }

  if (authState.status === 'anonymous') {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && authState.user?.role !== requiredRole) {
    const destination = authState.user?.role === 'admin' ? '/admin-dashboard' : '/student-dashboard';
    return <Navigate to={destination} replace />;
  }

  return children ?? <Outlet />;
};

export default ProtectedRoute;