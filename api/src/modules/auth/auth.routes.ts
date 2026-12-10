import { Router } from 'express';
import { authenticate } from '../../middlewares/authenticate.js';
import { authRateLimit } from '../../middlewares/rate-limit.js';
import * as controller from './auth.controller.js';

export const authRouter = Router();

authRouter.post('/register', authRateLimit, controller.register);
authRouter.post('/login', authRateLimit, controller.login);
authRouter.post('/google', authRateLimit, controller.google);
authRouter.get('/me', authenticate, controller.me);
