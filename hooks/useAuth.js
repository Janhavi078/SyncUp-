import { useEffect } from 'react';
import { useRouter } from 'next/router';
import useStore from '../store/useStore';
import { authAPI } from '../lib/api';

export function useAuth({ requireAuth = false } = {}) {
  const { user, token, setAuth, logout, initAuth } = useStore();
  const router = useRouter();

  // Hydrate from localStorage on mount
  useEffect(() => {
    initAuth();
  }, []);

  // Guard: redirect to login if auth required
  useEffect(() => {
    if (requireAuth && !token) {
      router.replace('/login');
    }
  }, [requireAuth, token]);

  const login = async (email, password) => {
    const res = await authAPI.login({ email, password });
    setAuth(res.data.user, res.data.token);
    return res.data;
  };

  const register = async (name, email, password, role = 'applicant') => {
    const res = await authAPI.register({ name, email, password, role });
    setAuth(res.data.user, res.data.token);
    return res.data;
  };

  const signOut = () => {
    logout();
    router.push('/login');
  };

  return { user, token, isLoggedIn: !!token, login, register, signOut };
}
