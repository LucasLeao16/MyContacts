import "server-only";

import { query } from "@/lib/db";

const SELECT_CONTACT = `
  SELECT contacts.id, contacts.name, contacts.email, contacts.phone,
         contacts.category_id, categories.name AS category_name
  FROM contacts
  LEFT JOIN categories ON categories.id = contacts.category_id`;

// Banco (snake_case) -> domínio (camelCase), como o ContactMapper fazia no front.
function toDomain(row) {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    category: { id: row.category_id, name: row.category_name },
  };
}

export async function getContacts(orderBy = "asc") {
  const direction = orderBy === "desc" ? "DESC" : "ASC";
  const rows = await query(
    `${SELECT_CONTACT} ORDER BY contacts.name ${direction}`,
  );
  return rows.map(toDomain);
}

export async function getContactById(id) {
  const [row] = await query(`${SELECT_CONTACT} WHERE contacts.id = $1`, [id]);
  return row ? toDomain(row) : null;
}

export async function findContactIdByEmail(email) {
  const [row] = await query("SELECT id FROM contacts WHERE email = $1", [
    email,
  ]);
  return row?.id ?? null;
}

export async function insertContact({ name, email, phone, categoryId }) {
  const [row] = await query(
    `INSERT INTO contacts (name, email, phone, category_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [name, email, phone, categoryId],
  );
  return row.id;
}

export async function updateContactById(
  id,
  { name, email, phone, categoryId },
) {
  const [row] = await query(
    `UPDATE contacts
     SET name = $1, email = $2, phone = $3, category_id = $4
     WHERE id = $5
     RETURNING id`,
    [name, email, phone, categoryId, id],
  );
  return row?.id ?? null;
}

export async function deleteContactById(id) {
  await query("DELETE FROM contacts WHERE id = $1", [id]);
}
