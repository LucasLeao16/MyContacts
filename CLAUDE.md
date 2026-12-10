# MyContacts

Agenda de contatos com categorias, **full-stack em Next.js**: Server Components leem o PostgreSQL
direto no servidor e Server Actions fazem as gravações. Não há API REST separada.

Monorepo com **workspace pnpm** (`pnpm-workspace.yaml` → `apps/*`), hoje com um app:

- `apps/web/`: Next.js 16 (App Router) + React 19 + Tailwind CSS v4, em JavaScript (`.jsx`), com
  PostgreSQL via driver `pg` (SQL puro, sem ORM).

O lockfile é único (`pnpm-lock.yaml` na raiz) e o `node_modules` de cada app só tem links para
`node_modules/.pnpm` da raiz.

## Como rodar

Pré-requisitos: Node ≥ 22, Docker e pnpm (`npm i -g pnpm`: o Node 25+ não traz mais o corepack;
a versão fica fixada em `packageManager` no `package.json` da raiz).

```sh
pnpm install                                # na raiz, instala todos os apps do workspace
cp apps/web/.env.example apps/web/.env.local
pnpm db:up                                  # PostgreSQL 17 via docker compose
pnpm dev                                    # Next em http://localhost:3000
```

- **Banco:** `localhost:5432`, usuário/senha `root`/`root`, banco `mycontacts`. O
  `apps/web/db/schema.sql` é aplicado só na primeira subida (volume `db-data` vazio).
  `pnpm db:reset` apaga o volume e recria o banco; `pnpm db:down` para o container.
- **Variáveis:** `DATABASE_URL` (em `apps/web/.env.local`) é lida só no servidor e em tempo de
  execução: o build não precisa de banco. Nunca dar prefixo `NEXT_PUBLIC_` a segredos.
- **Scripts da raiz:** `dev`, `build`, `start` (repassam para o `web`), `db:*`, `lint`, `format`.
  Rodar outro script do app: `pnpm --filter web <script>`.
- **Dependências:** `pnpm --filter web add <pacote>` (ou `-D` para dev). Nunca usar
  `npm install` dentro de `apps/`.

## Arquitetura (`apps/web`)

> O Next 16.5 tem APIs e convenções diferentes das versões antigas: antes de usar algo do Next,
> consulte `apps/web/node_modules/next/dist/docs/` (veja `apps/web/AGENTS.md`).

Fluxo de dados: **leitura** em Server Components (`page.jsx` → `lib/data`), **escrita** em Server
Actions (`lib/actions`) chamadas pelos Client Components, que depois revalidam as rotas com
`revalidatePath`.

- `lib/db.js`: pool do `pg` (criado na primeira consulta, guardado no `globalThis` por causa do hot
  reload) e `query(sql, values)`. Marcado com `server-only`.
- `lib/data/`: consultas (`contacts.js`, `categories.js`), também `server-only`. Convertem as
  linhas do banco (snake_case) para o domínio (camelCase, `category: { id, name }`).
- `lib/actions/contacts.js` (`"use server"`): `createContactAction`, `updateContactAction`,
  `deleteContactAction`. Validam tudo de novo no servidor (nome obrigatório, e-mail válido e único,
  categoria existente, UUID) porque Server Actions aceitam POST direto. Retornam
  `{ ok: true }` ou `{ ok: false, error }` (mensagem para o toast); erros inesperados são lançados.
- `app/page.jsx`, `app/new/page.jsx`, `app/edit/[id]/page.jsx`: Server Components que buscam os
  dados dentro de `<Suspense>` e passam para a view cliente ao lado (`HomeView`, `NewContactView`,
  `EditContactView`). A ordenação da Home fica na URL (`?orderBy=desc`); a busca por nome filtra no
  cliente. Id inválido/inexistente chama `notFound()` (`app/edit/[id]/not-found.jsx`).
- `app/error.jsx`: erro de renderização (ex.: banco fora do ar) com "Tentar novamente" (`retry()`).
- `components/`: componentes compartilhados, estilizados só com classes Tailwind. Estilo comum de
  campos em `components/fieldStyles.js`. `ContactForm` recebe `categories` e `defaultValues` por
  prop; para limpá-lo após cadastrar, troque a `key`.
- `app/globals.css`: tokens do tema no `@theme` (cores `primary`, `danger`, `success`, `gray-*`,
  sombras `shadow-card`/`shadow-toast`, animações `animate-*`) e a utility `spinner`.
