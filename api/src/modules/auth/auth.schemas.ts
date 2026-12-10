import { z } from 'zod';

// Schemas = "regras" que os dados recebidos precisam seguir.
// Se a regra falhar, o Zod lança um erro e a API responde 400 automaticamente.

const email = z.string().trim().toLowerCase().pipe(z.email('E-mail inválido'));

export const registerSchema = z.object({
  name: z.string().trim().min(2, 'Nome muito curto').max(80, 'Nome muito longo'),
  email,
  // bcrypt só considera os primeiros 72 bytes da senha, por isso o limite
  password: z.string().min(8, 'A senha precisa ter pelo menos 8 caracteres').max(72),
});

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Informe a senha'),
});

export const googleLoginSchema = z.object({
  // O token que o botão "Continuar com o Google" entrega ao site
  credential: z.string().min(1, 'Token do Google ausente'),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
