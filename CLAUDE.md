# MyContacts

Agenda de contatos com categorias, **full-stack em Next.js**: Server Components leem o PostgreSQL
direto no servidor e Server Actions fazem as gravações. Não há API REST separada.

Projeto único na raiz do repositório (sem monorepo): Next.js 16 (App Router) + React 19 +
Tailwind CSS v4, em TypeScript (`strict`), com PostgreSQL via driver `pg` (SQL puro, sem ORM).
Gerenciado com pnpm; o `pnpm-workspace.yaml` existe só para configurações do pnpm (`allowBuilds`
e `overrides` de peer dependency).

## Como rodar

Pré-requisitos: Node 22.22+, 24.15+ ou 26+ (exigência do jsdom/Vitest), Docker e pnpm (`npm i -g pnpm`: o Node 25+ não traz mais o corepack;
a versão fica fixada em `packageManager` no `package.json` da raiz).

```sh
pnpm install
cp .env.example .env.local
pnpm db:up                                  # PostgreSQL 19 via docker compose
pnpm db:migrate                             # cria/atualiza as tabelas
pnpm db:seed                                # categorias iniciais
pnpm dev                                    # Next em http://localhost:3000
```

- **Banco:** `localhost:5432`, usuário `mycontacts_user`, senha `mycontacts_password`, banco
  `mycontacts` (o container só cria o banco vazio; o usuário só é criado com o volume vazio, então
  mudar as credenciais no `docker-compose.yml` exige `pnpm db:reset`, assim como trocar a versão maior
  do PostgreSQL, que muda o formato dos dados). Ids são `uuid` com default `uuidv7()` (nativo desde
  o PostgreSQL 18, sem extensão) e chave primária. Tabelas via **migrations** em SQL puro (`db/migrations/`, node-pg-migrate,
  histórico na tabela `pgmigrations`): `pnpm db:migrate` aplica as pendentes, `pnpm db:migrate:down` desfaz a última;
  `pnpm db:migrate:create <nome>` cria um arquivo novo (`-- Up Migration` / `-- Down Migration`).
  Nunca edite uma migration já aplicada: crie outra. `db/seed.sql` (via `pnpm db:seed`, idempotente)
  insere as categorias iniciais (`db/seed.mts`, executado direto pelo Node, sem compilar). `pnpm db:reset` apaga o volume e recria tudo (migrate + seed);
  `pnpm db:down` para o container. Em produção, rode `db:migrate` e `db:seed` com a `DATABASE_URL`
  do ambiente.
- **Variáveis:** `DATABASE_URL` (em `.env.local`) é lida só no servidor e em tempo de
  execução: o build não precisa de banco. Nunca dar prefixo `NEXT_PUBLIC_` a segredos.
- **Scripts:** `dev`, `build`, `start`, `lint`, `lint:fix`, `typecheck`, `format`, `format:check`,
  `test`, `test:watch`, `db:up`, `db:down`, `db:migrate`, `db:migrate:down`, `db:migrate:create`, `db:seed`, `db:reset`.
- **Dependências:** `pnpm add <pacote>` (ou `-D` para dev). Nunca usar `npm install`.
  O pnpm recusa versões publicadas há pouco tempo (`minimumReleaseAge`): não contorne com
  `minimumReleaseAgeExclude`, espere ou use a versão anterior. Versões que ficam para trás de
  propósito: TypeScript 6.0 (ver abaixo) e `@types/node` 24, que acompanha o Node mínimo usado no CI.
  ESLint 10 com `overrides` de peer dependency no `pnpm-workspace.yaml` para plugins do
  `eslint-config-next` que ainda não declaram suporte a ele.

## Arquitetura

> O Next 16.5 tem APIs e convenções diferentes das versões antigas: antes de usar algo do Next,
> consulte `node_modules/next/dist/docs/` (veja `AGENTS.md`).

Fluxo de dados: **leitura** em Server Components (`page.tsx` → `lib/data`), **escrita** em Server
Actions (`lib/actions`) chamadas pelos Client Components, que depois revalidam as rotas com
`revalidatePath`.

