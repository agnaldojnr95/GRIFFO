# Griffo Rentals — migração para Vercel

O projeto é um monorepo pnpm: frontend React/Vite, API Express em uma função
Node.js no mesmo projeto Vercel, PostgreSQL externo e Clerk próprio. O build
não exige `PORT`, `BASE_PATH`, plugins do Replit nem um banco do Replit.
As chamadas do navegador continuam no mesmo domínio, em `/api/*`.

## Publicar a partir do GitHub

1. Envie o repositório **inteiro** ao GitHub, incluindo `pnpm-lock.yaml`,
   `pnpm-workspace.yaml`, `api/`, `artifacts/`, `lib/` e `vercel.json`.
   Não envie `.env`, `.env.local`, `.vercel/` ou dumps do banco.
2. No Vercel, importe o repositório com **Root Directory na raiz** (não em
   `artifacts/griffo-rentals`). O `vercel.json` define o build
   `pnpm run build:vercel`, a saída `artifacts/griffo-rentals/dist/public`,
   o encaminhamento de `/api/*` à função `api/index.ts` e o fallback da SPA.
   Escolha pnpm para instalação; não é necessário criar dois projetos Vercel.
3. Provisione o PostgreSQL externo e uma instância **sua** do Clerk.
   Configure as variáveis abaixo nos ambientes adequados do Vercel e
   configure os domínios/URLs de retorno no Clerk. Depois de alterar
   `VITE_CLERK_PUBLISHABLE_KEY`, refaça o deploy para embutir a chave pública.
4. Importe os dados por **uma** das opções abaixo, antes de abrir a aplicação
   ao público. Faça o login inicialmente com a conta administrativa planejada
   e confirme `/api/healthz`, autenticação, navegação com refresh, leitura e
   gravação de registros. Não execute o seed no build ou no startup.

### Variáveis no Vercel

| Variável | Uso |
| --- | --- |
| `DATABASE_URL` | URL do PostgreSQL externo, **somente na função/API**. Para `pg`, use a opção TLS/SSL indicada pelo provedor. |
| `CLERK_SECRET_KEY` | Chave secreta da sua instância Clerk, **somente na função/API**. |
| `CLERK_PUBLISHABLE_KEY` | Chave pública da **mesma** instância Clerk, usada pelo middleware Express. |
| `VITE_CLERK_PUBLISHABLE_KEY` | Mesma chave pública, disponibilizada ao build Vite e ao navegador. |

Não use `VITE_` para credenciais privadas. `PORT` é necessário **apenas** ao
rodar o servidor Express localmente; a função Vercel não chama `listen`.
`BASE_PATH` é opcional (padrão `/`).

As chaves da instância Clerk gerenciada pelo Replit não são portáveis ao
Vercel: use sua própria instância. As contas dessa instância gerenciada
também não são exportadas automaticamente. **Não apague a instância antiga
antes de validar o novo login e decidir como convidar os usuários.**

## Escolha como levar os dados

### Opção A — copiar o banco existente

Use `pg_dump`/`pg_restore` para preservar os dados existentes, IDs,
referências JSON, datas, auditoria e sequências. Isso também inclui registros
de usuários com IDs do Clerk **antigo**, que não autenticam no novo Clerk.
Avalie os dados sensíveis no dump antes de transferi-lo.

1. Provision an empty PostgreSQL database with the external provider. Keep
   the source and destination connection details in a secure environment or
   secret manager; do not paste them into source control, tickets, or logs.
   In a private shell, expose them as `SOURCE_DATABASE_URL` and
   `TARGET_DATABASE_URL` without printing either value.
2. From an environment that can reach the Replit source database, create a
   custom-format dump:

   ```sh
   pg_dump --format=custom --no-owner --no-acl \
     --file=griffo.dump "$SOURCE_DATABASE_URL"
   ```

3. Review the dump and transfer `griffo.dump` securely to an environment
   that can reach the external target. Restore into the empty target without
   `--clean` or `--if-exists` (those options can remove existing target data):

   ```sh
   pg_restore --exit-on-error --no-owner --no-acl \
     --dbname="$TARGET_DATABASE_URL" griffo.dump
   ```

4. Verify expected table and row counts and confirm that the serial sequence
   for `griffo_records.id` is ahead of the greatest imported ID before
   enabling application traffic. `pg_dump`/`pg_restore` normally preserve
   sequence state; if necessary, correct it with
   `SELECT setval(pg_get_serial_sequence('griffo_records', 'id'),
   (SELECT MAX(id) FROM griffo_records), true)` after verifying the target.
5. Keep the dump protected as sensitive operational data and delete temporary
   copies when no longer needed.

Do not run the demo seed after restoring a dump: the restored tables are
nonempty, and the seed intentionally refuses to run.

### Opção B — carregar somente os dados demonstrativos em um banco vazio

`lib/db/seed-griffo-demo.mjs` contains the 35 inspected Griffo demo records,
including their original IDs, JSON data, demo flags, and timestamps. It
preserves the IDs used by references between vehicles, customers, contracts,
charges, maintenance, and fines. It adds no user accounts, Clerk identifiers,
or audit rows.

1. Create an empty database and apply the current schema to it. For example,
   with the target connection supplied privately to the shell:

   ```sh
   DATABASE_URL="$TARGET_DATABASE_URL" pnpm --filter @workspace/db run push
   ```

2. Run the seed against that same target:

   ```sh
   DATABASE_URL="$TARGET_DATABASE_URL" node lib/db/seed-griffo-demo.mjs
   ```

The script requires `DATABASE_URL`, acquires a transaction-scoped advisory
lock, and refuses with an explicit error if **any** of `griffo_records`,
`griffo_audit`, or `griffo_users` already contains rows. It inserts in one
transaction, preserves record IDs and timestamps, and advances the
`griffo_records` sequence. A failed run rolls back. Do not point it at the
current Replit database. A second run is safely rejected rather than
duplicating or overwriting data.

## Usuários Clerk e papéis

The demo seed deliberately does not create `griffo_users`. Clerk user IDs are
identity-provider instance identifiers, not portable user accounts. A new
Clerk instance will issue different IDs, so any migrated `griffo_users.clerk_id`
values from the old instance will not identify users in the new instance.

For a fresh database seeded with Option B, the first authenticated Clerk user
who reaches the Griffo API is assigned `administrador`; later first-time users
are assigned `atendimento`. Sign in with the intended administrator first.
For a full restore, map old roles to verified new Clerk IDs only after
confirming each person's identity through the new Clerk instance; do not
assume old IDs or invite/role data transfer automatically. Do not promote an
unverified account.

O seed não cria usuários; a primeira conta nova autenticada na API vira
administradora. No restore completo, contas antigas na tabela `griffo_users`
impedem esse bootstrap. Antes de abrir o app, associe papéis antigos a
identidades verificadas do novo Clerk ou providencie a criação controlada de
uma conta administradora; **não** remova usuários/auditoria sem uma cópia de
segurança e decisão consciente. O Vercel não migra nem provisiona o esquema
desse banco automaticamente.

**Validação local de build:** `pnpm run typecheck && pnpm run build:vercel`.
Sem credenciais do banco externo e Clerk próprio, um build aprovado não
comprova que login e persistência funcionarão no domínio publicado.