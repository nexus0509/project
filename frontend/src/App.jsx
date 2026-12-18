import React from 'react';
import { BrowserRouter as Router } from 'react-router-dom';
import useSessionRefresh from './hooks/useSessionRefresh';
import AppRoutes from './routes/AppRoutes';

export default function App() {
  useSessionRefresh();

  return (
    <Router>
      <AppRoutes />
    </Router>
  );
}