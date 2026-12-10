import { z } from 'zod';

// Valida as variáveis de ambiente uma única vez, quando a API inicia.
// Se faltar algo, o erro aparece na hora com uma mensagem clara,
// em vez de só quando alguém acessar o banco.
const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z
    .string({ error: 'DATABASE_URL não definida. Copie api/.env.example para api/.env' })
    .min(1, 'DATABASE_URL está vazia'),
  PORT: z.coerce.number().int().positive().default(3333),
  CORS_ORIGIN: z.string().min(1).default('http://localhost:5173'),
  JWT_SECRET: z
    .string({ error: 'JWT_SECRET não definida. Copie api/.env.example para api/.env' })
    .min(32, 'JWT_SECRET precisa ter pelo menos 32 caracteres'),
  JWT_EXPIRES_IN: z.string().default('7d'),
  // Opcional: sem ele, o login com Google fica desligado e o resto funciona normalmente
  GOOGLE_CLIENT_ID: z.string().min(1).optional(),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  throw new Error(`Variáveis de ambiente inválidas:\n${z.prettifyError(parsed.error)}`);
}

export const env = parsed.data;
