# Griffo Rentals

Sistema web em português para gerir uma locadora de veículos elétricos, com demonstração de 10 carros.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (requires `PORT`)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm run build:vercel` — build do frontend e checagem da função Vercel
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — external PostgreSQL connection string for production
- Para Vercel, usar instância Clerk própria, com variáveis definidas em `docs/VERCEL.md`; as chaves gerenciadas pelo Replit são apenas para o ambiente atual.

## Stack

- pnpm workspaces, Node.js 22+, TypeScript 5.9
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: Vite (frontend), esbuild ESM (API de desenvolvimento), função Node.js (Vercel)

## Where things live

- Interface e páginas: `artifacts/griffo-rentals/src/`
- Contrato da API: `lib/api-spec/openapi.yaml`; depois de alterá-lo, execute o codegen.
- Rotas e permissões: `artifacts/api-server/src/routes/griffo.ts`
- Persistência: `lib/db/src/schema/griffo.ts`
- Implantação externa e migração de dados: `vercel.json`, `api/index.ts`, `docs/VERCEL.md`

## Architecture decisions

- Toda a operação fica protegida por sessão Clerk; a primeira conta autenticada recebe perfil administrador, e contas posteriores começam como atendimento. Administradores podem atribuir perfis em Configurações.
- Os registros iniciais são fictícios e identificados como demonstração. Eles podem ser editados, mas não representam dados reais de clientes, pagamentos ou localização.
- O assistente atual é uma análise determinística dos registros. OpenAI, Asaas, WhatsApp Business, Clicksign/ZapSign e Traccar estão planejados, não conectados.

## Product

Painel executivo, frota, clientes/motoristas, contratos, cobranças, manutenção, multas, tarefas, relatórios, auditoria, perfis de acesso e resumo operacional demonstrativo.

## User preferences

- Nome oficial: **Griffo Rentals**, com dois F.

## Gotchas

- Não apresente posições ilustrativas como GPS ao vivo, registros de cobranças como pagamentos processados ou referências textuais como documentos assinados.

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
