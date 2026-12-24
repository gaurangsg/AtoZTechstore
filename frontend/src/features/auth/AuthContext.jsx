import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { apiRequest, clearAuthSession, persistAuthSession } from '@/lib/api';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState('');

  const refreshUser = useCallback(async () => {
    if (!window.localStorage.getItem('atoz.auth.accessToken')) {
      setUser(null);
      setError('');
      setStatus('guest');
      return null;
    }

    setStatus('loading');
    setError('');
    try {
      const result = await apiRequest('/api/auth/me');
      setUser(result.data);
      setStatus('authenticated');
      return result.data;
    } catch (requestError) {
      if (requestError.status === 401) {
        clearAuthSession();
        setUser(null);
        setStatus('guest');
        return null;
      }

      setError(requestError.message || 'Your sign-in could not be verified.');
      setStatus('error');
      throw requestError;
    }
  }, []);

  useEffect(() => {
    refreshUser().catch(() => {});
  }, [refreshUser]);

  const authenticate = useCallback(async session => {
    persistAuthSession(session);
    const authenticatedUser = await refreshUser();
    if (!authenticatedUser) {
      throw new Error('Your sign-in could not be verified. Please try again.');
    }
    return authenticatedUser;
  }, [refreshUser]);

  const signOut = useCallback(() => {
    clearAuthSession();
    setUser(null);
    setError('');
    setStatus('guest');
  }, []);

  const value = useMemo(() => ({
    user,
    status,
    error,
    authenticate,
    refreshUser,
    signOut
  }), [user, status, error, authenticate, refreshUser, signOut]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useCustomerAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useCustomerAuth must be used inside AuthProvider');
  return context;
}

export function useRequireSignIn() {
  const { user } = useCustomerAuth();
  const navigate = useNavigate();
  const location = useLocation();

  return useCallback(() => {
    if (user) return true;
    navigate('/login', {
      state: { returnTo: `${location.pathname}${location.search}${location.hash}` }
    });
    return false;
  }, [user, navigate, location.pathname, location.search, location.hash]);
}

export function safeReturnPath(value) {
  return typeof value === 'string' && value.startsWith('/') && !value.startsWith('//')
    ? value
    : '/account';
}
