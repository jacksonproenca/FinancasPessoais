import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { monthLabel, shortMonthLabel } from '../../lib/date';
import { formatCents } from '../../lib/money';
import type { Dashboard } from '../../lib/types';
import { chartColors, formatAxisCents } from './chart-theme';

type Row = Dashboard['monthly'][number];

const SERIES = [
  { key: 'incomeCents', label: 'Receitas', color: chartColors.income },
  { key: 'expenseCents', label: 'Despesas', color: chartColors.expense },
] as const;

function Swatch({ color }: { color: string }) {
  return <span className="inline-block size-2.5 rounded-sm" style={{ backgroundColor: color }} />;
}

/** Caixinha que aparece ao passar o mouse sobre um mês. */
function MonthTooltip({
  active,
  payload,
}: {
  active?: boolean;
  payload?: readonly { payload?: Row }[];
}) {
  const row = payload?.[0]?.payload;
  if (!active || !row) return null;
  return (
    <div className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm shadow-md">
      <p className="mb-1 font-medium text-slate-900">{monthLabel(row.month)}</p>
      {SERIES.map((s) => (
        <p key={s.key} className="flex items-center gap-2 text-slate-600">
          <Swatch color={s.color} />
          {s.label}:{' '}
          <span className="font-medium tabular-nums text-slate-900">{formatCents(row[s.key])}</span>
        </p>
      ))}
    </div>
  );
}

/** Colunas lado a lado: receitas x despesas nos últimos 6 meses. */
export function MonthlyChart({ data }: { data: Row[] }) {
  return (
    <figure>
      <figcaption className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <span className="font-semibold text-slate-900">
          Receitas e despesas nos últimos 6 meses
        </span>
        {/* Legenda em HTML: texto na cor normal, a cor fica só no quadradinho */}
        <span className="flex gap-4 text-sm text-slate-600">
          {SERIES.map((s) => (
            <span key={s.key} className="flex items-center gap-1.5">
              <Swatch color={s.color} />
              {s.label}
            </span>
          ))}
        </span>
      </figcaption>

      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} margin={{ top: 8, right: 8, left: 8, bottom: 0 }}>
            <CartesianGrid vertical={false} stroke={chartColors.grid} />
            <XAxis
              dataKey="month"
              tickFormatter={shortMonthLabel}
              tick={{ fill: chartColors.tick, fontSize: 12 }}
              axisLine={{ stroke: chartColors.axis }}
              tickLine={false}
            />
            <YAxis
              tickFormatter={formatAxisCents}
              tick={{ fill: chartColors.tick, fontSize: 12 }}
              axisLine={false}
              tickLine={false}
              width={72}
            />
            <Tooltip content={MonthTooltip} cursor={{ fill: chartColors.cursor }} />
            {SERIES.map((s) => (
              <Bar
                key={s.key}
                dataKey={s.key}
                name={s.label}
                fill={s.color}
                maxBarSize={24}
                radius={[4, 4, 0, 0]}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Os mesmos dados em tabela: acessível para leitores de tela e para quem não distingue cores */}
      <details className="mt-3 text-sm">
        <summary className="cursor-pointer text-slate-600 hover:text-slate-900">
          Ver em tabela
        </summary>
        <table className="mt-2 w-full text-left tabular-nums">
          <thead className="text-slate-500">
            <tr>
              <th className="py-1 font-medium">Mês</th>
              <th className="py-1 text-right font-medium">Receitas</th>
              <th className="py-1 text-right font-medium">Despesas</th>
              <th className="py-1 text-right font-medium">Saldo</th>
            </tr>
          </thead>
          <tbody className="text-slate-800">
            {data.map((row) => (
              <tr key={row.month} className="border-t border-slate-100">
                <td className="py-1">{monthLabel(row.month)}</td>
                <td className="py-1 text-right">{formatCents(row.incomeCents)}</td>
                <td className="py-1 text-right">{formatCents(row.expenseCents)}</td>
                <td className="py-1 text-right">
                  {formatCents(row.incomeCents - row.expenseCents)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
