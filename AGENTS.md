# MyContacts: instruções para agentes

Agenda de contatos em **Next.js full-stack** (Server Components + Server Actions) com PostgreSQL,
em TypeScript, gerenciada com **pnpm** (nunca `npm install`).

**Leia o `CLAUDE.md` antes de começar:** ele é a referência do projeto (como rodar, arquitetura,
armadilhas do Next 16 com Cache Components, convenções e o histórico do plano de refatoração). O `README.md` cobre
setup, migrations, testes e deploy.

Antes de concluir uma mudança, rode `pnpm lint`, `pnpm typecheck`, `pnpm format:check`, `pnpm test`
e `pnpm build` (o mesmo que o CI). Mudanças saem da `main` em uma branch própria, com pull request.
Documentação, comentários, textos da interface e mensagens de commit são em português.

Os blocos abaixo são gerados e mantidos pelo próprio Next (`next dev`): não os edite.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
