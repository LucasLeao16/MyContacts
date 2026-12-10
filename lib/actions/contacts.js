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

// Server Actions podem ser chamadas por POST direto, sem passar pelo
// formulário: o mesmo schema do cliente é aplicado de novo aqui.
async function validateContact(input, currentId = null) {
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success) {
    return { error: parsed.error.issues[0].message };
  }

  const name = parsed.data.name;
  const email = parsed.data.email.toLowerCase() || null;
  const phone = parsed.data.phone.trim() || null;
  const categoryId = parsed.data.categoryId || null;

  if (categoryId && !(await categoryExists(categoryId))) {
    return { error: "Categoria inválida" };
  }
  if (email) {
    const ownerId = await findContactIdByEmail(email);
    if (ownerId && ownerId !== currentId) {
      return { error: "Este e-mail já está em uso" };
    }
  }

  return { data: { name, email, phone, categoryId } };
}

export async function createContactAction(input) {
  const { data, error } = await validateContact(input);
  if (error) {
    return { ok: false, error };
  }

  await insertContact(data);
  revalidatePath("/");
  return { ok: true };
}

export async function updateContactAction(id, input) {
  if (!isValidId(id)) {
    return { ok: false, error: "Contato não encontrado" };
  }

  const { data, error } = await validateContact(input, id);
  if (error) {
    return { ok: false, error };
  }

  const updatedId = await updateContactById(id, data);
  if (!updatedId) {
    return { ok: false, error: "Contato não encontrado" };
  }

  revalidatePath("/");
  revalidatePath(`/edit/${id}`);
  return { ok: true };
}

export async function deleteContactAction(id) {
  if (!isValidId(id)) {
    return { ok: false, error: "Contato não encontrado" };
  }

  await deleteContactById(id);
  revalidatePath("/");
  return { ok: true };
}
