import { useCallback, useEffect, useMemo, useState, type ReactNode } from 'react';
import { apiGet, apiPost, setUnauthorizedHandler, tokenStorage } from '../lib/api';
import type { AuthResponse, User } from '../lib/types';
import { AuthContext } from './auth-context';

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // Só precisa "carregar" se já existir um token salvo para conferir
  const [loading, setLoading] = useState(() => tokenStorage.get() !== null);

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUser(null);
  }, []);

  // Ao abrir o app: se existe um token salvo, pergunta à API de quem ele é
  useEffect(() => {
    if (!tokenStorage.get()) return;
    apiGet<User>('/auth/me')
      .then(setUser)
      .catch(logout)
      .finally(() => setLoading(false));
  }, [logout]);

  // Se qualquer chamada à API responder 401 (token expirou), desloga
  useEffect(() => {
    setUnauthorizedHandler(logout);
    return () => setUnauthorizedHandler(null);
  }, [logout]);

  const handleAuth = useCallback((response: AuthResponse) => {
    tokenStorage.set(response.token);
    setUser(response.user);
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      handleAuth(await apiPost<AuthResponse>('/auth/login', { email, password }));
    },
    [handleAuth],
  );

  const register = useCallback(
    async (name: string, email: string, password: string) => {
      handleAuth(await apiPost<AuthResponse>('/auth/register', { name, email, password }));
    },
    [handleAuth],
  );

  const loginWithGoogle = useCallback(
    async (credential: string) => {
      handleAuth(await apiPost<AuthResponse>('/auth/google', { credential }));
    },
    [handleAuth],
  );

  const value = useMemo(
    () => ({ user, loading, login, register, loginWithGoogle, logout }),
    [user, loading, login, register, loginWithGoogle, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
