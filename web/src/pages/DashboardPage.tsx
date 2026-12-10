import { useState } from 'react';
import { Link } from 'react-router';
import { Amount } from '../components/Amount';
import { CategoryBars } from '../components/dashboard/CategoryBars';
import { MonthlyChart } from '../components/dashboard/MonthlyChart';
import { StatTile } from '../components/dashboard/StatTile';
import { MonthPicker } from '../components/MonthPicker';
import { Alert, Card, ColorDot, EmptyState, PageHeader, Spinner } from '../components/ui';
import { toQuery } from '../lib/api';
import { addMonths, currentMonth, formatDate, shortMonthLabel } from '../lib/date';
import type { Dashboard, TransactionList } from '../lib/types';
import { useFetch } from '../lib/use-fetch';

export function DashboardPage() {
  const [month, setMonth] = useState(currentMonth);
  const dashboard = useFetch<Dashboard>(`/dashboard${toQuery({ month })}`);
  const recent = useFetch<TransactionList>(`/transactions${toQuery({ month, pageSize: 5 })}`);

  const d = dashboard.data;
  const previousLabel = shortMonthLabel(addMonths(month, -1));

  return (
    <>
      <PageHeader title="Dashboard" actions={<MonthPicker value={month} onChange={setMonth} />} />

      {dashboard.error && <Alert>{dashboard.error}</Alert>}

      {!d ? (
        dashboard.loading && <Spinner />
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <StatTile
              label="Receitas do mês"
              cents={d.summary.incomeCents}
              previousCents={d.previous.incomeCents}
              previousLabel={previousLabel}
              higherIsBetter
            />
            <StatTile
              label="Despesas do mês"
              cents={d.summary.expenseCents}
              previousCents={d.previous.expenseCents}
              previousLabel={previousLabel}
              higherIsBetter={false}
            />
            <StatTile
              label="Saldo do mês"
              cents={d.summary.balanceCents}
              previousCents={d.previous.balanceCents}
              previousLabel={previousLabel}
              higherIsBetter
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <Card className="lg:col-span-3">
              <MonthlyChart data={d.monthly} />
            </Card>
            <Card className="lg:col-span-2">
              <CategoryBars title="Despesas por categoria" data={d.expensesByCategory} />
            </Card>
          </div>

          <Card>
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-semibold text-slate-900">Últimas transações do mês</h2>
              <Link to="/transacoes" className="text-sm font-medium text-blue-700 hover:underline">
                Ver todas
              </Link>
            </div>
            {recent.data?.data.length === 0 ? (
              <EmptyState title="Nenhuma transação neste mês">
                <Link to="/transacoes" className="text-blue-700 hover:underline">
                  Registre a primeira
                </Link>
              </EmptyState>
            ) : (
              <ul className="divide-y divide-slate-100">
                {recent.data?.data.map((t) => (
                  <li key={t.id} className="flex items-center gap-4 py-2.5">
                    <span className="hidden w-24 text-sm tabular-nums text-slate-500 sm:block">
                      {formatDate(t.date)}
                    </span>
                    <span className="flex min-w-0 flex-1 items-center gap-2">
                      <ColorDot color={t.category.color} />
                      <span className="truncate text-slate-800">{t.description}</span>
                    </span>
                    <Amount cents={t.amountCents} type={t.type} />
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
