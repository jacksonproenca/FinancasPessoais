import { z } from 'zod';

/** Mês no formato "AAAA-MM", ex.: "2026-12". */
export const monthSchema = z
  .string()
  .regex(/^\d{4}-(0[1-9]|1[0-2])$/, 'Mês deve estar no formato AAAA-MM');

/** Data no formato "AAAA-MM-DD", ex.: "2026-12-10". */
export const dateSchema = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, 'Data deve estar no formato AAAA-MM-DD')
  .refine((value) => toDate(value).toISOString().startsWith(value), 'Data inválida');

/** Converte "AAAA-MM-DD" em Date à meia-noite UTC (a coluna do banco guarda só o dia). */
export function toDate(value: string): Date {
  return new Date(`${value}T00:00:00.000Z`);
}

/** Converte um Date de volta para "AAAA-MM-DD". */
export function formatDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function currentMonth(): string {
  return new Date().toISOString().slice(0, 7);
}

/** Soma (ou subtrai) meses: addMonths("2026-01", -1) = "2025-12". */
export function addMonths(month: string, amount: number): string {
  const [year, monthNumber] = month.split('-').map(Number);
  return new Date(Date.UTC(year, monthNumber - 1 + amount, 1)).toISOString().slice(0, 7);
}

/** Intervalo do mês para filtrar no banco: date >= start E date < end. */
export function monthRange(month: string): { start: Date; end: Date } {
  return { start: toDate(`${month}-01`), end: toDate(`${addMonths(month, 1)}-01`) };
}
