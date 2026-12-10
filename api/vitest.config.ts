import { defineConfig } from 'vitest/config';

// Os testes usam um banco SEPARADO (financas_test), para nunca apagar
// os dados que você usa no desenvolvimento. No CI, TEST_DATABASE_URL vem do GitHub Actions.
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://financas:financas@localhost:5432/financas_test?schema=public';

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: TEST_DATABASE_URL,
      JWT_SECRET: 'chave-usada-somente-nos-testes-automatizados-123',
      GOOGLE_CLIENT_ID: 'id-falso-para-testes.apps.googleusercontent.com',
    },
    // Cria o banco de teste e aplica as migrations uma vez, antes de tudo
    globalSetup: ['./test/global-setup.ts'],
    // Os arquivos de teste compartilham o mesmo banco, então rodam um de cada vez
    fileParallelism: false,
  },
});
