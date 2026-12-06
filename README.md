# Organograma

Aplicação monolítica (API REST JSON + frontend) para gerenciar o organograma de empresas: empresas, colaboradores e hierarquia entre eles.

> Projeto desenvolvido para o desafio **Dev FullStack - Organograma da Empresa** (Qulture Rocks).

## Stack

| Camada | Tecnologias |
| --- | --- |
| Monorepo | pnpm workspaces |
| API (`apps/api`) | NestJS, TypeScript, Vitest, Supertest |
| Web (`apps/web`) | Next.js (App Router), React, TypeScript |
| UI | Tailwind CSS, shadcn/ui (Radix), CVA, `clsx` + `tailwind-merge` |
| Banco | PostgreSQL (via Docker Compose) |

## Estrutura

```text
.
├── apps/
│   ├── api/              # NestJS (API REST)
│   └── web/              # Next.js (App Router)
├── docker-compose.yml    # PostgreSQL local
├── pnpm-workspace.yaml
└── package.json          # Scripts globais
```

## Pré-requisitos

- Node.js 22 (`.nvmrc`)
- pnpm (`npm install -g pnpm`)
- Docker (para o PostgreSQL, usado a partir das próximas etapas)

## Como rodar

```bash
pnpm install

# variáveis de ambiente
cp .env.example .env
cp apps/api/.env.example apps/api/.env

# API (http://localhost:3001) e Web (http://localhost:3000)
pnpm dev
```

Para subir apenas um dos apps: `pnpm dev:api` ou `pnpm dev:web`.

Verificação rápida da API: `GET http://localhost:3001/health` retorna `{ "status": "ok" }`.

### Banco de dados

```bash
pnpm db:up     # sobe o PostgreSQL
pnpm db:down   # derruba o PostgreSQL
```

## Scripts

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Sobe API e Web em modo desenvolvimento |
| `pnpm build` | Build de todos os apps |
| `pnpm lint` | Lint de todos os apps |
| `pnpm test` | Testes unitários da API |
| `pnpm --filter @org-chart/api test:e2e` | Testes e2e da API |

## Design

- Fonte: **DM Sans**.
- Tokens de cor definidos como CSS variables em `apps/web/src/app/globals.css`.
  - Principal: `#5a0048`
  - Secundárias: `#dec9dc`, `#dbe4fb`, `#2d5bd6`
  - Fundo da área principal: `#fafafa` · Sidebar: `#ffffff`
