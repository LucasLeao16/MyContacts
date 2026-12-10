import "server-only";

import { query } from "@/lib/db";

export async function getCategories() {
  const rows = await query("SELECT id, name FROM categories ORDER BY name");
  return rows.map(({ id, name }) => ({ id, name }));
}

export async function categoryExists(id) {
  const [row] = await query("SELECT 1 FROM categories WHERE id = $1", [id]);
  return Boolean(row);
}
