import { z } from 'zod';
import { googleLoginSchema, loginSchema, registerSchema } from '../modules/auth/auth.schemas.js';
import {
  createCategorySchema,
  updateCategorySchema,
} from '../modules/categories/categories.schemas.js';
import {
  createTransactionSchema,
  updateTransactionSchema,
} from '../modules/transactions/transactions.schemas.js';

// Especificação OpenAPI: um "manual" da API em formato padrão.
// O Swagger UI lê este objeto e monta a página interativa em /docs.

/** Converte um schema do Zod em JSON Schema (o formato que o OpenAPI entende). */
const body = (schema: z.ZodType) => ({
  required: true,
  content: { 'application/json': { schema: z.toJSONSchema(schema, { io: 'input' }) } },
});

const json = (ref: string, description = 'Sucesso') => ({
  description,
  content: { 'application/json': { schema: { $ref: `#/components/schemas/${ref}` } } },
});

const error = (description: string) => json('Error', description);

const idParam = {
  name: 'id',
  in: 'path',
  required: true,
  schema: { type: 'string', format: 'uuid' },
};
const monthQuery = {
  name: 'month',
  in: 'query',
  schema: { type: 'string', example: '2026-12' },
  description: 'Mês no formato AAAA-MM',
};
const typeQuery = {
  name: 'type',
  in: 'query',
  schema: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
};
const filterQueries = [
  monthQuery,
  typeQuery,
  { name: 'categoryId', in: 'query', schema: { type: 'string', format: 'uuid' } },
  { name: 'search', in: 'query', schema: { type: 'string' }, description: 'Busca na descrição' },
];

const secured = { security: [{ bearerAuth: [] }] };
const unauthorized = { 401: error('Token ausente, inválido ou expirado') };

const money = { type: 'integer', description: 'Valor em centavos (R$ 12,34 = 1234)' };
const totals = {
  type: 'object',
  properties: { incomeCents: money, expenseCents: money, balanceCents: money },
};
const categoryTotal = {
  type: 'object',
  properties: {
    categoryId: { type: 'string', format: 'uuid' },
    name: { type: 'string' },
    color: { type: 'string' },
    type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
    totalCents: money,
  },
};