- `lib/types.ts`: tipos do domínio (`Contact`, `Category`, `ContactData`, `OrderBy`, `ActionResult`).
  Só tipos, então Client Components podem importá-los.
- `lib/db.ts`: pool do `pg` (criado na primeira consulta, guardado no `globalThis` por causa do hot
  reload) e `query<Row>(sql, values)`, tipado pela linha esperada. Marcado com `server-only`.
- `lib/data/`: consultas (`contacts.ts`, `categories.ts`), também `server-only`. Tipam as linhas do
  banco (`ContactRow`, snake_case) e as convertem para o domínio (camelCase, `category: { id, name }`).
- `lib/schemas/contact.ts`: schema **zod** do contato (`contactSchema`), o tipo do formulário
  derivado dele (`ContactFormValues`, via `z.infer`) e validação de id (`isValidId`, `z.guid()`,
  type guard), compartilhados entre o formulário e as Server Actions.
- `lib/actions/contacts.ts` (`"use server"`): `createContactAction`, `updateContactAction`,
  `deleteContactAction`. Recebem a entrada como `unknown` e reaplicam o `contactSchema` e checam o banco (e-mail único, categoria
  existente) porque Server Actions aceitam POST direto. Retornam
  `{ ok: true }` ou `{ ok: false, error }` (mensagem para o toast); erros inesperados são lançados.
- `app/page.tsx`, `app/new/page.tsx`, `app/edit/[id]/page.tsx`: Server Components que buscam os
  dados dentro de `<Suspense>` e passam para a view cliente ao lado (`HomeView`, `NewContactView`,
  `EditContactView`). A ordenação da Home fica na URL (`?orderBy=desc`); a busca por nome filtra no
  cliente. Id inválido/inexistente chama `notFound()` (`app/edit/[id]/not-found.tsx`). Props tipadas com os helpers globais
  `PageProps<"/rota">` e `LayoutProps<"/">` (gerados por `next typegen`).
- `app/error.tsx`: erro de renderização (ex.: banco fora do ar) com "Tentar novamente" (`retry()`).
- `components/`: componentes compartilhados, estilizados só com classes Tailwind. Estilo comum de
  campos em `components/fieldStyles.ts`. `ContactForm` usa **react-hook-form** com
  `zodResolver(contactSchema)` (`mode: "onChange"`); recebe `categories` e `defaultValues` por prop;
  para limpá-lo após cadastrar, troque a `key`. `Modal` é um **Radix AlertDialog** (foco preso, Esc,
  animação via `data-state`). Toasts com **sonner**: `toast.success`/`toast.error` de `"sonner"`,
  visual do tema no `components/Toaster.tsx` (renderizado no layout).
- `app/globals.css`: tokens do tema no `@theme` (cores `primary`, `danger`, `success`, `gray-*`,
  sombras `shadow-card`/`shadow-toast`, animações `animate-*`) e a utility `spinner`.
- `utils/formatPhone.ts` (máscara), `db/` (migrations e seed). Sem `hooks/` próprios: prefira CSS ou bibliotecas.
- Props tipadas com TypeScript (sem prop-types). Componentes que repassam atributos HTML usam
  `ComponentProps<"input">` etc.
- **TypeScript 6.0** (não o 7): o `typescript-eslint` (via `eslint-config-next/typescript`) só
  suporta TS < 6.1. O TS 7 também não oferece a API JS que ele usa. `pnpm typecheck` roda `next typegen` + `tsc --noEmit`; o `next build` também
  checa os tipos. `allowJs` desligado: só o `eslint.config.mjs` continua em JS.

**Armadilhas do Next 16 com Cache Components** (`cacheComponents: true` no `next.config.ts`):

- Leitura de banco, `params` e `searchParams` sem `"use cache"` precisa de `<Suspense>` acima,
  senão o build falha ("blocking route"). Leitura sem dependência da requisição (ex.: categorias em
  `/new`) chama `await connection()` antes, para não ser congelada no prerender.
