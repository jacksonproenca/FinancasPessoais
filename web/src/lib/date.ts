const MONTHS = [
  'janeiro',
  'fevereiro',
  'março',
  'abril',
  'maio',
  'junho',
  'julho',
  'agosto',
  'setembro',
  'outubro',
  'novembro',
  'dezembro',
];

const pad = (n: number) => String(n).padStart(2, '0');

/** Data de hoje no fuso do computador da pessoa, em "AAAA-MM-DD". */
export function today(now = new Date()): string {
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

/** Mês atual em "AAAA-MM". */
export function currentMonth(now = new Date()): string {
  return today(now).slice(0, 7);
}

/** addMonths("2026-01", -1) = "2025-12" */
export function addMonths(month: string, amount: number): string {
  const [year, m] = month.split('-').map(Number);
  const date = new Date(year, m - 1 + amount, 1);
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}`;
}

/** "2026-12" → "Dezembro de 2026" */
export function monthLabel(month: string): string {
  const [year, m] = month.split('-').map(Number);
  const name = MONTHS[m - 1];
  return `${name[0].toUpperCase()}${name.slice(1)} de ${year}`;
}

/** "2026-12" → "dez" (para eixos de gráfico) */
export function shortMonthLabel(month: string): string {
  return MONTHS[Number(month.slice(5, 7)) - 1].slice(0, 3);
}

/** "2026-12-05" → "05/12/2026" */
export function formatDate(date: string): string {
  const [year, m, d] = date.split('-');
  return `${d}/${m}/${year}`;
}
