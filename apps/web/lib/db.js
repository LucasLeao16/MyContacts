import "server-only";

import { Pool } from "pg";

// O pool é criado na primeira consulta (não na importação), para que o build
// funcione sem banco. Fica no globalThis porque o hot reload do dev reavalia
// este módulo e abriria conexões novas a cada edição.
function getPool() {
  if (!globalThis.__mycontactsPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL não está definida. Copie apps/web/.env.example para apps/web/.env.local.",
      );
    }
    globalThis.__mycontactsPool = new Pool({ connectionString });
  }
  return globalThis.__mycontactsPool;
}

export async function query(text, values) {
  const { rows } = await getPool().query(text, values);
  return rows;
}