- Páginas não são desmontadas ao navegar: o Next as oculta com `<Activity>` (até 3 rotas). O
  estado de cliente é preservado; estado transitório (ex.: modal aberto) deve ser resetado na
  limpeza de um `useLayoutEffect`. Após uma mutação, `revalidatePath` atualiza as rotas afetadas.
- O React não oculta conteúdo de portais quando a página fica oculta. Overlays próprios não usam
  portal: `fixed` dentro da página (ex.: `Loader`, animado com `transition-discrete` + `starting:`)
  é ocultado junto com ela. Overlays de bibliotecas (Radix) usam portal: feche-os na limpeza de um
  `useLayoutEffect` (como o modal da Home).
- Regra `react-hooks/set-state-in-effect`: não chame `setState` de forma síncrona no corpo de um
  efeito; atualize em callbacks (`.then`, eventos) ou nos handlers que disparam a ação.
- Client Components também renderizam no servidor: nada de `document`/`window` no render (só em
  efeitos e handlers).

## Convenções

- Idioma: documentação, comentários e **mensagens de commit em português**, no presente
  (ex.: "Atualiza pg para 8.23", "Remove express-async-errors").
- Um commit por passo lógico, e o app precisa continuar funcionando a cada fase.
- **Testes:** Vitest (`vitest.config.mts`, setup em `tests/setup.ts` com jest-dom e `cleanup`).
  `pnpm test` roda uma vez; `pnpm test:watch` observa. Todos os testes ficam em `tests/`,
  espelhando a estrutura do código (ex.: `tests/lib/actions/contacts.test.ts`), e importam com `@/`. Ambiente `node` por padrão; testes de componente começam com
  `// @vitest-environment jsdom` e usam Testing Library + `user-event`. Server Actions são testadas
  com `vi.mock` em `lib/data/*` e `next/cache` (sem banco); use `vi.mocked(fn)` para acessar a API
  do mock com tipos. Componentes `async` (Server Components)
  não são suportados pelo Vitest: ficam para E2E. Mudanças de interface ainda pedem validação
  manual no navegador (ver "Fluxo de referência" abaixo).
- **CI:** `.github/workflows/ci.yml` roda lint, `typecheck`, `format:check`, testes e build em push na `main` e
  em pull requests.
- Textos da interface em português.
- **Lint e formatação:** `pnpm lint` (ESLint) e `pnpm format` / `pnpm format:check`
  (Prettier, config única na raiz com `prettier-plugin-tailwindcss`, que ordena as classes).
  ESLint 10 em `eslint.config.mjs` (`@eslint/js` + `eslint-config-next` com `core-web-vitals` e
  `typescript` + `eslint-config-prettier`). Parâmetros, variáveis e erros de `catch` sem uso
  começam com `_` (ex.: `_event`): a regra `@typescript-eslint/no-unused-vars` os ignora.
- **Hook de pre-commit** (husky): `lint-staged` roda ESLint `--fix` + Prettier só nos arquivos
  staged e `vitest related` (testes que dependem deles), configurado no `.lintstagedrc.json`. Não pule o hook com `--no-verify`.
- Fim de linha LF em todo o repositório (`.gitattributes`).

## Plano de refatoração e atualização de dependências

Concluído: as fases 0 a 12 foram feitas na branch `refactor/deps` e entraram na `main` pelo PR #1
(dezembro de 2026). Fica pendente só a fase opcional de testes E2E. Novas mudanças partem da `main`
em branches próprias, com pull request (o CI precisa passar antes do merge).

### Decisões tomadas

- **Estrutura final:** projeto Next.js único na raiz do repositório. O monorepo (`apps/api` +
  `apps/web`) deixou de fazer sentido com a saída do Express.
- **Frontend migrado de CRA para Next.js** (no lugar do Vite, para seguir o padrão dos outros projetos
  do autor).
