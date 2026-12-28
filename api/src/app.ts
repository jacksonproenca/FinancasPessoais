import cors from 'cors';
import express from 'express';
import helmetImport, { contentSecurityPolicy, type HelmetOptions } from 'helmet';
import swaggerUi from 'swagger-ui-express';
import { openApiSpec } from './docs/openapi.js';
import { env } from './env.js';
import { errorHandler, notFound } from './middlewares/error-handler.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { categoriesRouter } from './modules/categories/categories.routes.js';
import { dashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { transactionsRouter } from './modules/transactions/transactions.routes.js';
import { healthRouter } from './routes/health.js';

// O helmet publica dois arquivos de tipos (ESM e CommonJS). O tsc do projeto usa o de ESM,
// mas o build da Vercel lê o de CommonJS, em que a função fica em `.default`.
// Pegar `.default` quando existir funciona nos dois casos, no tipo e na execução.
type Helmet = (options?: Readonly<HelmetOptions>) => ReturnType<typeof contentSecurityPolicy>;
const helmetModule = helmetImport as unknown as Helmet & { default?: Helmet };
const helmet: Helmet = helmetModule.default ?? helmetModule;

export const app = express();

// Em produção a API fica atrás de um proxy (Render, Railway...). Isso faz o Express
// enxergar o IP real do usuário, que o rate limit usa para contar as tentativas.
if (env.NODE_ENV === 'production') {
  app.set('trust proxy', 1);
}

// Documentação interativa. Fica antes do helmet "completo" porque a página do Swagger
// usa scripts e estilos que a política de segurança padrão (CSP) bloquearia.
app.get('/docs.json', (_req, res) => {
  res.json(openApiSpec);
});
app.use(
  '/docs',
  helmet({ contentSecurityPolicy: false }),
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec, { customSiteTitle: 'Finanças Pessoais API' }),
);

// Cabeçalhos HTTP de segurança (ex.: impede que a API seja aberta dentro de um iframe)
app.use(helmet());
// CORS_ORIGIN aceita mais de um endereço separado por vírgula
app.use(cors({ origin: env.CORS_ORIGIN.split(',').map((origin) => origin.trim()) }));
app.use(express.json());

app.use('/health', healthRouter);
app.use('/auth', authRouter);
app.use('/categories', categoriesRouter);
app.use('/transactions', transactionsRouter);
app.use('/dashboard', dashboardRouter);

app.use(notFound);
app.use(errorHandler);

// A Vercel usa o export default como a função que atende as requisições
export default app;
