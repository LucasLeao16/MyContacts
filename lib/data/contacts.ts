import "server-only";

import { query } from "@/lib/db";
import type { Contact, ContactData, OrderBy } from "@/lib/types";

// Linha do SELECT_CONTACT, como o pg a devolve.
type ContactRow = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  category_id: string | null;
  category_name: string | null;
};

type IdRow = { id: string };

const SELECT_CONTACT = `
  SELECT contacts.id, contacts.name, contacts.email, contacts.phone,
         contacts.category_id, categories.name AS category_name
  FROM contacts
  LEFT JOIN categories ON categories.id = contacts.category_id`;

// Banco (snake_case) -> domínio (camelCase), como o ContactMapper fazia no front.
function toDomain(row: ContactRow): Contact {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    phone: row.phone,
    category: { id: row.category_id, name: row.category_name },
  };
}

export async function getContacts(
  orderBy: OrderBy = "asc",
): Promise<Contact[]> {
  const direction = orderBy === "desc" ? "DESC" : "ASC";
  const rows = await query<ContactRow>(
    `${SELECT_CONTACT} ORDER BY contacts.name ${direction}`,
  );
  return rows.map(toDomain);
}

export async function getContactById(id: string): Promise<Contact | null> {
  const [row] = await query<ContactRow>(
    `${SELECT_CONTACT} WHERE contacts.id = $1`,
    [id],
  );
  return row ? toDomain(row) : null;
}

export async function findContactIdByEmail(
  email: string,
): Promise<string | null> {
  const [row] = await query<IdRow>("SELECT id FROM contacts WHERE email = $1", [
    email,
  ]);
  return row?.id ?? null;
}

export async function insertContact({
  name,
  email,
  phone,
  categoryId,
}: ContactData): Promise<string> {
  const [row] = await query<IdRow>(
    `INSERT INTO contacts (name, email, phone, category_id)
     VALUES ($1, $2, $3, $4)
     RETURNING id`,
    [name, email, phone, categoryId],
  );
  return row.id;
}

export async function updateContactById(
  id: string,
  { name, email, phone, categoryId }: ContactData,
): Promise<string | null> {
  const [row] = await query<IdRow>(
    `UPDATE contacts
     SET name = $1, email = $2, phone = $3, category_id = $4
     WHERE id = $5
     RETURNING id`,
    [name, email, phone, categoryId, id],
  );
  return row?.id ?? null;
}

export async function deleteContactById(id: string): Promise<void> {
  await query("DELETE FROM contacts WHERE id = $1", [id]);
}
