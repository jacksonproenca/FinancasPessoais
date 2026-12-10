import type { RequestHandler } from 'express';
import { getUserId } from '../../middlewares/authenticate.js';
import { googleLoginSchema, loginSchema, registerSchema } from './auth.schemas.js';
import * as authService from './auth.service.js';

// O controller é a "ponte" entre o HTTP e o service:
// lê e valida a requisição, chama o service e monta a resposta.

export const register: RequestHandler = async (req, res) => {
  const input = registerSchema.parse(req.body);
  res.status(201).json(await authService.register(input));
};

export const login: RequestHandler = async (req, res) => {
  const input = loginSchema.parse(req.body);
  res.json(await authService.login(input));
};

export const google: RequestHandler = async (req, res) => {
  const { credential } = googleLoginSchema.parse(req.body);
  res.json(await authService.loginWithGoogle(credential));
};

export const me: RequestHandler = async (_req, res) => {
  res.json(await authService.getProfile(getUserId(res)));
};
