# Organograma

Aplicação monolítica (API GraphQL + frontend) para gerenciar o organograma de empresas: empresas, colaboradores e hierarquia entre eles.

> Projeto desenvolvido para o desafio **Dev FullStack - Organograma da Empresa** (Qulture Rocks).

## Stack

| Camada | Tecnologias |
| --- | --- |
| Monorepo | pnpm workspaces |
| API (`apps/api`) | NestJS, GraphQL (Code-First, Apollo), `class-validator`, Vitest, Supertest |
| Web (`apps/web`) | Next.js (App Router), React, TypeScript |
| UI | Tailwind CSS, shadcn/ui (Radix), CVA, `clsx` + `tailwind-merge` |
| Banco | PostgreSQL (via Docker Compose) |

## Estrutura

```text
.
├── apps/
│   ├── api/              # NestJS (API GraphQL)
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

Verificação rápida da API:

- `GET http://localhost:3001/health` retorna `{ "status": "ok" }`.
- GraphQL em `http://localhost:3001/graphql` (Apollo Sandbox em desenvolvimento): `{ health }` retorna `"ok"`.

### Banco de dados

```bash
pnpm db:up     # sobe o PostgreSQL
pnpm db:down   # derruba o PostgreSQL
```

## API GraphQL

O schema é **Code-First**: as classes e resolvers do NestJS geram o arquivo [`apps/api/src/schema.gql`](apps/api/src/schema.gql) ao subir a API em desenvolvimento. O arquivo é versionado e será a fonte dos tipos do frontend.

### Erros

Todo erro é devolvido em `errors[].extensions.code`. Os códigos representam a **semântica de domínio** da aplicação, independente do transporte, e são definidos em [`domain.error.ts`](apps/api/src/shared/errors/domain.error.ts).

| `extensions.code` | Quando acontece |
| --- | --- |
| `BAD_USER_INPUT` | Entrada inválida ou query malformada (inclui `extensions.details` com os campos inválidos) |
| `NOT_FOUND` | Empresa ou colaborador inexistente |
| `CONFLICT` | Conflito de unicidade (ex.: e-mail já usado na empresa) |
| `UNPROCESSABLE_ENTITY` | Regra de negócio violada (ex.: ciclo na hierarquia, empresas diferentes) |
| `INTERNAL_SERVER_ERROR` | Erro inesperado (a mensagem real não é exposta ao cliente) |

Exemplo:

```json
{
  "errors": [
    {
      "message": "Validation failed",
      "extensions": {
        "code": "BAD_USER_INPUT",
        "details": [{ "field": "email", "message": "email must be an email" }]
      }
    }
  ]
}
```

## Scripts

| Comando | Descrição |
| --- | --- |
| `pnpm dev` | Sobe API e Web em modo desenvolvimento |
| `pnpm build` | Build de todos os apps |
| `pnpm lint` | Lint de todos os apps |
| `pnpm test` | Testes unitários da API |
| `pnpm test:e2e` | Testes e2e da API |

## Integração contínua

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda em todo pull request e em push para a `main`: instalação com lockfile congelado, lint, testes unitários, testes e2e e build. O mesmo fluxo pode ser reproduzido localmente com:

```bash
pnpm lint && pnpm test && pnpm test:e2e && pnpm build
```

## Design

- Fonte: **DM Sans**.
- Tokens de cor definidos como CSS variables em `apps/web/src/app/globals.css`.
  - Principal: `#5a0048`
  - Secundárias: `#dec9dc`, `#dbe4fb`, `#2d5bd6`
  - Fundo da área principal: `#fafafa` · Sidebar: `#ffffff`
