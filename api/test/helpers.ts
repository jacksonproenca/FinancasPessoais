import request from 'supertest';
import { afterAll, beforeEach } from 'vitest';
import { app } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

/** Limpa o banco de teste antes de cada teste, para um teste não interferir no outro. */
export function useCleanDatabase() {
  beforeEach(async () => {
    // Apagar os usuários apaga em cascata as categorias e transações deles
    await prisma.user.deleteMany();
  });
  afterAll(async () => {
    await prisma.$disconnect();
  });
}

let counter = 0;

/** Cria um usuário pela API e devolve o token pronto para usar no cabeçalho. */
export async function createUser(name = 'Pessoa Teste') {
  counter += 1;
  const email = `pessoa${counter}@teste.dev`;
  const res = await request(app)
    .post('/auth/register')
    .send({ name, email, password: 'senha-segura-123' });

  if (res.status !== 201) {
    throw new Error(`Falha ao criar usuário de teste: ${JSON.stringify(res.body)}`);
  }
  return {
    token: res.body.token as string,
    user: res.body.user as { id: string; email: string },
    auth: { Authorization: `Bearer ${res.body.token}` },
  };
}

/** Busca uma das categorias padrão do usuário pelo nome. */
export async function getCategory(auth: Record<string, string>, name: string) {
  const res = await request(app).get('/categories').set(auth);
  const category = (res.body as { id: string; name: string; type: string }[]).find(
    (c) => c.name === name,
  );
  if (!category) throw new Error(`Categoria ${name} não encontrada`);
  return category;
}
