import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api, getStoredToken, setStoredToken } from '../api/client';
import { getThemeMeta } from '../constants/themes';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [trackers, setTrackers] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadSession = useCallback(async () => {
    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setTrackers([]);
      setLoading(false);
      return;
    }

    try {
      const data = await api.me();
      setUser(data.user);
      setTrackers(data.trackers || []);
    } catch {
      setStoredToken(null);
      setUser(null);
      setTrackers([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  // Apply theme attribute & dark class dynamically to <html>
  useEffect(() => {
    const themeId = user?.theme || 'cozy-cottagecore';
    document.documentElement.setAttribute('data-theme', themeId);
    const meta = getThemeMeta(themeId);
    document.documentElement.classList.toggle('dark', Boolean(meta.dark));
  }, [user?.theme]);

  const login = useCallback(async (identifier, password) => {
    const data = await api.login({ identifier, password });
    setStoredToken(data.token);
    setUser(data.user);
    setTrackers(data.trackers || []);
    return data;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await api.register(payload);
    setStoredToken(data.token);
    setUser(data.user);
    setTrackers(data.trackers || []);
    return data;
  }, []);

  const logout = useCallback(() => {
    setStoredToken(null);
    setUser(null);
    setTrackers([]);
  }, []);

  const refreshTrackers = useCallback(async () => {
    const data = await api.getTrackers();
    setTrackers(data.trackers || []);
    return data.trackers || [];
  }, []);

  const value = {
    user,
    setUser,
    trackers,
    setTrackers,
    loading,
    login,
    register,
    logout,
    refreshSession: loadSession,
    refreshTrackers,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
