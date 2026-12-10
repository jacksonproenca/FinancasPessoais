import { useState, type FormEvent } from 'react';
import { apiPost, apiPut } from '../lib/api';
import { today } from '../lib/date';
import { centsToInput, parseMoneyToCents } from '../lib/money';
import type { Category, Transaction, TransactionType } from '../lib/types';
import { Alert, Button, Field, Input, Select } from './ui';

export function TransactionForm({
  transaction,
  categories,
  onSaved,
  onCancel,
}: {
  transaction?: Transaction;
  categories: Category[];
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [type, setType] = useState<TransactionType>(transaction?.type ?? 'EXPENSE');
  const [description, setDescription] = useState(transaction?.description ?? '');
  const [amount, setAmount] = useState(transaction ? centsToInput(transaction.amountCents) : '');
  const [date, setDate] = useState(transaction?.date ?? today());
  const [categoryId, setCategoryId] = useState(transaction?.categoryId ?? '');
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  // Só mostra as categorias do tipo escolhido (receita ou despesa)
  const options = categories.filter((c) => c.type === type);

  function changeType(next: TransactionType) {
    setType(next);
    setCategoryId(''); // a categoria antiga era do outro tipo
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError(null);

    const amountCents = parseMoneyToCents(amount);
    if (amountCents === null || amountCents <= 0) {
      setError('Informe um valor válido, por exemplo 25,90');
      return;
    }
    if (!categoryId) {
      setError('Escolha uma categoria');
      return;
    }

    setSaving(true);
    try {
      const body = { description, amountCents, date, categoryId };
      if (transaction) await apiPut(`/transactions/${transaction.id}`, body);
      else await apiPost('/transactions', body);
      onSaved();
    } catch (err) {
      setError((err as Error).message);
      setSaving(false);
    }
  }

  const typeButton = (value: TransactionType, label: string) => (
    <button
      type="button"
      onClick={() => changeType(value)}
      aria-pressed={type === value}
      className={`flex-1 rounded-md px-3 py-2 text-sm font-medium ${
        type === value ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
      }`}
    >
      {label}
    </button>
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && <Alert>{error}</Alert>}

      <div className="flex gap-1 rounded-lg bg-slate-100 p-1">
        {typeButton('EXPENSE', '− Despesa')}
        {typeButton('INCOME', '+ Receita')}
      </div>

      <Field label="Descrição" htmlFor="tx-description">
        <Input
          id="tx-description"
          required
          maxLength={120}
          placeholder={type === 'EXPENSE' ? 'Ex.: Mercado' : 'Ex.: Salário'}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Valor (R$)" htmlFor="tx-amount">
          <Input
            id="tx-amount"
            required
            inputMode="decimal"
            placeholder="0,00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
          />
        </Field>
        <Field label="Data" htmlFor="tx-date">
          <Input
            id="tx-date"
            type="date"
            required
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </Field>
      </div>

      <Field label="Categoria" htmlFor="tx-category">
        <Select
          id="tx-category"
          required
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
        >
          <option value="" disabled>
            Selecione...
          </option>
          {options.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>
      </Field>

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
