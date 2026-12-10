import { execSync } from 'node:child_process';
import pg from 'pg';
import { TEST_DATABASE_URL } from '../vitest.config.js';

// Roda UMA vez antes de todos os testes:
// 1. cria o banco financas_test, se ainda não existir
// 2. aplica as migrations nele (cria as tabelas)
export default async function setup() {
  const url = new URL(TEST_DATABASE_URL);
  const databaseName = url.pathname.slice(1);

  // Para criar um banco é preciso estar conectado em outro: usamos o "postgres", que sempre existe
  const adminUrl = new URL(TEST_DATABASE_URL);
  adminUrl.pathname = '/postgres';
  adminUrl.search = '';
  const client = new pg.Client({ connectionString: adminUrl.toString() });

  try {
    await client.connect();
  } catch {
    throw new Error(
      'Não foi possível conectar ao PostgreSQL para rodar os testes. ' +
        'Verifique se o Docker Desktop está aberto e rode: npm run db:up',
    );
  }

  const exists = await client.query('SELECT 1 FROM pg_database WHERE datname = $1', [databaseName]);
  if (exists.rowCount === 0) {
    await client.query(`CREATE DATABASE "${databaseName}"`);
  }
  await client.end();

  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: 'ignore',
  });
}
