# Finanças Pessoais

[![CI](https://github.com/jacksonproenca/FinancasPessoais/actions/workflows/ci.yml/badge.svg)](https://github.com/jacksonproenca/FinancasPessoais/actions/workflows/ci.yml)

App web full stack para registrar receitas e despesas, organizar por categorias e acompanhar o saldo do mês em um dashboard com gráficos.

**🌐 [Acessar o app](https://financas-pessoais-bay.vercel.app)** · **📖 [Documentação da API](https://financas-api-qr2z.onrender.com/docs)**

> A API está no plano gratuito do Render: o primeiro acesso depois de um tempo parado pode levar uns 50 segundos.

![Dashboard com resumo do mês, gráfico de receitas e despesas e gastos por categoria](docs/dashboard.png)

## Funcionalidades

- **Conta de usuário:** cadastro e login com senha criptografada (bcrypt) e token JWT
- **Login com Google:** botão oficial "Continuar com o Google". O token é conferido com o Google pela API, e uma conta já existente com o mesmo e-mail é ligada automaticamente
- **Categorias:** criar, editar e excluir, com cor e tipo (receita ou despesa). Toda conta nova já começa com 10 categorias prontas
- **Transações:** criar, editar e excluir, com filtros por mês, tipo, categoria e busca pela descrição, além de paginação
- **Dashboard:** receitas, despesas e saldo do mês comparados ao mês anterior, gráfico dos últimos 6 meses e gastos por categoria
- **Exportação em CSV**, que abre direto no Excel
- **Layout responsivo**, que funciona no celular
- **Documentação interativa da API** com Swagger, em `/docs`

<img src="docs/transacoes-celular.png" alt="Lista de transações no celular" width="260">

## Stack

| Camada    | Tecnologias                                                       |
| --------- | ----------------------------------------------------------------- |
| Front-end | React 19, React Router, Vite, TypeScript, Tailwind CSS, Recharts  |
| Back-end  | Node.js, Express 5, TypeScript, Zod, JWT, Google Sign-In, Swagger |
| Banco     | PostgreSQL 17, Prisma ORM 7                                       |
| Testes    | Vitest, Supertest (testes de integração com banco real)           |
| Infra     | Docker Compose, GitHub Actions, Render (API), Vercel (front)      |

## Estrutura

```
financas-pessoais/
├── api/                      # API REST (Express + Prisma)
│   ├── prisma/               # schema, migrations e seed
│   ├── src/
│   │   ├── docs/             # especificação OpenAPI (Swagger)
│   │   ├── lib/              # Prisma, JWT, datas e utilitários
│   │   ├── middlewares/      # autenticação, rate limit e erros
│   │   ├── modules/          # uma pasta por funcionalidade:
│   │   │   ├── auth/         #   *.schemas.ts    → validação (Zod)
│   │   │   ├── categories/   #   *.service.ts    → regras de negócio
│   │   │   ├── transactions/ #   *.controller.ts → recebe e responde HTTP
│   │   │   └── dashboard/    #   *.routes.ts     → liga URL ao controller
│   │   ├── env.ts            # validação das variáveis de ambiente
│   │   └── app.ts            # monta o Express
│   └── test/                 # testes de integração
├── web/                      # front-end (React + Vite)
│   └── src/
│       ├── auth/             # contexto de login (quem está logado)
│       ├── components/       # componentes reutilizáveis e gráficos
│       ├── lib/              # cliente da API, dinheiro, datas, tipos
│       └── pages/            # uma tela por arquivo
├── .github/workflows/ci.yml  # CI: lint, tipos, testes e build a cada push
├── docker-compose.yml        # PostgreSQL local
└── render.yaml               # deploy da API e do banco no Render
```

## Como rodar localmente

Pré-requisitos: [Node.js 22+](https://nodejs.org) e [Docker Desktop](https://www.docker.com/products/docker-desktop/) aberto.

```bash
# 1. Instalar as dependências (também gera o cliente Prisma)
npm install

# 2. Criar o arquivo de ambiente da API
cp api/.env.example api/.env        # no PowerShell: copy api\.env.example api\.env

# 3. Subir o PostgreSQL
npm run db:up

# 4. Criar as tabelas e popular com dados de exemplo
npm run db:migrate -w api
npm run db:seed -w api

# 5. Rodar API e front juntos
npm run dev
```

- Front: http://localhost:5173
- API: http://localhost:3333/health
- Documentação da API: http://localhost:3333/docs

Usuário de demonstração criado pelo seed: `demo@financas.dev` / `demo1234`.

## Scripts úteis

| Comando                    | O que faz                                    |
| -------------------------- | -------------------------------------------- |
| `npm run dev`              | API e front em modo desenvolvimento          |
| `npm test`                 | Testes da API e do front (precisa do Docker) |
| `npm run typecheck`        | Checa os tipos do TypeScript                 |
| `npm run lint`             | Procura problemas no código do front         |
| `npm run build`            | Build da API e do front                      |
| `npm run format`           | Formata o código com Prettier                |
| `npm run db:studio -w api` | Abre o Prisma Studio para ver o banco        |

## Testes

Os testes da API são **de integração**: fazem requisições HTTP de verdade para a API, e ela conversa com um PostgreSQL de verdade. Eles usam um banco separado (`financas_test`), criado automaticamente, então **nunca apagam seus dados de desenvolvimento**.

Cobrem cadastro e login, permissões (um usuário nunca acessa os dados de outro), CRUD de categorias e transações, filtros, exportação CSV e os cálculos do dashboard. No front, os testes cobrem a conversão de valores em dinheiro e de datas.

## Deploy

### 1. Banco no Neon e API no Render

Antes, crie um projeto no [Neon](https://neon.com), clique em **Connect** e copie o endereço de **conexão direta** (sem `-pooler`).

1. Crie uma conta em [render.com](https://render.com) entrando com o GitHub.
2. Clique em **New + → Blueprint** e escolha o repositório `FinancasPessoais`. O Render lê o [render.yaml](render.yaml) e cria a API.
3. Em `DATABASE_URL`, cole o endereço do Neon. Ele também vai pedir o valor de `CORS_ORIGIN`. Por enquanto, coloque `https://exemplo.com`; você troca no passo 3.
4. Quando terminar, anote a URL da API (algo como `https://financas-api.onrender.com`) e teste: `<url>/health`.

> No plano gratuito, a API "dorme" depois de 15 minutos sem uso e demora uns 50 segundos para acordar. A cada deploy, as tabelas são atualizadas e a conta de demonstração é recriada. As outras contas não são alteradas.

### 2. Front na Vercel

1. Em [vercel.com](https://vercel.com), clique em **Add New → Project** e importe o repositório.
2. Em **Root Directory**, escolha `web`.
3. Em **Environment Variables**, adicione `VITE_API_URL` com a URL da API do passo 1.
4. Clique em **Deploy** e anote a URL do front (ex.: `https://financas-pessoais.vercel.app`).

### 3. Login com Google (opcional)

1. No [Google Cloud Console](https://console.cloud.google.com), crie um projeto e configure a **tela de consentimento OAuth** (tipo _Externo_).
2. Em **Clientes**, crie um cliente do tipo **Aplicativo da Web** e adicione em **Origens JavaScript autorizadas**: `http://localhost`, `http://localhost:5173` e a URL do front na Vercel.
3. Copie o **Client ID** (ele não é secreto) e coloque em:
   - `GOOGLE_CLIENT_ID` no `api/.env` e no Render;
   - `VITE_GOOGLE_CLIENT_ID` no `web/.env` e na Vercel (depois faça um novo deploy do front).

Sem essas variáveis, o botão do Google simplesmente não aparece e o login por e-mail continua funcionando.

### 4. Ligar um ao outro

No Render, abra a API → **Environment** e troque `CORS_ORIGIN` pela URL do front na Vercel. Para aceitar mais de um endereço, separe-os por vírgula.

## Decisões técnicas

- **Valores em centavos (inteiro):** evita erros de arredondamento de ponto flutuante com dinheiro.
- **O tipo vem da categoria:** a transação não recebe "receita/despesa" do usuário. Ela herda o tipo da categoria, então não existe despesa numa categoria de receita.
- **Camadas na API (schema → service → controller → routes):** cada arquivo tem uma responsabilidade, e as regras de negócio não dependem do HTTP.
- **Todas as consultas filtram por `userId`:** um usuário nunca vê nem altera dados de outro, e há testes garantindo isso.
- **Login com Google conferido no servidor:** a API valida a assinatura do token com as chaves públicas do Google e só aceita e-mails verificados pelo Google. Isso impede que alguém entre na conta de outra pessoa.
- **Mesma mensagem para e-mail inexistente e senha errada:** não revela quais e-mails estão cadastrados.
- **Rate limit no login e no cadastro:** no máximo 10 tentativas com erro a cada 15 minutos por IP.
- **Variáveis de ambiente validadas na inicialização** (`api/src/env.ts`): se faltar algo no `.env`, a API avisa na hora com uma mensagem clara.
- **Erros em formato padrão:** toda resposta de erro da API segue `{ "error": "mensagem" }`.
- **Gráficos acessíveis:** o par de cores azul/laranja continua distinguível para daltônicos, os valores têm sinal (+/−) além de cor, e o gráfico pode ser visto também como tabela.
- **Monorepo com npm workspaces:** front e API no mesmo repositório, com um único `npm install`.

## Roadmap

- [x] Semana 1: base do projeto
- [x] Semana 2: cadastro, login e JWT
- [x] Semana 3: CRUD de categorias e transações
- [x] Semana 4: dashboard com gráficos
- [x] Semana 5: testes, CI e documentação Swagger
- [x] Semana 6: extras (exportação CSV, busca, layout responsivo) e configuração de deploy
