import type { RequestHandler } from 'express';
import { verifyToken } from '../lib/jwt.js';
import { AppError } from './error-handler.js';

// Guardamos o id do usuário logado em res.locals, o "espaço livre" do Express
// para passar dados de um middleware para o próximo durante a mesma requisição.

/** Bloqueia a rota para quem não enviar um token válido no cabeçalho Authorization. */
export const authenticate: RequestHandler = (req, res, next) => {
  const header = req.headers.authorization;
  const token = header?.startsWith('Bearer ') ? header.slice(7) : null;
  const userId = token ? verifyToken(token) : null;

  if (!userId) {
    throw new AppError('Não autenticado. Faça login novamente.', 401);
  }

  res.locals.userId = userId;
  next();
};

/** Lê o id do usuário que o middleware authenticate guardou. */
export function getUserId(res: { locals: Record<string, unknown> }): string {
  const userId = res.locals.userId;
  if (typeof userId !== 'string') {
    throw new AppError('Não autenticado. Faça login novamente.', 401);
  }
  return userId;
}
