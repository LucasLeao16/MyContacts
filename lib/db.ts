import "server-only";

import { Pool, type QueryResultRow } from "pg";

const globalForPool = globalThis as typeof globalThis & {
  __mycontactsPool?: Pool;
};

// O pool é criado na primeira consulta (não na importação), para que o build
// funcione sem banco. Fica no globalThis porque o hot reload do dev reavalia
// este módulo e abriria conexões novas a cada edição.
function getPool(): Pool {
  if (!globalForPool.__mycontactsPool) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) {
      throw new Error(
        "DATABASE_URL não está definida. Copie .env.example para .env.local.",
      );
    }
    globalForPool.__mycontactsPool = new Pool({ connectionString });
  }
  return globalForPool.__mycontactsPool;
}

// O tipo da linha é informado por quem consulta: o pg não conhece o schema.
export async function query<Row extends QueryResultRow>(
  text: string,
  values?: unknown[],
): Promise<Row[]> {
  const { rows } = await getPool().query<Row>(text, values);
  return rows;
}
