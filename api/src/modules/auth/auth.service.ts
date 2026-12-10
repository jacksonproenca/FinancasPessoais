import bcrypt from 'bcryptjs';
import { env } from '../../env.js';
import { defaultCategories } from '../../lib/default-categories.js';
import { verifyGoogleToken } from '../../lib/google.js';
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
  // Quem criou a conta pelo Google não tem senha (passwordHash vazio)
  const valid = user?.passwordHash && (await bcrypt.compare(input.password, user.passwordHash));
  if (!user || !valid) {
    throw new AppError('E-mail ou senha inválidos', 401);
  }

  return {
    token: signToken(user.id),
    user: { id: user.id, name: user.name, email: user.email, createdAt: user.createdAt },
  };
}

/**
 * Login com Google. Três situações possíveis:
 * 1. Já entrou com esse Google antes → só faz login.
 * 2. Já tem conta com o mesmo e-mail (criada com senha) → liga o Google a essa conta.
 * 3. Primeira vez → cria a conta (sem senha), já com as categorias padrão.
 */
export async function loginWithGoogle(credential: string) {
  if (!env.GOOGLE_CLIENT_ID) {
    throw new AppError('Login com Google não está configurado neste servidor', 503);
  }

  const profile = await verifyGoogleToken(credential);
  if (!profile) {
    throw new AppError('Não foi possível confirmar sua conta Google. Tente de novo.', 401);
  }
  // Só confiamos no e-mail se o próprio Google garantir que ele foi verificado.
  // Sem isso, alguém poderia "entrar" na conta de outra pessoa usando o e-mail dela.
  if (!profile.emailVerified) {
    throw new AppError('Seu e-mail ainda não foi verificado pelo Google', 401);
  }

  let user = await prisma.user.findUnique({
    where: { googleId: profile.googleId },
    select: publicUser,
  });

  if (!user) {
    const byEmail = await prisma.user.findUnique({ where: { email: profile.email } });
    user = byEmail
      ? await prisma.user.update({
          where: { id: byEmail.id },
          data: { googleId: profile.googleId },
          select: publicUser,
        })
      : await prisma.user.create({
          data: {
            name: profile.name,
            email: profile.email,
            googleId: profile.googleId,
            categories: { create: defaultCategories },
          },
          select: publicUser,
        });
  }

  return { token: signToken(user.id), user };
}

export async function getProfile(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: publicUser });
  if (!user) {
    // Token válido, mas o usuário foi apagado
    throw new AppError('Não autenticado. Faça login novamente.', 401);
  }
  return user;
}
