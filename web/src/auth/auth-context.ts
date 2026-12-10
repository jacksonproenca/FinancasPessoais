import { createContext, useContext } from 'react';
import type { User } from '../lib/types';

export type AuthContextValue = {
  /** Usuário logado, ou null se ninguém estiver logado */
  user: User | null;
  /** true enquanto confere se o token salvo ainda é válido (ao abrir o app) */
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  /** Recebe o token que o botão do Google entrega e troca pelo nosso token */
  loginWithGoogle: (credential: string) => Promise<void>;
  logout: () => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

/** Dá acesso ao usuário logado e às funções de login/logout em qualquer componente. */
export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuth precisa estar dentro de <AuthProvider>');
  }
  return value;
}
