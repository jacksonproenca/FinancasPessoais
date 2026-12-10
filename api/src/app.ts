import cors from 'cors';
import express from 'express';
import helmet from 'helmet';
import { env } from './env.js';
import { errorHandler, notFound } from './middlewares/error-handler.js';
import { healthRouter } from './routes/health.js';

export const app = express();

// Cabeçalhos HTTP de segurança (ex.: impede que a API seja aberta dentro de um iframe)
app.use(helmet());
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());

app.use('/health', healthRouter);

app.use(notFound);
app.use(errorHandler);
