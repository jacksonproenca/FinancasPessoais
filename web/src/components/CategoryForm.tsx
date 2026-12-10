import { useState, type FormEvent } from 'react';
import { apiPost, apiPut } from '../lib/api';
import type { Category, TransactionType } from '../lib/types';
import { Alert, Button, Field, Input, Select } from './ui';

// Cores sugeridas, para a pessoa não ter que escolher no seletor de cor toda vez
const PRESET_COLORS = [
  '#16a34a',
  '#0d9488',
  '#2563eb',
  '#7c3aed',
  '#db2777',
  '#dc2626',
  '#ea580c',
  '#ca8a04',
  '#65a30d',
  '#64748b',
];

export function CategoryForm({
  category,
  onSaved,
  onCancel,
}: {
  /** Se vier preenchida, o formulário edita; se não, cria uma nova */
  category?: Category;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(category?.name ?? '');
  const [type, setType] = useState<TransactionType>(category?.type ?? 'EXPENSE');
  const [color, setColor] = useState(category?.color ?? PRESET_COLORS[0]);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Categoria com transações não pode trocar de tipo (a API também bloqueia)
  const typeLocked = (category?.transactionCount ?? 0) > 0;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const body = { name, type, color };
      if (category) await apiPut(`/categories/${category.id}`, body);
      else await apiPost('/categories', body);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert>{error}</Alert>}

      <Field label="Nome" htmlFor="category-name">
        <Input
          id="category-name"
          required
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>

      <Field label="Tipo" htmlFor="category-type">
        <Select
          id="category-type"
          value={type}
          disabled={typeLocked}
          onChange={(e) => setType(e.target.value as TransactionType)}
        >
          <option value="EXPENSE">Despesa</option>
          <option value="INCOME">Receita</option>
        </Select>
        {typeLocked && (
          <p className="text-xs text-slate-500">
            O tipo não pode mudar porque esta categoria já tem transações.
          </p>
        )}
      </Field>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">Cor</legend>
        <div className="flex flex-wrap items-center gap-2">
          {PRESET_COLORS.map((preset) => (
            <button
              key={preset}
              type="button"
              onClick={() => setColor(preset)}
              aria-label={`Cor ${preset}`}
              aria-pressed={color === preset}
              className={`size-7 rounded-full ring-offset-2 ${color === preset ? 'ring-2 ring-slate-900' : ''}`}
              style={{ backgroundColor: preset }}
            />
          ))}
          <label className="ml-1 flex items-center gap-2 text-sm text-slate-600">
            Outra:
            <input
              type="color"
              value={color}
              onChange={(e) => setColor(e.target.value)}
              className="h-7 w-10 cursor-pointer rounded border border-slate-300"
            />
          </label>
        </div>
      </fieldset>

      <div className="flex justify-end gap-2 pt-2">
        <Button type="button" variant="secondary" onClick={onCancel}>
          Cancelar
        </Button>
        <Button type="submit" disabled={saving}>
          {saving ? 'Salvando...' : 'Salvar'}
        </Button>
      </div>
    </form>
  );
}
