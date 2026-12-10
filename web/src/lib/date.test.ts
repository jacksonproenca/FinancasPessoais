import { describe, expect, it } from 'vitest';
import { addMonths, currentMonth, formatDate, monthLabel, shortMonthLabel, today } from './date';

describe('datas', () => {
  it('soma e subtrai meses virando o ano', () => {
    expect(addMonths('2026-01', -1)).toBe('2025-12');
    expect(addMonths('2026-12', 1)).toBe('2027-01');
    expect(addMonths('2026-03', -5)).toBe('2025-10');
  });

  it('usa a data local para hoje e mês atual', () => {
    const date = new Date(2026, 0, 5); // 5 de janeiro de 2026, no fuso local
    expect(today(date)).toBe('2026-01-05');
    expect(currentMonth(date)).toBe('2026-01');
  });

  it('formata para exibição', () => {
    expect(monthLabel('2026-03')).toBe('Março de 2026');
    expect(shortMonthLabel('2026-12')).toBe('dez');
    expect(formatDate('2026-12-05')).toBe('05/12/2026');
  });
});
