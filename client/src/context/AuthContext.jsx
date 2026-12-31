import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import api, { AUTH_UNAUTHORIZED_EVENT, setAccessToken } from '../services/api.js';
import { AuthContext } from './auth-context.js';

/**
 * Owns the authenticated session:
 *  - bootstraps the user from the HTTP-only cookie on first load
 *  - keeps the in-memory bearer token in sync with login / logout
 *  - clears state whenever the API reports an expired or invalid session
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const response = await api.get('/auth/me');
      const nextUser = response.data?.data?.user ?? null;
      if (mountedRef.current) {
        setUser(nextUser);
      }
      return nextUser;
    } catch (error) {
      if (error?.status === 401 || error?.status === 403) {
        setAccessToken(null);
        if (mountedRef.current) {
          setUser(null);
        }
      }
      return null;
    }
  }, []);

  // Restore the session from the HTTP-only cookie on first mount.
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      try {
        const response = await api.get('/auth/me');
        if (!cancelled) {
          setUser(response.data?.data?.user ?? null);
        }
      } catch {
        if (!cancelled) {
          setAccessToken(null);
          setUser(null);
        }
      } finally {
        if (!cancelled) {
          setIsLoading(false);
        }
      }
    };

    bootstrap();

    return () => {
      cancelled = true;
    };
  }, []);

  // React to 401 responses from any authenticated request.
  useEffect(() => {
    const handleUnauthorized = () => {
      setAccessToken(null);
      setUser(null);
    };

    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
    return () => window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, handleUnauthorized);
  }, []);

  const login = useCallback(async (credentials) => {
    const response = await api.post('/auth/login', credentials);
    setAccessToken(response.data?.token ?? null);
    const nextUser = response.data?.data?.user ?? null;
    setUser(nextUser);
    return nextUser;
  }, []);

  const register = useCallback(async (payload) => {
    const response = await api.post('/auth/register', payload);
    setAccessToken(response.data?.token ?? null);
    const nextUser = response.data?.data?.user ?? null;
    setUser(nextUser);
    return nextUser;
  }, []);

  const logout = useCallback(async () => {
    try {
      await api.post('/auth/logout');
    } catch {
      // Clear local state even if the network request fails.
    } finally {
      setAccessToken(null);
      setUser(null);
    }
  }, []);

  const updateProfile = useCallback(async (updates) => {
    const response = await api.patch('/auth/me', updates);
    const nextUser = response.data?.data?.user ?? null;
    setUser(nextUser);
    return nextUser;
  }, []);

  const value = useMemo(() => ({
    user,
    isLoading,
    isAuthenticated: Boolean(user),
    isAdmin: user?.role === 'admin',
    isHost: user?.role === 'host' || user?.role === 'admin',
    login,
    register,
    logout,
    updateProfile,
    refreshUser,
  }), [user, isLoading, login, register, logout, updateProfile, refreshUser]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
