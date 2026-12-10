# MyContacts

Agenda de contatos com categorias. Monorepo com **workspace pnpm** (`pnpm-workspace.yaml` → `apps/*`):

- `apps/api/`: API REST em Node.js + Express 5 + PostgreSQL (driver `pg`, SQL puro, sem ORM). CommonJS.
- `apps/web/`: front em Next.js 16 (App Router) + React 19 + Tailwind CSS v4, em JavaScript (`.jsx`).
  Todas as telas são Client Components que consomem a API pelo navegador (não usa Server Actions
  nem Route Handlers).

Cada app tem seu `package.json`; o lockfile é único (`pnpm-lock.yaml` na raiz) e o `node_modules`
de cada app só tem links para `node_modules/.pnpm` da raiz.

## Como rodar

Pré-requisitos: Node ≥ 22, Docker e pnpm (`npm i -g pnpm`: o Node 25+ não traz mais o corepack;
a versão fica fixada em `packageManager` no `package.json` da raiz).

```sh
pnpm install                                # na raiz, instala todos os apps do workspace
cp apps/api/.env.example apps/api/.env
cp apps/web/.env.example apps/web/.env.local
pnpm db:up                                  # PostgreSQL 17 via docker compose
pnpm dev                                    # API (:3001) e web (:3000) em paralelo
```

`pnpm dev:api` e `pnpm dev:web` sobem só um deles.

- **Banco:** `localhost:5432`, usuário/senha `root`/`root`, banco `mycontacts`. O
  `apps/api/src/database/schema.sql` é aplicado só na primeira subida (volume `db-data` vazio).
  `pnpm db:reset` apaga o volume e recria o banco; `pnpm db:down` para o container.
- **API:** configuração (porta, origem do CORS, conexão do banco) no `apps/api/.env`, carregado com
  `process.loadEnvFile` em `src/index.js`; variáveis já definidas no ambiente têm prioridade.
  Scripts: `dev` (nodemon), `start` (node, para produção). Rodar um script de um app a partir da
  raiz: `pnpm --filter api <script>`.
- **Web:** `NEXT_PUBLIC_API_URL` (em `apps/web/.env.local`) é embutida no bundle **no build**:
  mudar a URL da API exige novo build. Sem ela, `services/apiClient.js` lança erro explicando o que
  fazer. Scripts: `dev`, `build`, `start`, `lint`.
- **Dependências:** `pnpm --filter <api|web> add <pacote>` (ou `-D` para dev). Nunca usar
  `npm install` dentro de `apps/`.

## Arquitetura

**api** (`apps/api/src`)

- `routes.js`: todas as rotas (`/contacts`, `/categories`).
- `app/controllers`: validação da requisição e resposta HTTP.
- `app/repositories`: acesso ao banco via `database/index.js` (`query(sql, values)`).
- `app/middlewares`: `cors` e `errorHandler`. Handlers async não precisam de try/catch: o Express 5
  envia rejeições ao `errorHandler` (4xx do Express repassados, demais viram 500 em JSON).
- No Express 5, `request.body` é `undefined` sem corpo JSON: desestruture com `request.body ?? {}`.

**web** (`apps/web`)

> O Next 16.5 tem APIs e convenções diferentes das versões antigas: antes de usar algo do Next,
> consulte `apps/web/node_modules/next/dist/docs/` (veja `apps/web/AGENTS.md`).

- `app/`: rotas (`page.jsx` finos, servidor) que renderizam o componente cliente da página
  (`HomePage`, `NewContactPage`, `EditContactPage`) com a lógica num hook ao lado (`use<Pagina>.js`).
  Componentes exclusivos da Home ficam em `app/_home/components`.
- `components/`: componentes compartilhados, estilizados só com classes Tailwind. Estilo comum de
  campos em `components/fieldStyles.js`. `ContactForm` recebe `ref` como prop (React 19, sem
  `forwardRef`) e expõe `setFieldsValues`/`resetFields` via `useImperativeHandle`.
- `app/globals.css`: tokens do tema no `@theme` (cores `primary`, `danger`, `success`, `gray-*`,
  sombras `shadow-card`/`shadow-toast`, animações `animate-*`) e a utility `spinner`.
- `services/`: um service por recurso sobre o `apiClient` (`HttpClient` com atraso artificial de
  500 ms, herdado do original, para exibir os loaders). Os `mappers/` convertem entre a API
  (snake_case) e o domínio (camelCase).
- `hooks/`, `lib/` (`EventManager` + `toast`), `utils/`, `errors/APIError`.
- Sem prop-types: o React 19 não valida mais `propTypes`.

