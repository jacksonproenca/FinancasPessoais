import { formatCents } from '../../lib/money';

/**
 * Cartão com um número grande (ex.: total de despesas do mês) e a variação
 * em relação ao mês anterior. `higherIsBetter` diz se subir é bom (receita, saldo)
 * ou ruim (despesa), o que define a cor da variação.
 */
export function StatTile({
  label,
  cents,
  previousCents,
  previousLabel,
  higherIsBetter,
}: {
  label: string;
  cents: number;
  previousCents: number;
  previousLabel: string;
  higherIsBetter: boolean;
}) {
  const diff = cents - previousCents;
  const good = diff === 0 ? null : diff > 0 === higherIsBetter;
  const deltaColor = good === null ? 'text-slate-500' : good ? 'text-green-700' : 'text-red-700';
  const arrow = diff > 0 ? '▲' : diff < 0 ? '▼' : '•';

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5">
      <p className="text-sm text-slate-600">{label}</p>
      <p className="mt-1 text-2xl font-semibold text-slate-900">{formatCents(cents)}</p>
      <p className={`mt-1 text-sm ${deltaColor}`}>
        {/* A seta e o texto explicam a variação sem depender só da cor */}
        <span aria-hidden="true">{arrow} </span>
        {diff === 0
          ? `igual a ${previousLabel}`
          : `${diff > 0 ? '+' : '−'}${formatCents(Math.abs(diff))} vs ${previousLabel}`}
      </p>
    </div>
  );
}
