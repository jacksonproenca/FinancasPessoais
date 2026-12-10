import type { RequestHandler } from 'express';
import { getUserId } from '../../middlewares/authenticate.js';
import {
  createCategorySchema,
  idParamSchema,
  listCategoriesQuerySchema,
  updateCategorySchema,
} from './categories.schemas.js';
import * as service from './categories.service.js';

export const list: RequestHandler = async (req, res) => {
  const { type } = listCategoriesQuerySchema.parse(req.query);
  res.json(await service.list(getUserId(res), type));
};

export const create: RequestHandler = async (req, res) => {
  const input = createCategorySchema.parse(req.body);
  res.status(201).json(await service.create(getUserId(res), input));
};

export const update: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  const input = updateCategorySchema.parse(req.body);
  res.json(await service.update(getUserId(res), id, input));
};

export const remove: RequestHandler = async (req, res) => {
  const { id } = idParamSchema.parse(req.params);
  await service.remove(getUserId(res), id);
  res.status(204).end();
};
