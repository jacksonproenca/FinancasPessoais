import { z } from 'zod';
import { dateSchema, monthSchema } from '../../lib/month.js';
import { transactionTypeSchema } from '../categories/categories.schemas.js';

export const createTransactionSchema = z.object({
  description: z.string().trim().min(1, 'Informe a descrição').max(120, 'Descrição muito longa'),
  // Valor em centavos: R$ 12,34 = 1234. Máximo de R$ 10 milhões por lançamento.
  amountCents: z
    .number({ error: 'Valor deve ser um número' })
    .int('Valor deve ser em centavos (número inteiro)')
    .positive('Valor deve ser maior que zero')
    .max(1_000_000_000, 'Valor muito alto'),
  date: dateSchema,
  categoryId: z.uuid('Categoria inválida'),
  // Repare: não existe campo "type". O tipo vem da categoria escolhida.
});

export const updateTransactionSchema = createTransactionSchema.partial();

// Na URL tudo chega como texto, por isso o z.coerce para transformar "2" em 2
export const listTransactionsQuerySchema = z.object({
  month: monthSchema.optional(),
  type: transactionTypeSchema.optional(),
  categoryId: z.uuid('Categoria inválida').optional(),
  search: z.string().trim().max(120).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const exportTransactionsQuerySchema = listTransactionsQuerySchema.omit({
  page: true,
  pageSize: true,
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
export type ListTransactionsQuery = z.infer<typeof listTransactionsQuerySchema>;
export type TransactionFilters = z.infer<typeof exportTransactionsQuerySchema>;
