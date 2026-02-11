'use client';

import React, { createContext, useContext, useEffect, useState } from 'react';
import { getToken } from '@/lib/api';

export type User = { id: string; email: string; name: string | null };

const AuthContext = createContext<{
  user: User | null;
  token: string | null;
  setAuth: (user: User, token: string) => void;
  logout: () => void;
  loading: boolean;
} | null>(null);

const USER_KEY = 'boxfull_user';

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = getToken();
    if (t) {
      try {
        const payload = JSON.parse(atob(t.split('.')[1]));
        if (payload.exp * 1000 > Date.now()) {
          setToken(t);
          const stored = typeof window !== 'undefined' ? localStorage.getItem(USER_KEY) : null;
          if (stored) {
            setUser(JSON.parse(stored));
          } else {
            setUser({ id: payload.sub, email: '', name: null });
          }
        } else {
          localStorage.removeItem('token');
          localStorage.removeItem(USER_KEY);
        }
      } catch {
        localStorage.removeItem('token');
        localStorage.removeItem(USER_KEY);
      }
    }
    setLoading(false);
  }, []);

  const setAuth = (u: User, t: string) => {
    localStorage.setItem('token', t);
    localStorage.setItem(USER_KEY, JSON.stringify(u));
    setToken(t);
    setUser(u);
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem(USER_KEY);
    setToken(null);
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, token, setAuth, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
