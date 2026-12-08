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
| Banco | PostgreSQL 16 (Docker Compose) e Prisma ORM |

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
- Docker (PostgreSQL local)

## Como rodar

```bash
pnpm install

# variáveis de ambiente
cp .env.example .env
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local

# banco de dados
pnpm db:up        # sobe o PostgreSQL
pnpm db:migrate   # aplica as migrations
pnpm db:seed      # dados de exemplo (opcional)

# API (http://localhost:3001) e Web (http://localhost:3000)
pnpm dev
```

Para subir apenas um dos apps: `pnpm dev:api` ou `pnpm dev:web`.

O frontend usa `NEXT_PUBLIC_GRAPHQL_URL` para encontrar a API; o valor padrão é `http://localhost:3001/graphql`.

Verificação rápida da API:

- `GET http://localhost:3001/health` retorna `{ "status": "ok" }`.
- GraphQL em `http://localhost:3001/graphql` (Apollo Sandbox em desenvolvimento): `{ health }` retorna `"ok"`.

## Banco de dados

O PostgreSQL sobe via Docker Compose na porta **5433** do host (a porta padrão 5432 costuma estar ocupada por instalações locais). Para alterar, ajuste `POSTGRES_PORT` no `.env` e a `DATABASE_URL` em `apps/api/.env`.

| Comando | Descrição |
| --- | --- |
| `pnpm db:up` / `pnpm db:down` | Sobe / derruba o PostgreSQL |
| `pnpm db:migrate` | Cria e aplica migrations em desenvolvimento (`prisma migrate dev`) |
| `pnpm db:seed` | Popula empresas e organogramas de exemplo (não faz nada se já houver empresas) |
| `pnpm db:reset` | Recria o banco, aplica as migrations e executa o seed |

O Prisma Client é gerado em `apps/api/src/generated/prisma` (ignorado pelo git) automaticamente no `pnpm install`.

### Modelo

- **Company**: `id`, `name`.
- **Employee**: `id`, `companyId`, `name`, `email`, `picture`, `managerId`, `active`, `deletedAt`.
  - A hierarquia é uma *adjacency list* (`managerId` aponta para outro colaborador).
  - `@@unique([companyId, email])`: o e-mail é único por empresa. Como colaboradores desativados nunca são removidos (soft delete com `active = false`), o e-mail deles continua reservado e **não pode ser reutilizado** na mesma empresa.
  - As chaves estrangeiras usam `ON DELETE RESTRICT`, impedindo a remoção física de empresas e gestores com vínculos.

## API GraphQL

O schema é **Code-First**: as classes e resolvers do NestJS geram o arquivo [`apps/api/src/schema.gql`](apps/api/src/schema.gql) ao subir a API em desenvolvimento. O arquivo é versionado e será a fonte dos tipos do frontend.

## Cobertura das user stories

| Epic / stories | Entrega |
| --- | --- |
| Empresa (1.1, 1.2, 1.3) | Cadastro, listagem, detalhe e telas em `/companies` |
| Colaboradores (2.1, 2.2, 2.3) | Cadastro e listagem por empresa; soft delete com `active` + `deletedAt` |
| Hierarquia (3.1) | Associação de gestor, mesma empresa, máximo de um gestor e prevenção de ciclos, inclusive sob concorrência |
| Relações (3.2, 3.3, 3.4) | Pares, liderados diretos e liderados de segundo nível, também exibidos no drawer do organograma |

O desafio não exige autenticação. Departamentos, upload binário de fotos, lista de desativados e exclusão física ficaram fora do escopo do MVP.

### Operações

| Operação | Descrição | Erros possíveis |
| --- | --- | --- |
| `createCompany(input: { name })` | Cadastra uma empresa (nome obrigatório, até 120 caracteres, espaços nas pontas removidos) | `BAD_USER_INPUT` |
| `companies` | Lista as empresas em ordem alfabética | |
| `company(id)` | Busca uma empresa | `NOT_FOUND` |
| `createEmployee(input: { companyId, name, email, picture })` | Cadastra um colaborador em uma empresa. `email` é normalizado (minúsculas) e `picture` é uma URL `http(s)` opcional | `BAD_USER_INPUT`, `NOT_FOUND`, `CONFLICT` |
| `employees(companyId)` | Lista os colaboradores **ativos** de uma empresa em ordem alfabética | `NOT_FOUND` |
| `deactivateEmployee(id)` | Desativa o colaborador (operação idempotente) | `NOT_FOUND` |
| `assignManager(input: { employeeId, managerId })` | Atribui o gestor; `managerId: null` remove o gestor atual | `NOT_FOUND`, `UNPROCESSABLE_ENTITY` |
| `peers(employeeId)` | Lista os colaboradores ativos com o mesmo gestor | `NOT_FOUND` |
| `directReports(employeeId)` | Lista os liderados diretos ativos | `NOT_FOUND` |
| `secondLevelReports(employeeId)` | Lista os liderados dos liderados diretos | `NOT_FOUND` |
| `orgChart(companyId)` | Retorna a árvore ativa da empresa, com líderes e `reports` aninhados | `NOT_FOUND`, `UNPROCESSABLE_ENTITY` |

