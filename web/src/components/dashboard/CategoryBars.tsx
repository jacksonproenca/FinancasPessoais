import { formatCents } from '../../lib/money';
import type { CategoryTotal } from '../../lib/types';
import { ColorDot, EmptyState } from '../ui';
import { chartColors } from './chart-theme';

/**
 * Barras horizontais com o total de cada categoria, da maior para a menor.
 * Feitas com HTML/CSS mesmo: para barras simples não precisa de biblioteca.
 */
export function CategoryBars({ title, data }: { title: string; data: CategoryTotal[] }) {
  const max = Math.max(...data.map((d) => d.totalCents), 1);
  const total = data.reduce((sum, d) => sum + d.totalCents, 0);

  return (
    <figure>
      <figcaption className="mb-3 font-semibold text-slate-900">{title}</figcaption>
      {data.length === 0 ? (
        <EmptyState title="Nada registrado neste mês" />
      ) : (
        <ul className="space-y-3">
          {data.map((d) => {
            const percent = Math.round((d.totalCents / total) * 100);
            return (
              <li
                key={d.categoryId}
                className="text-sm"
                // Dica ao passar o mouse com a participação no total
                title={`${d.name}: ${formatCents(d.totalCents)} (${percent}% do total)`}
              >
                <div className="mb-1 flex items-center gap-2 text-slate-700">
                  <ColorDot color={d.color} />
                  <span className="flex-1 truncate">{d.name}</span>
                </div>
                {/* O valor fica colado na ponta da barra; a barra maior deixa 7rem livres para ele */}
                <div className="flex items-center gap-2">
                  <div
                    className="h-4 shrink-0 rounded-r"
                    style={{
                      width: `max(4px, calc((100% - 7rem) * ${d.totalCents / max}))`,
                      backgroundColor: chartColors.expense,
                    }}
                  />
                  <span className="font-medium whitespace-nowrap tabular-nums text-slate-900">
                    {formatCents(d.totalCents)}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </figure>
  );
}