- `hooks/`, `lib/` (`EventManager` + `toast`), `utils/`, `db/schema.sql`.
- Sem prop-types: o React 19 não valida mais `propTypes`.

**Armadilhas do Next 16 com Cache Components** (`cacheComponents: true` no `next.config.mjs`):

- Leitura de banco, `params` e `searchParams` sem `"use cache"` precisa de `<Suspense>` acima,
  senão o build falha ("blocking route"). Leitura sem dependência da requisição (ex.: categorias em
  `/new`) chama `await connection()` antes, para não ser congelada no prerender.
- Páginas não são desmontadas ao navegar: o Next as oculta com `<Activity>` (até 3 rotas). O
  estado de cliente é preservado; estado transitório (ex.: modal aberto) deve ser resetado na
  limpeza de um `useLayoutEffect`. Após uma mutação, `revalidatePath` atualiza as rotas afetadas.
- O React não oculta conteúdo de portais: o `ReactPortal` se esconde sozinho quando a página fica
  oculta. Overlays (Loader, Modal) devem sempre usar o `ReactPortal`.
- Regra `react-hooks/set-state-in-effect`: não chame `setState` de forma síncrona no corpo de um
  efeito; atualize em callbacks (`.then`, eventos) ou nos handlers que disparam a ação.
- Client Components também renderizam no servidor: nada de `document`/`window` no render
  (use `hooks/useIsClient`).

## Convenções

- Idioma: documentação, comentários e **mensagens de commit em português**, no presente
  (ex.: "Atualiza pg para 8.23", "Remove express-async-errors").
- Um commit por passo lógico, e o app precisa continuar funcionando a cada fase.
- Não há testes automatizados: validar manualmente no navegador (ver "Fluxo de referência" abaixo).
- Textos da interface em português.
- **Lint e formatação:** `pnpm lint` (ESLint em todos os apps) e `pnpm format` / `pnpm format:check`
  (Prettier, config única na raiz com `prettier-plugin-tailwindcss`, que ordena as classes).
  Cada app tem seu `eslint.config.mjs` (`@eslint/js` + `eslint-config-next` + `eslint-config-prettier`).
  Parâmetros não usados começam com `_` (ex.: `_next`).
- **Hook de pre-commit** (husky): `lint-staged` roda ESLint `--fix` + Prettier só nos arquivos
  staged, com um `.lintstagedrc.json` por app. Não pule o hook com `--no-verify`.
- Fim de linha LF em todo o repositório (`.gitattributes`).

## Plano de refatoração e atualização de dependências

Branch: `refactor/deps`. Atualize o status ao concluir cada fase.

### Decisões tomadas

- **Estrutura final:** monorepo com workspace pnpm, só `apps/web` (Next.js). Lockfile único
  (`pnpm-lock.yaml`) na raiz; código compartilhado, se surgir outro app, vai em `packages/`.
- **Frontend migrado de CRA para Next.js** (no lugar do Vite, para seguir o padrão dos outros projetos
  do autor).
- **Next full-stack** (substitui a API Express e a ideia de deploy separado): Server Components para
  leitura e Server Actions para gravação, direto no PostgreSQL. Um único deploy, que precisa
  alcançar o banco (`DATABASE_URL`). Sem API REST pública: se for preciso, criar Route Handlers em
  `app/api/`.
- **Stack do web**, igual ao projeto `agentes_ia_tabnews`: Next 16 (App Router), React 19,
  JavaScript (`.jsx`), ESLint 9 flat config (`eslint-config-next` + `eslint-config-prettier`),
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
- [ ] **7.** README (setup + deploy).
- [ ] **Opcional:** TypeScript, testes (Vitest), migrations em vez do `schema.sql`.

Observações:

- **Fluxo de referência** (validar a cada mudança no web): listar com contagem, ordenar por nome
  (asc/desc), buscar por nome, estado "nenhum resultado", lista vazia, criar (máscara de telefone,
  validação de nome e e-mail, e-mail duplicado recusado pelo servidor, botão desabilitado sem
  nome), editar (título "Editar <nome>"), id inexistente mostra "Contato não encontrado", excluir
  com modal de confirmação, toasts de sucesso/erro, tela de erro com "Tentar novamente" (simular
  com `docker stop mycontacts-db`).
