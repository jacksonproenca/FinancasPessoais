import { z } from 'zod';

export const transactionTypeSchema = z.enum(['INCOME', 'EXPENSE'], {
  error: 'Tipo deve ser INCOME (receita) ou EXPENSE (despesa)',
});

export const createCategorySchema = z.object({
  name: z.string().trim().min(1, 'Informe o nome').max(40, 'Nome muito longo'),
  color: z
    .string()
    .regex(/^#[0-9a-fA-F]{6}$/, 'Cor deve estar no formato #RRGGBB')
    .default('#64748b'),
  type: transactionTypeSchema,
});

// .partial() = os mesmos campos, mas todos opcionais (edita só o que vier)
export const updateCategorySchema = createCategorySchema.partial();

export const listCategoriesQuerySchema = z.object({
  type: transactionTypeSchema.optional(),
});

export const idParamSchema = z.object({
  id: z.uuid('Id inválido'),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
