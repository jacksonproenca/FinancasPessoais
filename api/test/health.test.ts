import request from 'supertest';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { prisma } from '../src/lib/prisma.js';

// Troca o Prisma de verdade por uma versão falsa: assim o teste não depende do banco
vi.mock('../src/lib/prisma.js', () => ({
  prisma: { $queryRaw: vi.fn() },
}));

afterEach(() => {
  vi.clearAllMocks();
});

describe('GET /health', () => {
  it('responde com status ok', async () => {
    const res = await request(app).get('/health');

    expect(res.status).toBe(200);
    expect(res.body.status).toBe('ok');
  });
});

describe('GET /health/db', () => {
  it('responde 200 quando o banco está acessível', async () => {
    vi.mocked(prisma.$queryRaw).mockResolvedValue([{ '?column?': 1 }]);

    const res = await request(app).get('/health/db');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok', database: 'connected' });
  });

  it('responde 503 quando o banco está fora do ar', async () => {
    vi.mocked(prisma.$queryRaw).mockRejectedValue(new Error('conexão recusada'));

    const res = await request(app).get('/health/db');

    expect(res.status).toBe(503);
    expect(res.body).toEqual({ status: 'error', database: 'unreachable' });
  });
});

describe('rota inexistente', () => {
  it('responde 404 no formato padrão de erro', async () => {
    const res = await request(app).get('/nao-existe');

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ error: 'Rota não encontrada' });
  });
});
