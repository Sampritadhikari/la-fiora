import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem('lf_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [token, setToken] = useState(() => localStorage.getItem('lf_token'));
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('lf_token')));

  const saveSession = useCallback((nextToken, nextUser) => {
    localStorage.setItem('lf_token', nextToken);
    localStorage.setItem('lf_user', JSON.stringify(nextUser));
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('lf_token');
    localStorage.removeItem('lf_user');
    setToken(null);
    setUser(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    const activeToken = localStorage.getItem('lf_token');
    if (!activeToken) {
      setLoading(false);
      return null;
    }
    try {
      const { data } = await api.get('/auth/profile');
      localStorage.setItem('lf_user', JSON.stringify(data.user));
      setUser(data.user);
      return data;
    } catch (err) {
      if (err?.response?.status === 401 || err?.response?.status === 403) {
        logout();
      }
      return null;
    } finally {
      setLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    refreshProfile();
  }, [refreshProfile]);

  useEffect(() => {
    const handleUnauthorized = () => logout();
    window.addEventListener('lf:unauthorized', handleUnauthorized);
    return () => window.removeEventListener('lf:unauthorized', handleUnauthorized);
  }, [logout]);

  const register = async (payload) => {
    const { data } = await api.post('/auth/register', payload);
    saveSession(data.token, data.user);
    return data;
  };

  const login = async (payload) => {
    const { data } = await api.post('/auth/login', payload);
    saveSession(data.token, data.user);
    return data;
  };

  const adminLogin = async (payload) => {
    const { data } = await api.post('/auth/admin-login', payload);
    saveSession(data.token, data.user);
    return data;
  };

  const updateUserState = (updatedUser) => {
    localStorage.setItem('lf_user', JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        loading,
        isAuthenticated: Boolean(user && token),
        isAdmin: user?.role === 'admin',
        register,
        login,
        adminLogin,
        logout,
        refreshProfile,
        updateUserState,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside AuthProvider');
  return ctx;
}
