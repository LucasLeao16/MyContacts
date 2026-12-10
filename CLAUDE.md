# MyContacts

Agenda de contatos com categorias. Monorepo com dois projetos independentes:

- `Api/`: API REST em Node.js + Express + PostgreSQL (driver `pg`, SQL puro, sem ORM). CommonJS.
- `Frontend/`: SPA em React + styled-components + React Router. Hoje usa Create React App (`react-scripts`).

## Como rodar

1. **Banco:** PostgreSQL local em `localhost:5432`, usuário/senha `root`/`root`, banco `mycontacts`.
   O schema fica em `Api/src/database/schema.sql` (usa a extensão `uuid-ossp`).
2. **API:** `cd Api && cp .env.example .env && npm install && npm start` → http://localhost:3001 (nodemon).
   A configuração (porta, origem do CORS e conexão do banco) vem do `Api/.env`, carregado com
   `process.loadEnvFile` em `src/index.js`. Variáveis já definidas no ambiente têm prioridade.
3. **Frontend:** `cd Frontend && npm install && npm start` → http://localhost:3000.

> O Frontend aponta para `http://localhost:3001`, fixo em `Frontend/src/services/*Service.js`.
> Isso vai para `VITE_API_URL` na Fase 3.

## Arquitetura

**Api** (`Api/src`)
- `routes.js`: todas as rotas (`/contacts`, `/categories`).
- `app/controllers`: validação da requisição e resposta HTTP.
- `app/repositories`: acesso ao banco via `database/index.js` (`query(sql, values)`).
- `app/middlewares`: `cors` e `errorHandler`.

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

| Fase | Descrição | Status |
|------|-----------|--------|
| 0 | Branch + CLAUDE.md + validação manual do fluxo atual | em andamento |
| 1 | API: atualizações seguras (`pg`, `nodemon`, `eslint-plugin-import`) + `.env` (banco, porta, origem CORS) + `.env.example` | feita |
| 2 | API: Express 5, remover `express-async-errors`, revisar `errorHandler` | pendente |
| 3 | Frontend: migrar de CRA para Vite (`VITE_API_URL`), React 18.3.1, styled-components 6.7 | pendente |
| 3.5 | pnpm: workspace na raiz (`pnpm-workspace.yaml`), `pnpm import`, remover `package-lock.json`, fixar `packageManager` | pendente |
| 4 | Frontend: React 19 (remover `defaultProps` e `forwardRef`) + React Router 7; decidir o futuro do `prop-types` | pendente |
| 5 | ESLint 9+ com flat config (`eslint.config.js`) + Prettier nos dois projetos | pendente |
| 6 | Limpeza: renomear `utilits/`, `useErros`, `useSafeAsyncaction`, `isValidUUUID`; remover comentários obsoletos; padronizar aspas na API; escrever o README | pendente |
| — | Opcional: TypeScript, testes (Vitest/Supertest), Docker Compose para o Postgres | — |

Observações:
- O pnpm fica **depois** do Vite, porque o CRA quebra com o `node_modules` estrito do pnpm.
- O Node local é o v26, que não traz o corepack: instale o pnpm com `npm i -g pnpm`.
- Hoje não existe configuração de ESLint nem de Prettier no repositório (só as dependências).
