import { Navigate, Outlet, useLocation } from 'react-router';
import { useAuth } from '../auth/auth-context';
import { Spinner } from './ui';

/** Só deixa passar quem está logado. Os outros vão para o login. */
export function ProtectedRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) return <Spinner />;
  if (!user) {
    // Guarda a página que a pessoa queria abrir, para voltar a ela depois do login
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/**
 * Login e cadastro: quem já está logado sai daqui.
 * Por isso as telas de login não precisam redirecionar: ao logar, este guard
 * percebe o usuário e leva para a página que a pessoa queria (ou o dashboard).
 */
export function GuestRoute() {
  const { user, loading } = useAuth();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  if (loading) return <Spinner />;
  if (user) return <Navigate to={from} replace />;
  return <Outlet />;
}
