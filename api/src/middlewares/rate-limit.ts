import { rateLimit } from 'express-rate-limit';
import { env } from '../env.js';

// Limita tentativas de login/cadastro: no máximo 10 tentativas que deram errado
// a cada 15 minutos por IP. Dificulta que alguém fique "chutando" senhas.
export const authRateLimit = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { error: 'Muitas tentativas. Aguarde alguns minutos e tente de novo.' },
  // Nos testes automáticos fazemos muitas tentativas de propósito
  skip: () => env.NODE_ENV === 'test',
});
