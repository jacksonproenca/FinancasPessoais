import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { createUser, useCleanDatabase } from './helpers.js';

useCleanDatabase();

const newUser = { name: 'Maria Silva', email: 'Maria@Exemplo.com ', password: 'senha-segura-123' };

describe('POST /auth/register', () => {
  it('cria a conta, devolve um token e não expõe a senha', async () => {
    const res = await request(app).post('/auth/register').send(newUser);

    expect(res.status).toBe(201);
    expect(res.body.token).toEqual(expect.any(String));
    // e-mail sai normalizado (sem espaços e em minúsculas)
    expect(res.body.user).toMatchObject({ name: 'Maria Silva', email: 'maria@exemplo.com' });
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  it('cria as 10 categorias padrão para o novo usuário', async () => {
    const { auth } = await createUser();

    const res = await request(app).get('/categories').set(auth);

    expect(res.body).toHaveLength(10);
  });

  it('recusa e-mail já cadastrado com 409', async () => {
    await request(app).post('/auth/register').send(newUser);

    const res = await request(app).post('/auth/register').send(newUser);

    expect(res.status).toBe(409);
    expect(res.body.error).toBe('Este e-mail já está cadastrado');
  });

  it('valida os campos com 400', async () => {
    const res = await request(app)
      .post('/auth/register')
      .send({ name: 'A', email: 'nao-e-email', password: '123' });

    expect(res.status).toBe(400);
    const fields = res.body.details.map((d: { path: string[] }) => d.path[0]);
    expect(fields).toEqual(expect.arrayContaining(['name', 'email', 'password']));
  });
});

describe('POST /auth/login', () => {
  it('faz login com e-mail e senha corretos', async () => {
    await request(app).post('/auth/register').send(newUser);

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@exemplo.com', password: newUser.password });

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
  });

  it('recusa senha errada com a mesma mensagem de e-mail inexistente', async () => {
    await request(app).post('/auth/register').send(newUser);

    const wrongPassword = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@exemplo.com', password: 'senha-errada' });
    const unknownEmail = await request(app)
      .post('/auth/login')
      .send({ email: 'ninguem@exemplo.com', password: 'qualquer' });

    expect(wrongPassword.status).toBe(401);
    expect(unknownEmail.status).toBe(401);
    expect(wrongPassword.body.error).toBe(unknownEmail.body.error);
  });
});

describe('GET /auth/me', () => {
  it('devolve o usuário dono do token', async () => {
    const { auth, user } = await createUser('João');

    const res = await request(app).get('/auth/me').set(auth);

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ id: user.id, name: 'João' });
  });

  it('recusa requisição sem token', async () => {
    const res = await request(app).get('/auth/me');

    expect(res.status).toBe(401);
  });

  it('recusa token inválido', async () => {
    const res = await request(app).get('/auth/me').set({ Authorization: 'Bearer abc.def.ghi' });

    expect(res.status).toBe(401);
  });
});
