import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { app } from '../src/app.js';
import { createUser, getCategory, useCleanDatabase } from './helpers.js';

useCleanDatabase();

describe('categorias', () => {
  it('cria, edita e exclui uma categoria', async () => {
    const { auth } = await createUser();

    const created = await request(app)
      .post('/categories')
      .set(auth)
      .send({ name: 'Pets', color: '#a855f7', type: 'EXPENSE' });
    expect(created.status).toBe(201);
    expect(created.body).toMatchObject({ name: 'Pets', transactionCount: 0 });

    const updated = await request(app)
      .put(`/categories/${created.body.id}`)
      .set(auth)
      .send({ name: 'Animais' });
    expect(updated.status).toBe(200);
    expect(updated.body.name).toBe('Animais');

    const removed = await request(app).delete(`/categories/${created.body.id}`).set(auth);
    expect(removed.status).toBe(204);
  });

  it('filtra por tipo', async () => {
    const { auth } = await createUser();

    const res = await request(app).get('/categories?type=INCOME').set(auth);

    expect(res.body).toHaveLength(3);
    expect(res.body.every((c: { type: string }) => c.type === 'INCOME')).toBe(true);
  });

  it('não permite nomes repetidos (ignorando maiúsculas)', async () => {
    const { auth } = await createUser();

    const res = await request(app)
      .post('/categories')
      .set(auth)
      .send({ name: 'moradia', type: 'EXPENSE' });

    expect(res.status).toBe(409);
  });

  it('não exclui categoria que tem transações', async () => {
    const { auth } = await createUser();
    const category = await getCategory(auth, 'Lazer');
    await request(app)
      .post('/transactions')
      .set(auth)
      .send({
        description: 'Show',
        amountCents: 15000,
        date: '2026-12-01',
        categoryId: category.id,
      });

    const res = await request(app).delete(`/categories/${category.id}`).set(auth);

    expect(res.status).toBe(409);
  });

  it('não deixa um usuário mexer na categoria de outro', async () => {
    const alice = await createUser('Alice');
    const bob = await createUser('Bob');
    const aliceCategory = await getCategory(alice.auth, 'Lazer');

    const edit = await request(app)
      .put(`/categories/${aliceCategory.id}`)
      .set(bob.auth)
      .send({ name: 'Invadido' });
    const remove = await request(app).delete(`/categories/${aliceCategory.id}`).set(bob.auth);

    expect(edit.status).toBe(404);
    expect(remove.status).toBe(404);
  });
});
