import { Router } from 'express';
import { z } from 'zod';
import { currentMonth, monthSchema } from '../../lib/month.js';
import { authenticate, getUserId } from '../../middlewares/authenticate.js';
import { getDashboard } from './dashboard.service.js';

// Módulo pequeno, com uma rota só: o "controller" fica aqui mesmo.

const querySchema = z.object({
  month: monthSchema.optional(),
});

export const dashboardRouter = Router();

dashboardRouter.get('/', authenticate, async (req, res) => {
  const { month = currentMonth() } = querySchema.parse(req.query);
  res.json(await getDashboard(getUserId(res), month));
});
