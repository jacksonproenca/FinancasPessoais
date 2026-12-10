import bcrypt from 'bcryptjs';
import { defaultCategories } from '../../lib/default-categories.js';
import { signToken } from '../../lib/jwt.js';
import { prisma } from '../../lib/prisma.js';
import { AppError } from '../../middlewares/error-handler.js';
import type { LoginInput, RegisterInput } from './auth.schemas.js';

// O service guarda as REGRAS DE NEGÓCIO. Ele não sabe nada de HTTP (req/res):
// só recebe dados, conversa com o banco e devolve um resultado ou lança um AppError.

const publicUser = { id: true, name: true, email: true, createdAt: true } as const;

export async function register(input: RegisterInput) {
  const exists = await prisma.user.findUnique({ where: { email: input.email } });
  if (exists) {
    throw new AppError('Este e-mail já está cadastrado', 409);
  }

  const user = await prisma.user.create({
    data: {
      name: input.name,
      email: input.email,
      // Nunca guardamos a senha em si, só o "hash" (uma versão embaralhada sem volta)
      passwordHash: await bcrypt.hash(input.password, 10),
      // Todo usuário novo já começa com as categorias padrão
      categories: { create: defaultCategories },
    },
    select: publicUser,
  });

  return { token: signToken(user.id), user };
}

export async function login(input: LoginInput) {
  const user = await prisma.user.findUnique({ where: { email: input.email } });

  // Mesma mensagem para "e-mail não existe" e "senha errada":
  // assim ninguém descobre quais e-mails estão cadastrados
  const valid = user && (await bcrypt.compare(input.password, user.passwordHash));
  if (!user || !valid) {
    throw new AppError('E-mail ou senha inválidos', 401);
  }

  return {
    token: signToken(user.id),
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
  };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUser });
  if (!user) {
    // Token válido, mas o usuário foi apagado
    throw new AppError('Não autenticado. Faça login novamente.', 401);
  }
  return user;
}
