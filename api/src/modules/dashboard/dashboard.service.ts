import type { TransactionType } from '../../generated/prisma/enums.js';
import { addMonths, formatDate, monthRange } from '../../lib/month.js';
import { prisma } from '../../lib/prisma.js';

const HISTORY_MONTHS = 6;

async function totalsForMonth(userId: string, month: string) {
  const { start, end } = monthRange(month);
  const groups = await prisma.transaction.groupBy({
    by: ['type'],
    where: { userId, date: { gte: start, lt: end } },
    _sum: { amountCents: true },
  });
  const sumOf = (type: TransactionType) =>
    groups.find((g) => g.type === type)?._sum.amountCents ?? 0;

  const incomeCents = sumOf('INCOME');
  const expenseCents = sumOf('EXPENSE');
  return { incomeCents, expenseCents, balanceCents: incomeCents - expenseCents };
}

async function totalsByCategory(userId: string, month: string) {
  const { start, end } = monthRange(month);
  const [groups, categories] = await Promise.all([
    prisma.transaction.groupBy({
      by: ['categoryId'],
      where: { userId, date: { gte: start, lt: end } },
      _sum: { amountCents: true },
    }),
    prisma.category.findMany({ where: { userId } }),
  ]);

  const rows = groups.flatMap((g) => {
    const category = categories.find((c) => c.id === g.categoryId);
    if (!category) return [];
    return [
      {
        categoryId: category.id,
        name: category.name,
        color: category.color,
        type: category.type,
        totalCents: g._sum.amountCents ?? 0,
      },
    ];
  });

  // Do maior para o menor: os gráficos ficam mais fáceis de ler
  rows.sort((a, b) => b.totalCents - a.totalCents);
  return {
    expensesByCategory: rows.filter((r) => r.type === 'EXPENSE'),
    incomesByCategory: rows.filter((r) => r.type === 'INCOME'),
  };
}

/** Receitas e despesas de cada um dos últimos 6 meses (terminando no mês escolhido). */
async function monthlyHistory(userId: string, month: string) {
  const firstMonth = addMonths(month, -(HISTORY_MONTHS - 1));
  const months = Array.from({ length: HISTORY_MONTHS }, (_, i) => addMonths(firstMonth, i));

  const groups = await prisma.transaction.groupBy({
    by: ['date', 'type'],
    where: {
      userId,
      date: { gte: monthRange(firstMonth).start, lt: monthRange(month).end },
    },
    _sum: { amountCents: true },
  });

  return months.map((m) => {
    const ofMonth = groups.filter((g) => formatDate(g.date).startsWith(m));
    const sum = (type: TransactionType) =>
      ofMonth.filter((g) => g.type === type).reduce((acc, g) => acc + (g._sum.amountCents ?? 0), 0);
    return { month: m, incomeCents: sum('INCOME'), expenseCents: sum('EXPENSE') };
  });
}

export async function getDashboard(userId: string, month: string) {
  const [summary, previous, byCategory, monthly] = await Promise.all([
    totalsForMonth(userId, month),
    totalsForMonth(userId, addMonths(month, -1)),
    totalsByCategory(userId, month),
    monthlyHistory(userId, month),
  ]);

  return { month, summary, previous, ...byCategory, monthly };
}
