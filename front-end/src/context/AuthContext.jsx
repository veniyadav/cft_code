import React, { createContext, useContext, useState, useEffect } from 'react';
import api from '../api/api';
import { useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export function AuthProvider({ children }) {
  const navigate = useNavigate();
  const [token, setToken] = useState(() => localStorage.getItem('token') || null);
  const [user, setUser] = useState(() => {
    try {
      const raw = localStorage.getItem('user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });

  useEffect(() => {
    if (token) localStorage.setItem('token', token);
    else localStorage.removeItem('token');
  }, [token]);

  useEffect(() => {
    if (user) localStorage.setItem('user', JSON.stringify(user));
    else localStorage.removeItem('user');
  }, [user]);

  useEffect(() => {
    async function fetchProfile() {
      if (!token) return;
      try {
        const res = await api.getProfile(); 
        setUser(res.data);
      } catch (err) {
        console.error('Profile fetch failed:', err);
        logout(); 
      }
    }
    fetchProfile();
  }, [token]);

  async function login(credentials) {
    const res = await api.login(credentials);
    const { token: t } = res.data;
    setToken(t);
    try {
      const payload = JSON.parse(atob(t.split('.')[1]));
      setUser({ email: payload.email, role: payload.role, userId: payload.userId });
    } catch {
      setUser({ email: credentials.email, role: 'user' });
    }
  }

  function logout() {
    setToken(null);
    setUser(null);
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
