import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { api, getToken, post, setToken } from './api';
import { roleLabel } from './format';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  // Restore session from stored JWT on first load.
  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!getToken()) {
        setReady(true);
        return;
      }
      try {
        const profile = await api('/api/users/profile');
        if (!cancelled) setUser(profile);
      } catch {
        setToken(null);
      } finally {
        if (!cancelled) setReady(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  // 401 while a session exists => token expired/revoked. Sign out quietly.
  useEffect(() => {
    const onUnauthorized = () => {
      if (getToken()) {
        setToken(null);
        setUser(null);
      }
    };
    window.addEventListener('sangam:unauthorized', onUnauthorized);
    return () => window.removeEventListener('sangam:unauthorized', onUnauthorized);
  }, []);

  const login = useCallback(async (identifier, password) => {
    const data = await post('/api/auth/login', { identifier, password });
    setToken(data.token);
    const profile = await api('/api/users/profile');
    setUser(profile);
    return profile;
  }, []);

  const register = useCallback(async (payload) => {
    const data = await post('/api/auth/register', payload);
    setToken(data.token);
    try {
      const profile = await api('/api/users/profile');
      setUser(profile);
      return profile;
    } catch {
      return null; // token issued but profile fetch raced; session restored on reload
    }
  }, []);

  const logout = useCallback(async () => {
    const token = getToken();
    setToken(null);
    setUser(null);
    if (token) {
      try {
        await post('/api/auth/logout');
      } catch {
        /* best effort - local session cleared regardless */
      }
    }
  }, []);

  const refreshUser = useCallback(async () => {
    const profile = await api('/api/users/profile');
    setUser(profile);
    return profile;
  }, []);

  const value = useMemo(
    () => ({
      user,
      ready,
      isAuthed: !!user,
      login,
      register,
      logout,
      refreshUser,
      hasAnyRole: (...roles) => !!user && roles.includes(user.role),
      canModerate: !!user && ['MODERATOR', 'COMMUNITY_MANAGER', 'ADMIN'].includes(user.role),
      isAdmin: !!user && user.role === 'ADMIN',
      displayName: user?.name || '',
      displayRole: user ? roleLabel(user.role) : '',
    }),
    [user, ready, login, register, logout, refreshUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used inside <AuthProvider>');
  return ctx;
}
