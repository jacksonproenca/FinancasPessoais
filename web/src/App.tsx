import { useEffect, useState } from 'react';
import { apiGet } from './lib/api';

type Status = 'loading' | 'ok' | 'error';

type Health = { status: string };
type DbHealth = { status: string; database: string };

function StatusBadge({ label, status }: { label: string; status: Status }) {
  const styles: Record<Status, string> = {
    loading: 'bg-slate-100 text-slate-600',
    ok: 'bg-green-100 text-green-700',
    error: 'bg-red-100 text-red-700',
  };
  const text: Record<Status, string> = {
    loading: 'verificando...',
    ok: 'funcionando',
    error: 'fora do ar',
  };

  return (
    <li className="flex items-center justify-between rounded-lg border border-slate-200 px-4 py-3">
      <span className="font-medium text-slate-700">{label}</span>
      <span className={`rounded-full px-3 py-1 text-sm ${styles[status]}`}>{text[status]}</span>
    </li>
  );
}

export default function App() {
  const [api, setApi] = useState<Status>('loading');
  const [db, setDb] = useState<Status>('loading');

  useEffect(() => {
    apiGet<Health>('/health')
      .then(() => setApi('ok'))
      .catch(() => setApi('error'));
    apiGet<DbHealth>('/health/db')
      .then(() => setDb('ok'))
      .catch(() => setDb('error'));
  }, []);

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-sm">
        <h1 className="text-2xl font-bold text-slate-900">Finanças Pessoais</h1>
        <p className="mt-1 text-slate-500">Semana 1: a base do projeto está de pé.</p>

        <ul className="mt-6 space-y-3">
          <StatusBadge label="Front-end" status="ok" />
          <StatusBadge label="API" status={api} />
          <StatusBadge label="Banco de dados" status={db} />
        </ul>
      </section>
    </main>
  );
}
