import { addMonths, monthLabel } from '../lib/date';

/** Seletor "‹ dezembro de 2026 ›" para navegar entre os meses. */
export function MonthPicker({
  value,
  onChange,
}: {
  value: string;
  onChange: (month: string) => void;
}) {
  const buttonClass =
    'rounded-md px-3 py-1.5 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-blue-600';

  return (
    <div className="inline-flex items-center rounded-lg border border-slate-300 bg-white">
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(addMonths(value, -1))}
        aria-label="Mês anterior"
      >
        ‹
      </button>
      <span className="min-w-40 text-center text-sm font-medium text-slate-800">
        {monthLabel(value)}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onChange(addMonths(value, 1))}
        aria-label="Próximo mês"
      >
        ›
      </button>
    </div>
  );
}
