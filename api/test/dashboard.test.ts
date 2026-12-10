import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { createUser, getCategory, useCleanDatabase } from './helpers.js';

useCleanDatabase();

describe('GET /dashboard', () => {
  it('resume o mês, agrupa por categoria e monta o histórico', async () => {
    const { auth } = await createUser();
    const salary = await getCategory(auth, 'Salário');
    const food = await getCategory(auth, 'Alimentação');
    const home = await getCategory(auth, 'Moradia');
    const add = (amountCents: number, date: string, categoryId: string) =>
      request(app)
        .post('/transactions')
        .set(auth)
        .send({ description: 'x', amountCents, date, categoryId });

    await add(500000, '2026-12-05', salary.id);
    await add(150000, '2026-12-08', home.id);
    await add(40000, '2026-12-12', food.id);
    await add(20000, '2026-12-20', food.id);
    await add(300000, '2026-11-05', salary.id);
    await add(100000, '2026-11-08', home.id);

    const res = await request(app).get('/dashboard?month=2026-12').set(auth);

    expect(res.status).toBe(200);
    expect(res.body.summary).toEqual({
      incomeCents: 500000,
      expenseCents: 210000,
      balanceCents: 290000,
    });
    expect(res.body.previous).toEqual({
      incomeCents: 300000,
      expenseCents: 100000,
      balanceCents: 200000,
    });
    expect(res.body.expensesByCategory.map((c: { name: string }) => c.name)).toEqual([
      'Moradia',
      'Alimentação',
    ]);
    expect(res.body.expensesByCategory[1].totalCents).toBe(60000);
    expect(res.body.monthly).toHaveLength(6);
    expect(res.body.monthly.at(-1)).toEqual({
      month: '2026-12',
      incomeCents: 500000,
      expenseCents: 210000,
    });
    expect(res.body.monthly.at(-2).month).toBe('2026-11');
    expect(res.body.monthly[0]).toEqual({ month: '2026-07', incomeCents: 0, expenseCents: 0 });
  });

  it('recusa mês em formato inválido', async () => {
    const { auth } = await createUser();

    const res = await request(app).get('/dashboard?month=12-2026').set(auth);

    expect(res.status).toBe(400);
  });
});
