import { useState } from 'react';
import { CategoryForm } from '../components/CategoryForm';
import { Modal } from '../components/Modal';
import { Alert, Button, Card, ColorDot, PageHeader, Spinner } from '../components/ui';
import { apiDelete } from '../lib/api';
import type { Category, TransactionType } from '../lib/types';
import { useFetch } from '../lib/use-fetch';

const GROUPS: { type: TransactionType; title: string }[] = [
  { type: 'EXPENSE', title: 'Despesas' },
  { type: 'INCOME', title: 'Receitas' },
];

export function CategoriesPage() {
  const { data: categories, error, loading, reload } = useFetch<Category[]>('/categories');
  // undefined = modal fechado · null = criando nova · Category = editando
  const [editing, setEditing] = useState<Category | null | undefined>(undefined);
  const [actionError, setActionError] = useState<string | null>(null);

  async function handleDelete(category: Category) {
    if (!window.confirm(`Excluir a categoria "${category.name}"?`)) return;
    setActionError(null);
    try {
      await apiDelete(`/categories/${category.id}`);
      reload();
    } catch (err) {
      setActionError((err as Error).message);
    }
  }

  return (
    <>
      <PageHeader
        title="Categorias"
        actions={<Button onClick={() => setEditing(null)}>+ Nova categoria</Button>}
      />

      {(error || actionError) && (
        <div className="mb-4">
          <Alert>{error ?? actionError}</Alert>
        </div>
      )}

      {loading && !categories ? (
        <Spinner />
      ) : (
        <div className="grid gap-6 md:grid-cols-2">
          {GROUPS.map((group) => (
            <Card key={group.type}>
              <h2 className="mb-3 font-semibold text-slate-900">{group.title}</h2>
              <ul className="divide-y divide-slate-100">
                {categories
                  ?.filter((c) => c.type === group.type)
                  .map((category) => (
                    <li key={category.id} className="flex items-center gap-3 py-2.5">
                      <ColorDot color={category.color} />
                      <span className="flex-1 text-slate-800">{category.name}</span>
                      <span className="text-xs text-slate-500">
                        {category.transactionCount}{' '}
                        {category.transactionCount === 1 ? 'transação' : 'transações'}
                      </span>
                      <Button
                        variant="ghost"
                        className="px-2 py-1"
                        onClick={() => setEditing(category)}
                      >
                        Editar
                      </Button>
                      <Button
                        variant="ghost"
                        className="px-2 py-1"
                        onClick={() => handleDelete(category)}
                        disabled={category.transactionCount > 0}
                        title={
                          category.transactionCount > 0
                            ? 'Categorias com transações não podem ser excluídas'
                            : undefined
                        }
                      >
                        Excluir
                      </Button>
                    </li>
                  ))}
              </ul>
            </Card>
          ))}
        </div>
      )}

      <Modal
        open={editing !== undefined}
        title={editing ? 'Editar categoria' : 'Nova categoria'}
        onClose={() => setEditing(undefined)}
      >
        <CategoryForm
          category={editing ?? undefined}
          onCancel={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined);
            reload();
          }}
        />
      </Modal>
    </>
  );
}
