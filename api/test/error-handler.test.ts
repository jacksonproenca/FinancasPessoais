import express from 'express';
import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { AppError, errorHandler } from '../src/middlewares/error-handler.js';

// Um app pequeno, só para o teste, com rotas que lançam cada tipo de erro
function buildApp() {
  const app = express();
  app.get('/app-error', () => {
    throw new AppError('Saldo insuficiente', 422);
  });
  app.get('/zod-error', () => {
    z.object({ email: z.email() }).parse({ email: 'invalido' });
  });
  app.get('/erro-inesperado', () => {
    throw new Error('algo quebrou');
  });
  app.use(errorHandler);
  return app;
}

describe('errorHandler', () => {
  const app = buildApp();

  it('usa o status e a mensagem de um AppError', async () => {
    const res = await request(app).get('/app-error');

    expect(res.status).toBe(422);
    expect(res.body).toEqual({ error: 'Saldo insuficiente' });
  });

  it('responde 400 com detalhes quando a validação do Zod falha', async () => {
    const res = await request(app).get('/zod-error');

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Dados inválidos');
    expect(res.body.details[0].path).toEqual(['email']);
  });

  it('responde 500 sem expor detalhes em erros inesperados', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});

    const res = await request(app).get('/erro-inesperado');

    expect(res.status).toBe(500);
    expect(res.body).toEqual({ error: 'Erro interno do servidor' });
    consoleError.mockRestore();
  });
});
