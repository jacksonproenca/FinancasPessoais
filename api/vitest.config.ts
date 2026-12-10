import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    environment: 'node',
    // Valores só para os testes: o banco é simulado (mock), então não precisa existir
    env: {
      DATABASE_URL: 'postgresql://teste:teste@localhost:5432/teste',
    },
  },
});
