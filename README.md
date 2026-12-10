# MyContacts

Agenda de contatos com categorias: listar, buscar, ordenar, cadastrar, editar e excluir.

Aplicação **full-stack em Next.js**: Server Components leem o PostgreSQL direto no servidor e
Server Actions fazem as gravações. Não há API REST separada, então é um único deploy.

## Tecnologias

- [Next.js 16](https://nextjs.org) (App Router, Cache Components) + React 19, em **TypeScript**
- [Tailwind CSS v4](https://tailwindcss.com) para estilos
- **PostgreSQL 17** via driver [`pg`](https://node-postgres.com) (SQL puro, sem ORM), migrations com
  [node-pg-migrate](https://salsita.github.io/node-pg-migrate)
- [zod](https://zod.dev) + [react-hook-form](https://react-hook-form.com) para o formulário, com a
  mesma validação no cliente e no servidor
- [Radix AlertDialog](https://www.radix-ui.com) (modal) e [sonner](https://sonner.emilkowal.ski)
  (toasts)
- [Vitest](https://vitest.dev) + [Testing Library](https://testing-library.com) para testes
- ESLint, Prettier, husky + lint-staged e GitHub Actions

## Pré-requisitos

- **Node.js** 22.22+, 24.15+ ou 26+
- **pnpm**: `npm i -g pnpm` (a versão usada fica fixada no campo `packageManager` do
  `package.json`)
- **Docker** (para o PostgreSQL de desenvolvimento)

## Como rodar

```sh
pnpm install
cp .env.example .env.local   # DATABASE_URL do banco local
pnpm db:up                   # sobe o PostgreSQL 17 via docker compose
pnpm db:migrate              # cria/atualiza as tabelas
pnpm db:seed                 # insere as categorias iniciais
pnpm dev                     # http://localhost:3000
```

O banco local fica em `localhost:5432` (usuário `mycontacts_user`, senha `mycontacts_password`,
banco `mycontacts`). Essas credenciais são só para desenvolvimento.

### Banco de dados

| Comando                         | O que faz                                             |
| ------------------------------- | ----------------------------------------------------- |
| `pnpm db:up` / `pnpm db:down`   | Sobe / para o container do PostgreSQL                 |
| `pnpm db:migrate`               | Aplica as migrations pendentes (`db/migrations/`)     |
| `pnpm db:migrate:create <nome>` | Cria uma migration nova em SQL                        |
| `pnpm db:seed`                  | Insere as categorias iniciais (idempotente)           |
| `pnpm db:reset`                 | Apaga o volume e recria tudo do zero (migrate + seed) |

Nunca edite uma migration já aplicada: crie outra.

## Testes e qualidade

```sh
pnpm test          # roda os testes uma vez
pnpm test:watch    # modo watch
pnpm lint          # ESLint
pnpm typecheck     # tipos do Next (next typegen) + tsc
pnpm format        # Prettier (format:check só verifica)
```

Os testes ficam em `tests/`, espelhando a estrutura do código, e **não precisam de banco**:

- unitários do schema zod, da máscara de telefone e das Server Actions (com a camada de dados
  simulada via `vi.mock`);
- de componente para o formulário de contato, com Testing Library em jsdom.

No commit, o hook do husky roda ESLint e Prettier nos arquivos alterados e os testes relacionados a
eles. No GitHub, o workflow de CI (`.github/workflows/ci.yml`) roda lint, typecheck, formatação,
testes e build em pull requests e em pushes na `main`.

## Estrutura

```
app/              rotas (Server Components) e as views cliente de cada página
components/       componentes compartilhados (formulário, modal, botões…)
lib/
  actions/        Server Actions (gravações)
  data/           consultas ao banco (somente servidor)
  schemas/        schema zod do contato, usado no cliente e no servidor
  db.ts           pool de conexões do pg
  types.ts        tipos do domínio
utils/            funções utilitárias (máscara de telefone)
db/               migrations e seed
tests/            testes do Vitest
```

## Deploy

O projeto não está publicado, mas o procedimento para colocá-lo no ar é este:

1. **Banco:** crie um PostgreSQL gerenciado (Neon, Supabase, RDS, Railway etc.) e obtenha a URL de
   conexão. Serviços gerenciados costumam exigir SSL: acrescente `?sslmode=require` à URL se for o
   caso.
2. **Tabelas e dados iniciais:** rode as migrations e o seed apontando para esse banco, uma vez
   (e as migrations de novo a cada deploy que trouxer migrations novas):

   ```sh
   DATABASE_URL="postgres://..." pnpm db:migrate
   DATABASE_URL="postgres://..." pnpm db:seed
   ```

3. **Aplicação:** o app precisa de um servidor Node.js (Server Components e Server Actions não
   funcionam em export estático). Duas opções:
   - **Vercel** (ou plataforma similar): importe o repositório e defina a variável de ambiente
     `DATABASE_URL`. Os comandos de install e build são detectados automaticamente.
   - **Servidor próprio**: com Node e pnpm instalados e `DATABASE_URL` definida no ambiente:

     ```sh
     pnpm install --frozen-lockfile
     pnpm build
     pnpm start   # porta 3000 por padrão; use -p para outra
     ```

O build não precisa de acesso ao banco: a `DATABASE_URL` só é lida em tempo de execução, no
servidor. Nunca dê o prefixo `NEXT_PUBLIC_` a ela, pois isso a exporia no navegador.

## Licença

MIT
