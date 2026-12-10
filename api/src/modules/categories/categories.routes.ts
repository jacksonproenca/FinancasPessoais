import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import * as controller from './categories.controller.js';

export const categoriesRouter = Router();

// Todas as rotas de categorias exigem login
categoriesRouter.use(authenticate);

categoriesRouter.get('/', controller.list);
categoriesRouter.post('/', controller.create);
categoriesRouter.put('/:id', controller.update);
categoriesRouter.delete('/:id', controller.remove);
