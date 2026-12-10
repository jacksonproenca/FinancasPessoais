import { describe, expect, it } from 'vitest';
import { centsToInput, formatCents, parseMoneyToCents } from './money';

describe('parseMoneyToCents', () => {
  it.each([
    ['25', 2500],
    ['25,9', 2590],
    ['25,90', 2590],
    ['1.234,56', 123456],
    ['R$ 1.234,56', 123456],
    ['1234.56', 123456],
    ['1.234', 123400],
    ['1.234.567', 123456700],
    ['0,01', 1],
  ])('"%s" vira %i centavos', (input, expected) => {
    expect(parseMoneyToCents(input)).toBe(expected);
  });

  it.each(['', 'abc', '12,345', '-5', '1,2,3'])('"%s" é inválido', (input) => {
    expect(parseMoneyToCents(input)).toBeNull();
  });
});

describe('formatação', () => {
  it('formata centavos como reais', () => {
    // O Intl usa um espaço especial (não separável) depois do "R$"
    expect(formatCents(123456).replace(/\s/g, ' ')).toBe('R$ 1.234,56');
  });

  it('prepara o valor para o campo de edição', () => {
    expect(centsToInput(2590)).toBe('25,90');
  });
});
