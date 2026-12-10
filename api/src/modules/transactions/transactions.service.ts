import type { TransactionWhereInput } from '../../generated/prisma/models.js';
import { formatDate, monthRange, toDate } from '../../lib/month.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../middlewares/error-handler.js';
import type {
  CreateTransactionInput,
  ListTransactionsQuery,
  TransactionFilters,
  UpdateTransactionInput,
} from './transactions.schemas.js';

const includeCategory = { category: { select: { id: true, name: true, color: true } } } as const;

type TransactionRow = {
  id: string;
  description: string;
  amountCents: number;
  date: Date;
  type: 'INCOME' | 'EXPENSE';
  categoryId: string;
  category: { id: string; name: string; color: string };
  createdAt: Date;
  updatedAt: Date;
};

// DTO = o formato que a API devolve. Aqui convertemos a data para "AAAA-MM-DD",
// que é mais fácil de usar no front do que "2026-12-05T00:00:00.000Z".
function toDTO(t: TransactionRow) {
  return {
    id: t.id,
    description: t.description,
    amountCents: t.amountCents,
    date: formatDate(t.date),
    type: t.type,
    categoryId: t.categoryId,
    category: t.category,
    createdAt: t.createdAt,
    updatedAt: t.updatedAt,
  };
}

/** Monta o filtro do banco a partir dos filtros da URL. */
function buildWhere(userId: string, filters: TransactionFilters): TransactionWhereInput {
  const where: TransactionWhereInput = { userId };
  if (filters.month) {
    const { start, end } = monthRange(filters.month);
    where.date = { gte: start, lt: end };
  }
  if (filters.type) where.type = filters.type;
  if (filters.categoryId) where.categoryId = filters.categoryId;
  if (filters.search) where.description = { contains: filters.search, mode: 'insensitive' };
  return where;
}

export async function list(userId: string, query: ListTransactionsQuery) {
  const where = buildWhere(userId, query);

  // As 3 consultas são independentes, então rodam ao mesmo tempo
  const [rows, total, totalsByType] = await Promise.all([
    prisma.transaction.findMany({
      where,
      include: includeCategory,
      orderBy: [{ date: 'desc' }, { createdAt: 'desc' }],
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    prisma.transaction.count({ where }),
    prisma.transaction.groupBy({ by: ['type'], where, _sum: { amountCents: true } }),
  ]);

  const sumOf = (type: 'INCOME' | 'EXPENSE') =>
    totalsByType.find((t) => t.type === type)?._sum.amountCents ?? 0;

  return {
    data: rows.map(toDTO),
    total,
    page: query.page,
    pageSize: query.pageSize,
    totals: { incomeCents: sumOf('INCOME'), expenseCents: sumOf('EXPENSE') },
  };
}

async function findOwnedCategory(userId: string, categoryId: string) {
  const category = await prisma.category.findFirst({ where: { id: categoryId, userId } });
  if (!category) {
    throw new AppError('Categoria não encontrada', 404);
  }
  return category;
}

async function findOwned(userId: string, id: string) {
  const transaction = await prisma.transaction.findFirst({ where: { id, userId } });
  if (!transaction) {
    throw new AppError('Transação não encontrada', 404);
  }
  return transaction;
}

export async function getById(userId: string, id: string) {
  await findOwned(userId, id);
  const transaction = await prisma.transaction.findUniqueOrThrow({
    where: { id },
    include: includeCategory,
  });
  return toDTO(transaction);
}

export async function create(userId: string, input: CreateTransactionInput) {
  const category = await findOwnedCategory(userId, input.categoryId);
  const transaction = await prisma.transaction.create({
    data: {
      description: input.description,
      amountCents: input.amountCents,
      date: toDate(input.date),
      type: category.type,
      categoryId: category.id,
      userId,
    },
    include: includeCategory,
  });
  return toDTO(transaction);
}

export async function update(userId: string, id: string, input: UpdateTransactionInput) {
  await findOwned(userId, id);
  // Se trocou de categoria, o tipo acompanha a nova categoria
  const category = input.categoryId ? await findOwnedCategory(userId, input.categoryId) : null;

  const transaction = await prisma.transaction.update({
    where: { id },
    data: {
      description: input.description,
      amountCents: input.amountCents,
      date: input.date ? toDate(input.date) : undefined,
      ...(category ? { categoryId: category.id, type: category.type } : {}),
    },
    include: includeCategory,
  });
  return toDTO(transaction);
}

export async function remove(userId: string, id: string) {
  await findOwned(userId, id);
  await prisma.transaction.delete({ where: { id } });
}

/** Gera um CSV (abre no Excel) com as transações filtradas. */
export async function exportCsv(userId: string, filters: TransactionFilters): Promise<string> {
  const rows = await prisma.transaction.findMany({
    where: buildWhere(userId, filters),
    include: includeCategory,
    orderBy: [{ date: 'asc' }, { createdAt: 'asc' }],
  });

  // Aspas duplas dentro de um campo viram "" (regra do formato CSV)
  const cell = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const money = (cents: number) => (cents / 100).toFixed(2).replace('.', ',');

  const header = ['Data', 'Descrição', 'Categoria', 'Tipo', 'Valor (R$)'];
  const lines = rows.map((t) =>
    [
      formatDate(t.date),
      cell(t.description),
      cell(t.category.name),
      t.type === 'INCOME' ? 'Receita' : 'Despesa',
      (t.type === 'EXPENSE' ? '-' : '') + money(t.amountCents),
    ].join(';'),
  );

  // ";" como separador e o BOM (﻿) no início fazem o Excel em português abrir certinho
  return '﻿' + [header.join(';'), ...lines].join('\r\n');
}
