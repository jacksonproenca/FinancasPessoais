// Cores e estilos dos gráficos, num lugar só.
// Receitas = azul e despesas = laranja: par validado para ser distinguível
// também por pessoas daltônicas. O laranja tem pouco contraste com o branco,
// por isso todo gráfico tem legenda com texto e uma tabela com os mesmos dados.
export const chartColors = {
  income: '#257de0',
  expense: '#f47230',
  grid: '#e7e7e7',
  axis: '#c2c2c2',
  tick: '#666666',
  cursor: '#f1f5f9',
};

const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 });

/** Para o eixo dos gráficos: 450000 centavos → "R$ 4,5 mil" */
export function formatAxisCents(cents: number): string {
  return `R$ ${compact.format(cents / 100)}`;
}
