import React, { createContext, useContext, useState, useCallback } from 'react';
import axios from 'axios';

const API = axios.create({ baseURL: process.env.REACT_APP_API_URL || 'http://localhost:8000' });

// Attach token to every request
API.interceptors.request.use(cfg => {
  const token = localStorage.getItem('edu_token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user,    setUser]    = useState(() => {
    const u = localStorage.getItem('edu_user');
    return u ? JSON.parse(u) : null;
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState(null);

  const login = useCallback(async (email, password, role) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await API.post('/api/auth/login', { email, password, role });
      localStorage.setItem('edu_token', data.access_token);
      const profile = { id: data.user_id, name: data.name, role: data.role, email };
      localStorage.setItem('edu_user', JSON.stringify(profile));
      setUser(profile);
      return profile;
    } catch (e) {
      const msg = e.response?.data?.detail || 'Login failed';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem('edu_token');
    localStorage.removeItem('edu_user');
    setUser(null);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, error, login, logout, API }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
export { API };
