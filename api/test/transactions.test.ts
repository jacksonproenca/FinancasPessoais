import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { createUser, getCategory, useCleanDatabase } from './helpers.js';

useCleanDatabase();

async function setup() {
  const { auth } = await createUser();
  const salary = await getCategory(auth, 'Salário');
  const food = await getCategory(auth, 'Alimentação');

  const add = (description: string, amountCents: number, date: string, categoryId: string) =>
    request(app)
      .post('/transactions')
      .set(auth)
      .send({ description, amountCents, date, categoryId });

  return { auth, salary, food, add };
}

describe('transações', () => {
  it('cria uma transação herdando o tipo da categoria', async () => {
    const { food, add } = await setup();

    const res = await add('Mercado', 25050, '2026-12-05', food.id);

    expect(res.status).toBe(201);
    expect(res.body).toMatchObject({
      description: 'Mercado',
      amountCents: 25050,
      date: '2026-12-05',
      type: 'EXPENSE',
      category: { name: 'Alimentação' },
    });
  });

  it('valida valor, data e categoria', async () => {
    const { auth } = await setup();

    const res = await request(app)
      .post('/transactions')
      .set(auth)
      .send({ description: '', amountCents: -5, date: '2026-02-30', categoryId: 'x' });

    expect(res.status).toBe(400);
    const fields = res.body.details.map((d: { path: string[] }) => d.path[0]);
    expect(fields).toEqual(
      expect.arrayContaining(['description', 'amountCents', 'date', 'categoryId']),
    );
  });

  it('lista por mês com totais e paginação', async () => {
    const { auth, salary, food, add } = await setup();
    await add('Salário', 500000, '2026-12-05', salary.id);
    await add('Mercado', 30000, '2026-12-10', food.id);
    await add('Padaria', 2000, '2026-12-11', food.id);
    await add('Mês passado', 9999, '2026-11-30', food.id);

    const res = await request(app).get('/transactions?month=2026-12&pageSize=2').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(3);
    expect(res.body.data).toHaveLength(2);
    // mais recentes primeiro
    expect(res.body.data[0].description).toBe('Padaria');
    expect(res.body.totals).toEqual({ incomeCents: 500000, expenseCents: 32000 });
  });

  it('filtra por tipo e busca na descrição', async () => {
    const { auth, salary, food, add } = await setup();
    await add('Salário', 500000, '2026-12-05', salary.id);
    await add('Mercado do bairro', 30000, '2026-12-10', food.id);

    const byType = await request(app).get('/transactions?type=INCOME').set(auth);
    const bySearch = await request(app).get('/transactions?search=MERCADO').set(auth);

    expect(byType.body.data.map((t: { description: string }) => t.description)).toEqual([
      'Salário',
    ]);
    expect(bySearch.body.total).toBe(1);
  });

  it('edita trocando a categoria e o tipo acompanha', async () => {
    const { auth, salary, food, add } = await setup();
    const created = await add('Reembolso', 5000, '2026-12-05', food.id);

    const res = await request(app)
      .put(`/transactions/${created.body.id}`)
      .set(auth)
      .send({ categoryId: salary.id, amountCents: 6000 });

    expect(res.status).toBe(200);
    expect(res.body).toMatchObject({ type: 'INCOME', amountCents: 6000, description: 'Reembolso' });
  });

  it('exclui uma transação', async () => {
    const { auth, food, add } = await setup();
    const created = await add('Lanche', 1500, '2026-12-05', food.id);

    const removed = await request(app).delete(`/transactions/${created.body.id}`).set(auth);
    const after = await request(app).get(`/transactions/${created.body.id}`).set(auth);

    expect(removed.status).toBe(204);
    expect(after.status).toBe(404);
  });

  it('exporta CSV com separador ponto e vírgula', async () => {
    const { auth, food, add } = await setup();
    await add('Mercado; "promoção"', 12345, '2026-12-05', food.id);

    const res = await request(app).get('/transactions/export.csv?month=2026-12').set(auth);

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toContain('text/csv');
    expect(res.text).toContain('2026-12-05;"Mercado; ""promoção""";"Alimentação";Despesa;-123,45');
  });

  it('isola os dados entre usuários', async () => {
    const alice = await setup();
    const bob = await createUser('Bob');
    const created = await alice.add('Segredo', 100, '2026-12-05', alice.food.id);

    const list = await request(app).get('/transactions').set(bob.auth);
    const get = await request(app).get(`/transactions/${created.body.id}`).set(bob.auth);
    const useOthersCategory = await request(app)
      .post('/transactions')
      .set(bob.auth)
      .send({ description: 'x', amountCents: 1, date: '2026-12-05', categoryId: alice.food.id });

    expect(list.body.total).toBe(0);
    expect(get.status).toBe(404);
    expect(useOthersCategory.status).toBe(404);
  });
});
