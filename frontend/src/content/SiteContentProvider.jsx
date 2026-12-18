import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import apiClient from '../services/apiClient';
import { API_ENDPOINTS } from '../services/apiEndpoints';

const SiteContentContext = createContext({ text: (_key, fallback) => fallback, refresh: () => {} });

export function SiteContentProvider({ children }) {
  const [content, setContent] = useState({});

  const refresh = useCallback(async () => {
    try {
      const response = await apiClient.get(API_ENDPOINTS.siteContent.root);
      setContent(response.data?.content || {});
    } catch {
      setContent({});
    }
  }, []);

  useEffect(() => {
    void refresh();
    const onUpdated = (event) => setContent(event.detail || {});
    window.addEventListener('site-content-updated', onUpdated);
    return () => window.removeEventListener('site-content-updated', onUpdated);
  }, [refresh]);

  const text = useCallback((key, fallback) => content[key] ?? fallback, [content]);
  const value = useMemo(() => ({ text, refresh }), [text, refresh]);
  return <SiteContentContext.Provider value={value}>{children}</SiteContentContext.Provider>;
}

export const useSiteContent = () => useContext(SiteContentContext);
