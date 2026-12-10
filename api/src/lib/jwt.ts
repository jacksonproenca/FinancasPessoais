import jwt from 'jsonwebtoken';
import { env } from '../env.js';

// O token guarda só o id do usuário no campo "sub" (subject = "a quem o token pertence").
export function signToken(userId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: userId,
    expiresIn: env.JWT_EXPIRES_IN as jwt.SignOptions['expiresIn'],
  });
}

/** Devolve o id do usuário, ou null se o token for inválido ou estiver expirado. */
export function verifyToken(token: string): string | null {
  try {
    const payload = jwt.verify(token, env.JWT_SECRET);
    return typeof payload === 'object' && typeof payload.sub === 'string' ? payload.sub : null;
  } catch {
    return null;
  }
}