**Armadilhas do Next 16 com Cache Components** (`cacheComponents: true` no `next.config.mjs`):

- Páginas não são desmontadas ao navegar: o Next as oculta com `<Activity>` (até 3 rotas). Os efeitos
  rodam de novo quando a página volta (a Home recarrega a lista assim), mas o estado é preservado.
  Estado transitório (ex.: modal aberto) deve ser resetado na limpeza de um `useLayoutEffect`.
- O React não oculta conteúdo de portais: o `ReactPortal` se esconde sozinho quando a página fica
  oculta. Overlays (Loader, Modal) devem sempre usar o `ReactPortal`.
- `useParams` em rota dinâmica sem `generateStaticParams` precisa de `<Suspense>` acima (veja
  `app/edit/[id]/page.jsx`), senão o build falha.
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

## Plano de refatoração e atualização de dependências

Branch: `refactor/deps`. Atualize o status ao concluir cada fase.

### Decisões tomadas

- **Estrutura final:** monorepo com workspace pnpm, `apps/api` (Express) e `apps/web` (Next.js).
  Cada app tem seu `package.json`; lockfile único (`pnpm-lock.yaml`) na raiz.
- **Deploy separado** de cada app: o web conhece a API só por `NEXT_PUBLIC_API_URL`, a API conhece
  o web só por `CORS_ORIGIN`. Nada de importar código entre apps (código compartilhado vai em `packages/`).
- **Frontend migrado de CRA para Next.js** (no lugar do Vite, para seguir o padrão dos outros projetos
  do autor). O Express continua como API separada: o Next é só o front.
- **Stack do web**, igual ao projeto `agentes_ia_tabnews`: Next 16 (App Router), React 19,
  JavaScript (`.jsx`), ESLint 9 flat config (`eslint-config-next` + `eslint-config-prettier`),
  Prettier, husky + lint-staged, Vitest.
- **Estilização do web com Tailwind CSS v4**, no lugar do styled-components. O tema de
  `assets/styles/themes/default.js` vira tokens no `@theme` do `globals.css` (ex.: `bg-primary`).
  Cada `styles.js` é reescrito como classes no JSX; padrões repetidos viram componentes, não `@apply`.

| Fase | Descrição                                                                                                                                                                                                                                                                                                                        | Status   |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- |
| 0    | Branch + CLAUDE.md + `docker-compose.yml` com Postgres + validação manual do fluxo atual                                                                                                                                                                                                                                         | feita    |
| 1    | API: atualizações seguras (`pg`, `nodemon`, `eslint-plugin-import`) + `.env` (banco, porta, origem CORS) + `.env.example`                                                                                                                                                                                                        | feita    |
| 2    | API: Express 5, remover `express-async-errors`, revisar `errorHandler`                                                                                                                                                                                                                                                           | feita    |
| 3    | Monorepo: `git mv Api apps/api`, `pnpm-workspace.yaml`, `package.json` da raiz com scripts, `pnpm import`, remover `package-lock.json`, fixar `packageManager`                                                                                                                                                                   | feita    |
| 4    | Web em Next.js: criar `apps/web` e migrar páginas (`/`, `/new`, `/edit/[id]`), componentes, hooks e services; trocar React Router por `next/navigation` e `next/link`; remover `forwardRef`/`defaultProps`; trocar styled-components por Tailwind; apagar `Frontend/`                                                            | feita    |
| 5    | ESLint 9 flat config + Prettier + husky/lint-staged nos dois apps                                                                                                                                                                                                                                                                | pendente |
| 6    | Limpeza: renomear `isValidUUUID` na API (os nomes do web já foram corrigidos na Fase 4); tratar `?orderBy` repetido (vira array e gera 500); remover comentários obsoletos; padronizar aspas na API; avaliar remover o atraso artificial do `HttpClient`; `.gitattributes` para fim de linha; escrever o README (setup + deploy) | pendente |
| —    | Opcional: TypeScript, testes (Vitest + Supertest na API)                                                                                                                                                                                                                                                                         | —        |

Observações:

- **Fluxo de referência** (validar a cada mudança no web): listar com contagem, ordenar por nome
  (asc/desc), buscar por nome, estado "nenhum resultado", lista vazia, criar (máscara de telefone,
  validação de nome e e-mail, botão desabilitado sem nome), editar (título "Editar <nome>"), id
  inexistente redireciona para `/` com toast, excluir com modal de confirmação, toasts de
  sucesso/erro, tela de erro com "Tentar novamente" (simular com a API parada ou rede offline).
- Ao voltar para a Home, os dados preservados aparecem por ~500 ms antes da recarga terminar
  (efeito do Activity somado ao atraso artificial do `HttpClient`).
