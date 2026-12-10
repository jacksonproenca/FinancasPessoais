import { formatCents } from '../lib/money';
import type { TransactionType } from '../lib/types';

/**
 * Valor com sinal: "+ R$ 100,00" (receita) ou "− R$ 50,00" (despesa).
 * O sinal garante que dá para entender mesmo sem enxergar a cor.
 */
export function Amount({ cents, type }: { cents: number; type: TransactionType }) {
  const income = type === 'INCOME';
  return (
    <span className={`tabular-nums font-medium ${income ? 'text-green-700' : 'text-slate-900'}`}>
      {income ? '+ ' : '− '}
      {formatCents(cents)}
    </span>
  );
}
