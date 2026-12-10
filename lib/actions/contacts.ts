"use server";

import { revalidatePath } from "next/cache";

import { categoryExists } from "@/lib/data/categories";
import {
  deleteContactById,
  findContactIdByEmail,
  insertContact,
  updateContactById,
} from "@/lib/data/contacts";
import { contactSchema, isValidId } from "@/lib/schemas/contact";
import type { ActionResult, ContactData } from "@/lib/types";

type ValidationResult =
  { ok: true; data: ContactData } | { ok: false; error: string };

// Server Actions podem ser chamadas por POST direto, sem passar pelo
// formulário: a entrada é `unknown` e o mesmo schema do cliente é aplicado de novo.
async function validateContact(
  input: unknown,
  currentId: string | null = null,
): Promise<ValidationResult> {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0].message };
  }

  const name = parsed.data.name;
  const email = parsed.data.email.toLowerCase() || null;
  const phone = parsed.data.phone.trim() || null;
  const categoryId = parsed.data.categoryId || null;

  if (categoryId && !(await categoryExists(categoryId))) {
    return { ok: false, error: "Categoria inválida" };
  }
  if (email) {
    const ownerId = await findContactIdByEmail(email);
    if (ownerId && ownerId !== currentId) {
      return { ok: false, error: "Este e-mail já está em uso" };
    }
  }

  return { ok: true, data: { name, email, phone, categoryId } };
}

export async function createContactAction(
  input: unknown,
): Promise<ActionResult> {
  const result = await validateContact(input);
  if (!result.ok) {
    return result;
  }

  await insertContact(result.data);
  revalidatePath("/");
  return { ok: true };
}

export async function updateContactAction(
  id: unknown,
  input: unknown,
): Promise<ActionResult> {
  if (!isValidId(id)) {
    return { ok: false, error: "Contato não encontrado" };
  }

  const result = await validateContact(input, id);
  if (!result.ok) {
    return result;
  }

  const updatedId = await updateContactById(id, result.data);
  if (!updatedId) {
    return { ok: false, error: "Contato não encontrado" };
  }

  revalidatePath("/");
  revalidatePath(`/edit/${id}`);
  return { ok: true };
}

export async function deleteContactAction(id: unknown): Promise<ActionResult> {
  if (!isValidId(id)) {
    return { ok: false, error: "Contato não encontrado" };
  }

  await deleteContactById(id);
  revalidatePath("/");
  return { ok: true };
}
