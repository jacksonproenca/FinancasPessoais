import type { TransactionType } from '../../generated/prisma/enums.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../middlewares/error-handler.js';
import type { CreateCategoryInput, UpdateCategoryInput } from './categories.schemas.js';

// Regra de ouro: TODA consulta filtra por userId.
// Assim um usuário nunca enxerga nem altera dados de outro.

type CategoryRow = {
  id: string;
  name: string;
  color: string;
  type: TransactionType;
  _count: { transactions: number };
};

function toDTO({ _count, ...category }: CategoryRow) {
  return { ...category, transactionCount: _count.transactions };
}

const withCount = { _count: { select: { transactions: true } } } as const;

export async function list(userId: string, type?: TransactionType) {
  const categories = await prisma.category.findMany({
    where: { userId, type },
    orderBy: [{ type: 'asc' }, { name: 'asc' }],
    include: withCount,
  });
  return categories.map(toDTO);
}

async function findOwned(userId: string, id: string) {
  const category = await prisma.category.findFirst({ where: { id, userId }, include: withCount });
  if (!category) {
    throw new AppError('Categoria não encontrada', 404);
  }
  return category;
}

async function ensureNameIsFree(userId: string, name: string, ignoreId?: string) {
  const duplicate = await prisma.category.findFirst({
    where: {
      userId,
      name: { equals: name, mode: 'insensitive' },
      // Na edição, ignora a própria categoria
      ...(ignoreId ? { NOT: { id: ignoreId } } : {}),
    },
  });
  if (duplicate) {
    throw new AppError('Já existe uma categoria com esse nome', 409);
  }
}

export async function create(userId: string, input: CreateCategoryInput) {
  await ensureNameIsFree(userId, input.name);
  const category = await prisma.category.create({
    data: { ...input, userId },
    include: withCount,
  });
  return toDTO(category);
}

export async function update(userId: string, id: string, input: UpdateCategoryInput) {
  const current = await findOwned(userId, id);

  if (input.name !== undefined) {
    await ensureNameIsFree(userId, input.name, id);
  }
  // Trocar o tipo deixaria as transações antigas com o tipo errado
  if (input.type && input.type !== current.type && current._count.transactions > 0) {
    throw new AppError('Não é possível mudar o tipo de uma categoria que já tem transações', 409);
  }

  const category = await prisma.category.update({
    where: { id },
    data: input,
    include: withCount,
  });
  return toDTO(category);
}

export async function remove(userId: string, id: string) {
  const category = await findOwned(userId, id);
  if (category._count.transactions > 0) {
    throw new AppError(
      'Esta categoria tem transações. Mova ou exclua as transações antes de apagá-la.',
      409,
    );
  }
  await prisma.category.delete({ where: { id } });
}
