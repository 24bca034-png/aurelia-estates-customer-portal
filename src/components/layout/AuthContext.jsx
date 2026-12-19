'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { api } from '@/services/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const pathname = usePathname();
  const [user, setUser] = useState(null);
  const [isReady, setIsReady] = useState(pathname === '/login');
  const router = useRouter();

  useEffect(() => {
    if (pathname === '/login') {
      return;
    }
    let active = true;
    api
      .getSession()
      .then((res) => {
        if (active) setUser(res.user);
      })
      .catch(() => {
        if (active) setUser(null);
      })
      .finally(() => {
        if (active) setIsReady(true);
      });
    return () => {
      active = false;
    };
  }, [pathname]);

  useEffect(() => {
    if (!isReady) return;
    const isPublicRoute = pathname === '/login' || pathname === '/';
    if (!user && !isPublicRoute) {
      router.replace('/login');
    }
  }, [isReady, user, pathname, router]);

  const login = async ({ email, password, rememberMe }) => {
    const response = await api.login({ email, password, rememberMe });
    setUser(response.user);
    return response.user;
  };

  const updateUserProfile = async (updates) => {
    const updated = await api.updateProfile(updates);
    setUser(updated);
    return updated;
  };

  const logout = async () => {
    try {
      await api.logout();
    } catch {
      // Ignore network errors on logout
    } finally {
      setUser(null);
      router.push('/login');
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: Boolean(user),
        isReady,
        login,
        logout,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return ctx;
}
