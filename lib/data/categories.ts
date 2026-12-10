import "server-only";

import { query } from "@/lib/db";
import type { Category } from "@/lib/types";

export async function getCategories(): Promise<Category[]> {
  const rows = await query<Category>(
    "SELECT id, name FROM categories ORDER BY name",
  );
  return rows.map(({ id, name }) => ({ id, name }));
}

export async function categoryExists(id: string): Promise<boolean> {
  const [row] = await query("SELECT 1 FROM categories WHERE id = $1", [id]);
  return Boolean(row);
}
