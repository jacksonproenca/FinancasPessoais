import { useEffect, useState } from 'react';
import { Amount } from '../components/Amount';
import { Modal } from '../components/Modal';
import { MonthPicker } from '../components/MonthPicker';
import { TransactionForm } from '../components/TransactionForm';
import {
  Alert,
  Button,
  Card,
  ColorDot,
  EmptyState,
  Input,
  PageHeader,
  Select,
  Spinner,
} from '../components/ui';
import { apiDelete, apiDownload, toQuery } from '../lib/api';
import { currentMonth, formatDate } from '../lib/date';
import { formatCents } from '../lib/money';
import type { Category, Transaction, TransactionList } from '../lib/types';
import { useFetch } from '../lib/use-fetch';

const PAGE_SIZE = 20;

export function TransactionsPage() {
  const [month, setMonth] = useState(currentMonth);
  const [type, setType] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [searchText, setSearchText] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  // undefined = fechado · null = nova · Transaction = editando
  const [editing, setEditing] = useState<Transaction | null | undefined>(undefined);
  const [actionError, setActionError] = useState<string | null>(null);

  // Mudou algum filtro? Volta para a primeira página
  const withPageReset =
    <V,>(setter: (value: V) => void) =>
    (value: V) => {
      setter(value);
      setPage(1);
    };

  // "Debounce": só busca 400ms depois que a pessoa para de digitar,
  // em vez de chamar a API a cada letra
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = searchText.trim();
      if (next !== search) {
        setSearch(next);
        setPage(1);
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchText, search]);

  const filters = { month, type, categoryId, search };
  const list = useFetch<TransactionList>(
    `/transactions${toQuery({ ...filters, page, pageSize: PAGE_SIZE })}`,
  );
  const categories = useFetch<Category[]>('/categories');

  const totalPages = list.data ? Math.max(1, Math.ceil(list.data.total / list.data.pageSize)) : 1;
  const totals = list.data?.totals;

  async function handleDelete(transaction: Transaction) {
    if (!window.confirm(`Excluir "${transaction.description}"?`)) return;
    setActionError(null);
    try {
      await apiDelete(`/transactions/${transaction.id}`);
      list.reload();
      categories.reload(); // a contagem de transações por categoria mudou
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  async function handleExport() {
    setActionError(null);
    try {
      await apiDownload(`/transactions/export.csv${toQuery(filters)}`, `transacoes-${month}.csv`);
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="Transações"
        actions={
          <>
            <MonthPicker value={month} onChange={withPageReset(setMonth)} />
            <Button variant="secondary" onClick={handleExport}>
              Exportar CSV
            </Button>
            <Button onClick={() => setEditing(null)}>+ Nova transação</Button>
          </>
        }
      />

      {/* Filtros em uma linha só */}
      <div className="mb-4 grid gap-3 sm:grid-cols-3">
        <Input
          type="search"
          placeholder="Buscar pela descrição..."
          aria-label="Buscar pela descrição"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
        />
        <Select
          aria-label="Filtrar por tipo"
          value={type}
          onChange={(e) => withPageReset(setType)(e.target.value)}
        >
          <option value="">Receitas e despesas</option>
          <option value="INCOME">Só receitas</option>
          <option value="EXPENSE">Só despesas</option>
        </Select>
        <Select
          aria-label="Filtrar por categoria"
          value={categoryId}
          onChange={(e) => withPageReset(setCategoryId)(e.target.value)}
        >
          <option value="">Todas as categorias</option>
          {categories.data
            ?.filter((c) => !type || c.type === type)
            .map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
        </Select>
      </div>

      {(list.error || actionError) && (
        <div className="mb-4">
          <Alert>{list.error ?? actionError}</Alert>
        </div>
      )}

      {totals && (
        <dl className="mb-4 flex flex-wrap gap-x-6 gap-y-1 text-sm text-slate-600">
          <div className="flex gap-1">
            <dt>Receitas:</dt>
            <dd className="font-medium tabular-nums text-slate-900">
              {formatCents(totals.incomeCents)}
            </dd>
          </div>
          <div className="flex gap-1">
            <dt>Despesas:</dt>
            <dd className="font-medium tabular-nums text-slate-900">
              {formatCents(totals.expenseCents)}
            </dd>
          </div>
          <div className="flex gap-1">
            <dt>Saldo:</dt>
            <dd className="font-medium tabular-nums text-slate-900">
              {formatCents(totals.incomeCents - totals.expenseCents)}
            </dd>
          </div>
        </dl>
      )}

      <Card padded={false}>
        {list.loading && !list.data ? (
          <Spinner />
        ) : list.data?.data.length === 0 ? (
          <EmptyState title="Nenhuma transação encontrada">
            Mude os filtros ou clique em “+ Nova transação”.
          </EmptyState>
        ) : (
          <ul className="divide-y divide-slate-100">
            {list.data?.data.map((t) => (
              // No celular: descrição e valor em cima, data/categoria e botões embaixo.
              // A partir de "sm" (640px), tudo em uma linha só.
              <li
                key={t.id}
                className="flex items-start gap-3 px-4 py-3 sm:items-center sm:gap-4 sm:px-5"
              >
                <span className="hidden w-24 text-sm tabular-nums text-slate-500 sm:block">
                  {formatDate(t.date)}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium text-slate-900">{t.description}</p>
                  <p className="flex items-center gap-1.5 text-sm text-slate-500">
                    <span className="whitespace-nowrap tabular-nums sm:hidden">
                      {formatDate(t.date)} ·
                    </span>
                    <ColorDot color={t.category.color} />
                    <span className="truncate">{t.category.name}</span>
                  </p>
                </div>
                <div className="flex flex-col items-end sm:flex-row sm:items-center sm:gap-4">
                  <Amount cents={t.amountCents} type={t.type} />
                  <div className="flex gap-1">
                    <Button variant="ghost" className="px-2 py-1" onClick={() => setEditing(t)}>
                      Editar
                    </Button>
                    <Button variant="ghost" className="px-2 py-1" onClick={() => handleDelete(t)}>
                      Excluir
                    </Button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>

      {totalPages > 1 && (
        <nav className="mt-4 flex items-center justify-center gap-3 text-sm" aria-label="Paginação">
          <Button variant="secondary" disabled={page === 1} onClick={() => setPage(page - 1)}>
            Anterior
          </Button>
          <span className="text-slate-600">
            Página {page} de {totalPages}
          </span>
          <Button
            variant="secondary"
            disabled={page === totalPages}
            onClick={() => setPage(page + 1)}
          >
            Próxima
          </Button>
        </nav>
      )}

      <Modal
        open={editing !== undefined}
        title={editing ? 'Editar transação' : 'Nova transação'}
        onClose={() => setEditing(undefined)}
      >
        <TransactionForm
          transaction={editing ?? undefined}
          categories={categories.data ?? []}
          onCancel={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            list.reload();
            categories.reload();
          }}
        />
      </Modal>
    </>
  );
}
