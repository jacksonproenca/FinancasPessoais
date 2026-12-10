import type { ReactNode } from 'react';

/** Moldura centralizada usada pelas telas de login e cadastro. */
export function AuthLayout({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm">
        <p className="mb-6 text-center text-lg font-bold text-slate-900">💰 Finanças Pessoais</p>
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">{title}</h1>
          <p className="mt-1 mb-6 text-sm text-slate-500">{subtitle}</p>
          {children}
        </section>
      </div>
    </main>
  );
}
