import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { api, getStoredToken, setStoredToken } from '../services/api.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [dbReady, setDbReady] = useState(true);

  const loadSession = useCallback(async () => {
    try {
      const health = await api.get('/health');
      setDbReady(Boolean(health?.integrations?.mongodbConnected && health?.integrations?.jwtConfigured));
    } catch {
      setDbReady(false);
    }

    const token = getStoredToken();
    if (!token) {
      setUser(null);
      setLoading(false);
      return null;
    }

    try {
      const data = await api.get('/auth/me');
      setUser(data?.user || null);
      return data?.user || null;
    } catch {
      setStoredToken(null);
      setUser(null);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSession();
  }, [loadSession]);

  const signIn = async (email, password) => {
    const data = await api.post('/auth/login', { email, password });
    setStoredToken(data.token);
    setUser(data.user);
    return data;
  };

  const signUp = async ({ email, password, username, fullName }) => {
    const data = await api.post('/auth/register', { email, password, username, fullName });
    if (data.token) {
      setStoredToken(data.token);
      setUser(data.user);
    }
    return data;
  };

  const signOut = async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // clear local session regardless
    }
    setStoredToken(null);
    setUser(null);
  };

  const resetPassword = async (email) => {
    return api.post('/auth/forgot-password', { email });
  };

  const refreshProfile = useCallback(async () => {
    const token = getStoredToken();
    if (!token) return null;
    try {
      const data = await api.get('/auth/me');
      setUser(data?.user || null);
      return data?.user || null;
    } catch {
      return null;
    }
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        profile: user,
        loading,
        isAdmin: user?.role === 'admin',
        isDatabaseReady: dbReady,
        signIn,
        signUp,
        signOut,
        resetPassword,
        refreshProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