#### Desativação de colaboradores

A exclusão é um *soft delete*: o registro permanece no banco com `active = false` e `deletedAt` preenchido, e deixa de aparecer em qualquer listagem. Na mesma transação, os **subordinados diretos** do colaborador ficam sem gestor (`managerId = null`); os demais níveis continuam ligados aos seus próprios gestores. O e-mail de um colaborador desativado continua reservado na empresa.

### Regras da hierarquia

Implementadas como funções puras (dependendo apenas dos argumentos recebidos) [`modules/hierarchy/domain`](apps/api/src/modules/hierarchy/domain), sem dependência de Nest, Prisma ou GraphQL. Toda violação é um `UNPROCESSABLE_ENTITY`.

| Regra | Onde |
| --- | --- |
| Um colaborador não pode ser gestor de si mesmo | `assertCanAssignManager` |
| Colaborador e gestor precisam ser da mesma empresa | `assertCanAssignManager` |
| Colaboradores desativados não participam da hierarquia | `assertCanAssignManager` |
| Sem ciclos: o gestor não pode estar abaixo do colaborador, direta ou indiretamente | `wouldCreateCycle` (sobe a cadeia de gestores a partir do novo gestor) |

O limite de um gestor por colaborador é garantido pelo próprio modelo (`managerId` único). A `assignManager` aplica essas regras dentro da mesma transação da alteração e serializa as mudanças por empresa com um advisory lock do PostgreSQL. Assim, duas requisições simultâneas não conseguem criar um ciclo. A árvore é montada em O(n) a partir de uma única consulta dos colaboradores ativos da empresa; se detectar um ciclo persistido, devolve `UNPROCESSABLE_ENTITY`.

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
| `pnpm test` | Testes unitários da API e do frontend |
| `pnpm test:e2e` | Testes e2e da API |
| `pnpm codegen` | Gera os tipos GraphQL do frontend a partir do `schema.gql` |
| `pnpm typecheck` | Gera os tipos e verifica o TypeScript do frontend |

## Integração contínua

O workflow [`.github/workflows/ci.yml`](.github/workflows/ci.yml) roda em todo pull request e em push para a `main`: instalação com lockfile congelado, lint, testes unitários, testes e2e e build. O mesmo fluxo pode ser reproduzido localmente com:

```bash
pnpm lint && pnpm typecheck && pnpm test && pnpm test:e2e && pnpm build
```

## Design

- Fonte: **DM Sans**.
- Tokens de cor definidos como CSS variables em `apps/web/src/app/globals.css`.
  - Principal: `#5a0048`
  - Secundárias: `#dec9dc`, `#dbe4fb`, `#2d5bd6`
  - Fundo da área principal: `#fafafa` · Sidebar: `#ffffff`
- Primitivos em `apps/web/src/components/ui` (shadcn/ui + Radix + CVA).
- Componentes compostos e reutilizáveis em `components/layout`, `components/patterns` e `components/brand`.
- Referência visual disponível em `http://localhost:3000/design-system`, com exemplos de shell responsivo, sidebar, cabeçalho, cards, métricas, campos, badges, diálogos e estados de carregamento/vazio.

## Frontend

- A tela `/companies` lista e cadastra empresas.
- A rota `/companies/[id]` lista os colaboradores ativos, cadastra novos colaboradores e confirma a desativação.
- A rota `/companies/[id]/org-chart` exibe a árvore interativa com pan, zoom, minimapa e busca.
- Ao selecionar um colaborador no organograma, o drawer mostra pares, liderados diretos e liderados de segundo nível, além de permitir alterar ou remover o gestor.
- O Apollo Client é configurado uma única vez no layout raiz.
- As mutations atualizam a interface com `refetchQueries`.
- Os códigos de domínio retornados por GraphQL são traduzidos na interface (`CONFLICT`, `NOT_FOUND`, `BAD_USER_INPUT` etc.).
- Os documentos e tipos GraphQL são gerados por `pnpm codegen`; `dev`, `build` e `typecheck` executam o Codegen automaticamente.
- Zustand guarda apenas estado efêmero de interface: colaborador selecionado e busca no organograma. Dados da hierarquia continuam no cache do Apollo.
