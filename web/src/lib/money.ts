const brl = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' });

/** 123456 → "R$ 1.234,56" */
export function formatCents(cents: number): string {
  return brl.format(cents / 100);
}

/** 123456 → "1234,56" (para preencher o campo de valor ao editar) */
export function centsToInput(cents: number): string {
  return (cents / 100).toFixed(2).replace('.', ',');
}

/**
 * Converte o que a pessoa digitou em centavos.
 * Aceita "1234,56", "1.234,56", "R$ 1.234,56" e "1234.56".
 * Devolve null se não for um valor válido.
 */
export function parseMoneyToCents(input: string): number | null {
  let text = input.replace(/R\$|\s/g, '');
  if (!/^\d[\d.,]*$/.test(text)) return null;

  if (text.includes(',')) {
    // Formato brasileiro: pontos separam milhares, vírgula separa centavos
    text = text.replace(/\./g, '').replace(',', '.');
  } else if (/\.\d{3}$/.test(text) || (text.match(/\./g)?.length ?? 0) > 1) {
    // "1.234" ou "1.234.567" sem vírgula: os pontos são de milhar
    text = text.replace(/\./g, '');
  }

  if (!/^\d+(\.\d{1,2})?$/.test(text)) return null;
  return Math.round(Number(text) * 100);
}
