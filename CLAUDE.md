# MyContacts

Agenda de contatos com categorias. Monorepo com dois projetos independentes:

- `Api/`: API REST em Node.js + Express 5 + PostgreSQL (driver `pg`, SQL puro, sem ORM). CommonJS.
- `Frontend/`: SPA em React + styled-components + React Router. Hoje usa Create React App (`react-scripts`).

## Como rodar

1. **Banco:** `docker compose up -d` na raiz sobe o PostgreSQL 17 em `localhost:5432`
   (usuário/senha `root`/`root`, banco `mycontacts`). O `Api/src/database/schema.sql` é aplicado
   automaticamente só na primeira subida (volume `db-data` vazio). Para recriar do zero:
   `docker compose down -v && docker compose up -d`.
2. **API:** `cd Api && cp .env.example .env && npm install && npm start` → http://localhost:3001 (nodemon).
   A configuração (porta, origem do CORS e conexão do banco) vem do `Api/.env`, carregado com
   `process.loadEnvFile` em `src/index.js`. Variáveis já definidas no ambiente têm prioridade.
3. **Frontend:** `cd Frontend && npm install && npm start` → http://localhost:3000.

> O Frontend aponta para `http://localhost:3001`, fixo em `Frontend/src/services/*Service.js`.
> Isso vai para `NEXT_PUBLIC_API_URL` na Fase 4 (migração para Next.js).

## Arquitetura

**Api** (`Api/src`)
- `routes.js`: todas as rotas (`/contacts`, `/categories`).
- `app/controllers`: validação da requisição e resposta HTTP.
- `app/repositories`: acesso ao banco via `database/index.js` (`query(sql, values)`).
- `app/middlewares`: `cors` e `errorHandler`. Handlers async não precisam de try/catch: o Express 5
  envia rejeições ao `errorHandler` (4xx do Express repassados, demais viram 500 em JSON).
- No Express 5, `request.body` é `undefined` sem corpo JSON: desestruture com `request.body ?? {}`.

**Frontend** (`Frontend/src`)
- `pages/<Pagina>/index.js` + `use<Pagina>.js`: a lógica da página fica no hook, o JSX no componente.
- `components/<Componente>/index.js` + `styles.js`: estilos sempre em styled-components.
- `services/`: um service por recurso, usando `services/utils/HttpClient`. Os `mappers/` convertem
  entre o formato da API (snake_case) e o domínio (camelCase).
- `hooks/`: hooks reutilizáveis. `lib/EventManager` + `utilits/toast` formam o sistema de toasts.

## Convenções

- Idioma: documentação, comentários e **mensagens de commit em português**, no presente
  (ex.: "Atualiza pg para 8.23", "Remove express-async-errors").
- Um commit por passo lógico, e o app precisa continuar funcionando a cada fase.
- Não há testes automatizados: validar manualmente o fluxo de listar, criar, editar e excluir
  contatos e de filtrar e ordenar.

## Plano de refatoração e atualização de dependências

Branch: `refactor/deps`. Atualize o status ao concluir cada fase.

### Decisões tomadas
- **Estrutura final:** monorepo com workspace pnpm, `apps/api` (Express) e `apps/web` (Next.js).
  Cada app tem seu `package.json`; lockfile único (`pnpm-lock.yaml`) na raiz.
- **Deploy separado** de cada app: o web conhece a API só por `NEXT_PUBLIC_API_URL`, a API conhece
  o web só por `CORS_ORIGIN`. Nada de importar código entre apps (código compartilhado vai em `packages/`).
- **Frontend migra de CRA para Next.js** (no lugar do Vite, para seguir o padrão dos outros projetos
  do autor). O Express continua como API separada: o Next é só o front.
- **Stack do web**, igual ao projeto `agentes_ia_tabnews`: Next 16 (App Router), React 19,
  JavaScript (`.jsx`), ESLint 9 flat config (`eslint-config-next` + `eslint-config-prettier`),
  Prettier, husky + lint-staged, Vitest.
- **Estilização do web com Tailwind CSS v4**, no lugar do styled-components. O tema de
  `assets/styles/themes/default.js` vira tokens no `@theme` do `globals.css` (ex.: `bg-primary`).
  Cada `styles.js` é reescrito como classes no JSX; padrões repetidos viram componentes, não `@apply`.

| Fase | Descrição | Status |
|------|-----------|--------|
| 0 | Branch + CLAUDE.md + `docker-compose.yml` com Postgres + validação manual do fluxo atual | feita |
| 1 | API: atualizações seguras (`pg`, `nodemon`, `eslint-plugin-import`) + `.env` (banco, porta, origem CORS) + `.env.example` | feita |
| 2 | API: Express 5, remover `express-async-errors`, revisar `errorHandler` | feita |
| 3 | Monorepo: `git mv Api apps/api`, `pnpm-workspace.yaml`, `package.json` da raiz com scripts, `pnpm import`, remover `package-lock.json`, fixar `packageManager` | pendente |
| 4 | Web em Next.js: criar `apps/web` e migrar páginas (`/`, `/new`, `/edit/[id]`), componentes, hooks e services; trocar React Router por `next/navigation` e `next/link`; remover `forwardRef`/`defaultProps`; trocar styled-components por Tailwind; apagar `Frontend/` | pendente |
| 5 | ESLint 9 flat config + Prettier + husky/lint-staged nos dois apps | pendente |
| 6 | Limpeza: renomear `utilits/`, `useErros`, `useSafeAsyncaction`, `isValidUUUID`; remover comentários obsoletos; padronizar aspas na API; escrever o README (setup + deploy) | pendente |
| — | Opcional: TypeScript, testes (Vitest + Supertest na API) | — |

Observações:
- **Referência para a Fase 4** (validado na Fase 0, o novo web deve se comportar igual): listar com
  contagem, ordenar por nome (asc/desc), buscar por nome, estado "nenhum resultado", criar (máscara de
  telefone, botão desabilitado sem nome), editar (título "Editar <nome>"), excluir com modal de
  confirmação, toasts de sucesso/erro, tela de erro com "Tentar novamente".
- **Problemas do Frontend atual a corrigir na Fase 4:** props não-DOM vazando para o HTML
  (`isLeaving`, `justifyContent`, `orderBy`, `danger`); propTypes errados (`email` obrigatório mas
  pode ser `null`, `contactBeingDeleted` obrigatório mas começa `undefined`); typo "dejsa" no modal;
  toasts misturando inglês e português ("Contact edited successfully!").
- O `Frontend/` (CRA) fica **fora** do workspace pnpm até ser substituído na Fase 4, porque o CRA
  quebra com o `node_modules` estrito do pnpm.
- O Node local é o v26, que não traz o corepack: instale o pnpm com `npm i -g pnpm`.