- **Next full-stack** (substitui a API Express e a ideia de deploy separado): Server Components para
  leitura e Server Actions para gravação, direto no PostgreSQL. Um único deploy, que precisa
  alcançar o banco (`DATABASE_URL`). Sem API REST pública: se for preciso, criar Route Handlers em
  `app/api/`.
- **Stack do web**, igual ao projeto `agentes_ia_tabnews`: Next 16 (App Router), React 19,
  TypeScript, ESLint flat config (`eslint-config-next` + `eslint-config-prettier`),
  Prettier, husky + lint-staged, Vitest.
- **Estilização do web com Tailwind CSS v4**, no lugar do styled-components. O tema de
  `assets/styles/themes/default.js` vira tokens no `@theme` do `globals.css` (ex.: `bg-primary`).
  Cada `styles.js` é reescrito como classes no JSX; padrões repetidos viram componentes, não `@apply`.

### Fases

- [x] **0.** Branch + CLAUDE.md + `docker-compose.yml` com Postgres + validação manual do fluxo atual.
- [x] **1.** API: atualizações seguras (`pg`, `nodemon`) + `.env` (banco, porta, origem CORS) + `.env.example`.
- [x] **2.** API: Express 5, sem `express-async-errors`, `errorHandler` revisado.
- [x] **3.** Monorepo: `apps/api`, workspace pnpm, `package.json` da raiz, lockfile único, `packageManager`.
- [x] **4.** Web em Next.js + Tailwind (`apps/web`), `Frontend/` (CRA) removido.
- [x] **5.** ESLint 9 flat config nos dois apps, Prettier na raiz, husky + lint-staged, `.gitattributes` (LF).
- [x] **6.** Next full-stack: Server Components + Server Actions com `pg`, `apps/api` (Express)
      removido. Resolve de quebra os itens de limpeza da API (`isValidUUUID`, `?orderBy` repetido,
      comentários obsoletos) e remove o `HttpClient` com atraso artificial.
- [x] **7.** Estrutura achatada: `apps/web` movido para a raiz, sem workspace nem `apps/`.
- [x] **8.** Dependências no lugar de código próprio: sonner (toasts), zod + react-hook-form
      (formulário e validação compartilhada com as Server Actions), Radix AlertDialog (modal).
- [x] **9.** Migrations com node-pg-migrate (`db/migrations/`) no lugar do `schema.sql` montado no
      Docker, e `db/seed.sql` com as categorias iniciais. Hooks próprios e `ReactPortal` removidos.
- [x] **10.** Testes automatizados com **Vitest**: unitários para `contactSchema`,
      `formatPhone` e as Server Actions (validação, e-mail duplicado, id inválido); componentes com
      Testing Library (`ContactForm`); script `pnpm test` e execução no pre-commit/CI.
- [x] **11.** Migrar para **TypeScript** onde possível, depois do Vitest (os testes dão segurança à
      migração): `tsconfig.json` no lugar do `jsconfig.json`, `.jsx` → `.tsx`, `.js` → `.ts`,
      `next.config.ts`, testes em `.test.ts(x)`, tipos do domínio derivados do zod (`z.infer`) e das
      linhas do `pg`, `db/seed.mjs` → `.mts`. Ficam como estão: migrations (SQL) e configs que não
      precisam de tipos (ex.: `eslint.config.mjs`).
- [x] **12.** README (setup, testes e procedimento de deploy, sem publicar o app).
- [ ] **Opcional:** testes E2E (Playwright).

Observações:

- **Fluxo de referência** (validar a cada mudança): listar com contagem, ordenar por nome
  (asc/desc), buscar por nome, estado "nenhum resultado", lista vazia, criar (máscara de telefone,
  validação de nome e e-mail, e-mail duplicado recusado pelo servidor, botão desabilitado sem
  nome), editar (título "Editar <nome>"), id inexistente mostra "Contato não encontrado", excluir
  com modal de confirmação, toasts de sucesso/erro, tela de erro com "Tentar novamente" (simular
  com `docker stop mycontacts-db`).
