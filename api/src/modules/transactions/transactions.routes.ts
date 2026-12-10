import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import * as controller from './transactions.controller.js';

export const transactionsRouter = Router();

transactionsRouter.use(authenticate);

transactionsRouter.get('/', controller.list);
// Precisa vir antes de "/:id", senão o Express acharia que "export.csv" é um id
transactionsRouter.get('/export.csv', controller.exportCsv);
transactionsRouter.get('/:id', controller.getById);
transactionsRouter.post('/', controller.create);
transactionsRouter.put('/:id', controller.update);
transactionsRouter.delete('/:id', controller.remove);
