import type { RequestHandler } from 'express';
import { getUserId } from '../../middlewares/authenticate.js';
import { idParamSchema } from '../categories/categories.schemas.js';
import {
  createTransactionSchema,
  exportTransactionsQuerySchema,
  listTransactionsQuerySchema,
  updateTransactionSchema,
} from './transactions.schemas.js';
import * as service from './transactions.service.js';

export const list: RequestHandler = async (req, res) => {
  const query = listTransactionsQuerySchema.parse(req.query);
  res.json(await service.list(getUserId(res), query));
};

export const exportCsv: RequestHandler = async (req, res) => {
  const filters = exportTransactionsQuerySchema.parse(req.query);
  const csv = await service.exportCsv(getUserId(res), filters);
  const fileName = `transacoes${filters.month ? `-${filters.month}` : ''}.csv`;

  res.setHeader('Content-Type', 'text/csv; charset=utf-8');
  res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
  res.send(csv);
};

export const getById: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  res.json(await service.getById(getUserId(res), id));
};

export const create: RequestHandler = async (req, res) => {
  const input = createTransactionSchema.parse(req.body);
  res.status(201).json(await service.create(getUserId(res), input));
};

export const update: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const input = updateTransactionSchema.parse(req.body);
  res.json(await service.update(getUserId(res), id, input));
};

export const remove: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await service.remove(getUserId(res), id);
  res.status(204).end();
};