export const openApiSpec = {
  openapi: '3.1.0',
  info: {
    title: 'Finanças Pessoais API',
    version: '1.0.0',
    description:
      'API para registrar receitas e despesas. Para testar as rotas protegidas: faça login em ' +
      '`POST /auth/login`, copie o `token` e clique em **Authorize** no topo da página.',
  },
  tags: [
    { name: 'Auth', description: 'Cadastro e login' },
    { name: 'Categorias' },
    { name: 'Transações' },
    { name: 'Dashboard' },
    { name: 'Saúde', description: 'Verifica se a API e o banco estão no ar' },
  ],
  components: {
    securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } },
    schemas: {
      Error: {
        type: 'object',
        properties: { error: { type: 'string' }, details: { type: 'array', items: {} } },
        required: ['error'],
      },
      User: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          email: { type: 'string', format: 'email' },
          createdAt: { type: 'string', format: 'date-time' },
        },
      },
      AuthResponse: {
        type: 'object',
        properties: { token: { type: 'string' }, user: { $ref: '#/components/schemas/User' } },
      },
      Category: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          name: { type: 'string' },
          color: { type: 'string', example: '#16a34a' },
          type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
          transactionCount: { type: 'integer' },
        },
      },
      Transaction: {
        type: 'object',
        properties: {
          id: { type: 'string', format: 'uuid' },
          description: { type: 'string' },
          amountCents: money,
          date: { type: 'string', format: 'date', example: '2026-12-05' },
          type: { type: 'string', enum: ['INCOME', 'EXPENSE'] },
          categoryId: { type: 'string', format: 'uuid' },
          category: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              color: { type: 'string' },
            },
          },
          createdAt: { type: 'string', format: 'date-time' },
          updatedAt: { type: 'string', format: 'date-time' },
        },
      },
      TransactionList: {
        type: 'object',
        properties: {
          data: { type: 'array', items: { $ref: '#/components/schemas/Transaction' } },
          total: { type: 'integer' },
          page: { type: 'integer' },
          pageSize: { type: 'integer' },
          totals: {
            type: 'object',
            properties: { incomeCents: money, expenseCents: money },
          },
        },
      },
      Dashboard: {
        type: 'object',
        properties: {
          month: { type: 'string', example: '2026-12' },
          summary: totals,
          previous: totals,
          expensesByCategory: { type: 'array', items: categoryTotal },
          incomesByCategory: { type: 'array', items: categoryTotal },
          monthly: {
            type: 'array',
            items: {
              type: 'object',
              properties: { month: { type: 'string' }, incomeCents: money, expenseCents: money },
            },
          },
        },
      },
    },
  },
  paths: {
    '/auth/register': {
      post: {
        tags: ['Auth'],
        summary: 'Cria uma conta (já com as categorias padrão)',
        requestBody: body(registerSchema),
        responses: {
          201: json('AuthResponse', 'Conta criada'),
          400: error('Dados inválidos'),
          409: error('E-mail já cadastrado'),
          429: error('Muitas tentativas'),
        },
      },
    },
    '/auth/login': {
      post: {
        tags: ['Auth'],
        summary: 'Faz login e devolve um token JWT',
        requestBody: body(loginSchema),
        responses: {
          200: json('AuthResponse'),
          401: error('E-mail ou senha inválidos'),
          429: error('Muitas tentativas'),
        },
      },
    },
    '/auth/google': {
      post: {
        tags: ['Auth'],
        summary: 'Login com Google (cria a conta no primeiro acesso)',
        description:
          'Recebe a credential entregue pelo botão do Google Identity Services. A API confere o token com o Google antes de aceitar.',
        requestBody: body(googleLoginSchema),
        responses: {
          200: json('AuthResponse'),
          401: error('Token do Google inválido ou e-mail não verificado'),
          503: error('Login com Google não configurado'),
        },
      },
    },
    '/auth/me': {
      get: {
        tags: ['Auth'],
        summary: 'Dados do usuário logado',
        ...secured,
        responses: { 200: json('User'), ...unauthorized },
      },
    },
    '/categories': {
      get: {
        tags: ['Categorias'],
        summary: 'Lista as categorias',
        ...secured,
        parameters: [typeQuery],
        responses: {
          200: {
            description: 'Sucesso',
            content: {
              'application/json': {
                schema: { type: 'array', items: { $ref: '#/components/schemas/Category' } },
              },
            },
          },
          ...unauthorized,
        },
      },
      post: {
        tags: ['Categorias'],
        summary: 'Cria uma categoria',
        ...secured,
        requestBody: body(createCategorySchema),
        responses: {
          201: json('Category', 'Criada'),
          400: error('Dados inválidos'),
          409: error('Nome repetido'),
          ...unauthorized,
        },
      },
    },
    '/categories/{id}': {
      put: {
        tags: ['Categorias'],
        summary: 'Edita uma categoria',
        ...secured,
        parameters: [idParam],
        requestBody: body(updateCategorySchema),
        responses: {
          200: json('Category'),
          404: error('Não encontrada'),
          409: error('Nome repetido ou troca de tipo com transações'),
          ...unauthorized,
        },
      },
      delete: {
        tags: ['Categorias'],
        summary: 'Exclui uma categoria sem transações',
        ...secured,
        parameters: [idParam],
        responses: {
          204: { description: 'Excluída' },
          404: error('Não encontrada'),
          409: error('Categoria possui transações'),
          ...unauthorized,
        },
      },
    },
    '/transactions': {
      get: {
        tags: ['Transações'],
        summary: 'Lista transações com filtros e paginação',
        ...secured,
        parameters: [
          ...filterQueries,
          { name: 'page', in: 'query', schema: { type: 'integer', default: 1 } },
          { name: 'pageSize', in: 'query', schema: { type: 'integer', default: 20, maximum: 100 } },
        ],
        responses: { 200: json('TransactionList'), ...unauthorized },
      },
      post: {
        tags: ['Transações'],
        summary: 'Cria uma transação (o tipo vem da categoria)',
        ...secured,
        requestBody: body(createTransactionSchema),
        responses: {
          201: json('Transaction', 'Criada'),
          400: error('Dados inválidos'),
          404: error('Categoria não encontrada'),
          ...unauthorized,
        },
      },
    },
    '/transactions/export.csv': {
      get: {
        tags: ['Transações'],
        summary: 'Exporta as transações filtradas em CSV (abre no Excel)',
        ...secured,
        parameters: filterQueries,
        responses: {
          200: {
            description: 'Arquivo CSV',
            content: { 'text/csv': { schema: { type: 'string' } } },
          },
          ...unauthorized,
        },
      },
    },
    '/transactions/{id}': {
      get: {
        tags: ['Transações'],
        summary: 'Busca uma transação',
        ...secured,
        parameters: [idParam],
        responses: { 200: json('Transaction'), 404: error('Não encontrada'), ...unauthorized },
      },
      put: {
        tags: ['Transações'],
        summary: 'Edita uma transação',
        ...secured,
        parameters: [idParam],
        requestBody: body(updateTransactionSchema),
        responses: { 200: json('Transaction'), 404: error('Não encontrada'), ...unauthorized },
      },
      delete: {
        tags: ['Transações'],
        summary: 'Exclui uma transação',
        ...secured,
        parameters: [idParam],
        responses: {
          204: { description: 'Excluída' },
          404: error('Não encontrada'),
          ...unauthorized,
        },
      },
    },
    '/dashboard': {
      get: {
        tags: ['Dashboard'],
        summary: 'Resumo do mês, gastos por categoria e histórico de 6 meses',
        ...secured,
        parameters: [monthQuery],
        responses: { 200: json('Dashboard'), ...unauthorized },
      },
    },
    '/health': {
      get: {
        tags: ['Saúde'],
        summary: 'A API está no ar?',
        responses: { 200: { description: 'ok' } },
      },
    },
    '/health/db': {
      get: {
        tags: ['Saúde'],
        summary: 'A API consegue falar com o banco?',
        responses: { 200: { description: 'ok' }, 503: { description: 'Banco fora do ar' } },
      },
    },
  },
};
