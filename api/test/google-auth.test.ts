import request from 'supertest';
import { describe, expect, it, vi } from 'vitest';
import { app } from '../src/app.js';
import { verifyGoogleToken, type GoogleProfile } from '../src/lib/google.js';
import { useCleanDatabase } from './helpers.js';

// Os testes não falam com o Google de verdade: trocamos a verificação do token
// por uma versão simulada, que devolve o perfil que cada teste escolher.
vi.mock('../src/lib/google.js', () => ({ verifyGoogleToken: vi.fn() }));

useCleanDatabase();

const maria: GoogleProfile = {
  googleId: 'google-123',
  email: 'maria@gmail.com',
  emailVerified: true,
  name: 'Maria Google',
};

function googleReturns(profile: GoogleProfile | null) {
  vi.mocked(verifyGoogleToken).mockResolvedValue(profile);
}

const loginWithGoogle = () =>
  request(app).post('/auth/google').send({ credential: 'token-do-google' });

describe('POST /auth/google', () => {
  it('cria a conta no primeiro acesso, já com as categorias padrão', async () => {
    googleReturns(maria);

    const res = await loginWithGoogle();

    expect(res.status).toBe(200);
    expect(res.body.token).toEqual(expect.any(String));
    expect(res.body.user).toMatchObject({ name: 'Maria Google', email: 'maria@gmail.com' });

    const categories = await request(app)
      .get('/categories')
      .set({ Authorization: `Bearer ${res.body.token}` });
    expect(categories.body).toHaveLength(10);
  });

  it('no segundo acesso entra na mesma conta', async () => {
    googleReturns(maria);

    const first = await loginWithGoogle();
    const second = await loginWithGoogle();

    expect(second.body.user.id).toBe(first.body.user.id);
  });

  it('liga o Google a uma conta que já existia com o mesmo e-mail', async () => {
    const register = await request(app)
      .post('/auth/register')
      .send({ name: 'Maria', email: 'maria@gmail.com', password: 'senha-segura-123' });
    googleReturns(maria);

    const res = await loginWithGoogle();

    expect(res.body.user.id).toBe(register.body.user.id);
    // e a senha continua funcionando
    const withPassword = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@gmail.com', password: 'senha-segura-123' });
    expect(withPassword.status).toBe(200);
  });

  it('recusa token que o Google não confirmou', async () => {
    googleReturns(null);

    const res = await loginWithGoogle();

    expect(res.status).toBe(401);
  });

  it('recusa e-mail não verificado pelo Google (protege contas existentes)', async () => {
    await request(app)
      .post('/auth/register')
      .send({ name: 'Vítima', email: 'maria@gmail.com', password: 'senha-segura-123' });
    googleReturns({ ...maria, emailVerified: false });

    const res = await loginWithGoogle();

    expect(res.status).toBe(401);
  });

  it('quem só usa Google não consegue entrar por senha', async () => {
    googleReturns(maria);
    await loginWithGoogle();

    const res = await request(app)
      .post('/auth/login')
      .send({ email: 'maria@gmail.com', password: 'qualquer-coisa' });

    expect(res.status).toBe(401);
  });

  it('exige o campo credential', async () => {
    const res = await request(app).post('/auth/google').send({});

    expect(res.status).toBe(400);
  });
});
