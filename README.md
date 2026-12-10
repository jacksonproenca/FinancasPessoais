# Finanças Pessoais

App web full stack para registrar receitas e despesas, organizar por categorias e acompanhar o saldo do mês em um dashboard com gráficos.

> 🚧 Em desenvolvimento. Semana 1 de 6: base do projeto (monorepo, banco, API e front no ar).

## Stack

| Camada    | Tecnologias                                 |
| --------- | ------------------------------------------- |
| Front-end | React 19, Vite, TypeScript, Tailwind CSS    |
| Back-end  | Node.js, Express 5, TypeScript, Zod         |
| Banco     | PostgreSQL 17, Prisma ORM 7                 |
| Testes    | Vitest, Supertest                           |
| Infra     | Docker Compose (GitHub Actions na semana 5) |

## Estrutura

```
financas-pessoais/
├── api/                 # API REST (Express + Prisma)
│   ├── prisma/          # schema, seed e migrations (geradas no passo 4)
│   ├── src/
│   │   ├── lib/         # cliente Prisma e utilitários
│   │   ├── middlewares/ # tratamento de erros
│   │   └── routes/      # rotas da API
│   └── test/            # testes de integração
├── web/                 # front-end (React + Vite)
└── docker-compose.yml   # PostgreSQL local
```

## Como rodar localmente

Pré-requisitos: [Node.js 22+](https://nodejs.org) e [Docker Desktop](https://www.docker.com/products/docker-desktop/).

```bash
# 1. Instalar as dependências (também gera o cliente Prisma)
npm install

# 2. Criar o arquivo de ambiente da API
cp api/.env.example api/.env        # no PowerShell: copy api\.env.example api\.env

# 3. Subir o PostgreSQL
npm run db:up

# 4. Criar as tabelas e popular com dados de exemplo
npm run db:migrate -w api -- --name init
npm run db:seed -w api

# 5. Rodar API e front juntos
npm run dev
```

- Front: http://localhost:5173
- API: http://localhost:3333/health

Usuário de demonstração criado pelo seed: `demo@financas.dev` / `demo1234`.

## Scripts úteis

| Comando                    | O que faz                             |
| -------------------------- | ------------------------------------- |
| `npm run dev`              | API e front em modo desenvolvimento   |
| `npm test`                 | Testes da API                         |
| `npm run build`            | Build da API e do front               |
| `npm run format`           | Formata o código com Prettier         |
| `npm run db:studio -w api` | Abre o Prisma Studio para ver o banco |

## Decisões técnicas

- **Valores em centavos (inteiro):** evita erros de arredondamento de ponto flutuante com dinheiro.
- **Monorepo com npm workspaces:** front e API no mesmo repositório, com um único `npm install`.
- **Erros em formato padrão:** toda resposta de erro da API segue `{ "error": "mensagem" }`.
- **Variáveis de ambiente validadas na inicialização** (`api/src/env.ts`): se faltar o `.env`, a API avisa na hora com uma mensagem clara.

## Roadmap

- [x] Semana 1: base do projeto
- [ ] Semana 2: cadastro, login e JWT
- [ ] Semana 3: CRUD de categorias e transações
- [ ] Semana 4: dashboard com gráficos
- [ ] Semana 5: testes, CI e documentação Swagger
- [ ] Semana 6: extras e deploy final
