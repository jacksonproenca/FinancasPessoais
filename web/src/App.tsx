import { lazy } from 'react';
import { Link, Route, Routes } from 'react-router';
import { Layout } from './components/Layout';
import { GuestRoute, ProtectedRoute } from './components/RouteGuards';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';

// "Lazy loading": o código destas telas só é baixado quando a pessoa abre cada uma.
// Assim a tela de login abre rápido, sem baixar a biblioteca de gráficos.
const DashboardPage = lazy(() =>
  import('./pages/DashboardPage').then((m) => ({ default: m.DashboardPage })),
);
const TransactionsPage = lazy(() =>
  import('./pages/TransactionsPage').then((m) => ({ default: m.TransactionsPage })),
);
const CategoriesPage = lazy(() =>
  import('./pages/CategoriesPage').then((m) => ({ default: m.CategoriesPage })),
);

function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-2 bg-slate-50 p-4">
      <p className="text-lg font-semibold text-slate-900">Página não encontrada</p>
      <Link to="/" className="text-blue-700 hover:underline">
        Voltar ao início
      </Link>
    </main>
  );
}

// Mapa de rotas: qual componente aparece para cada endereço
export default function App() {
  return (
    <Routes>
      {/* Só para quem NÃO está logado */}
      <Route element={<GuestRoute />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/cadastro" element={<RegisterPage />} />
      </Route>

      {/* Só para quem está logado, todas dentro do Layout com o menu */}
      <Route element={<ProtectedRoute />}>
        <Route element={<Layout />}>
          <Route path="/" element={<DashboardPage />} />
          <Route path="/transacoes" element={<TransactionsPage />} />
          <Route path="/categorias" element={<CategoriesPage />} />
        </Route>
      </Route>

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
