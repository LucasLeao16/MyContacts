"use server";

import { revalidatePath } from "next/cache";

import { categoryExists } from "@/lib/data/categories";
import {
  deleteContactById,
  findContactIdByEmail,
  insertContact,
  updateContactById,
} from "@/lib/data/contacts";
import isEmailValid from "@/utils/isEmailValid";
import isValidUUID from "@/utils/isValidUUID";

// Server Actions podem ser chamadas por POST direto, sem passar pelo
// formulário: a validação do servidor é a que vale, a do cliente é só UX.
async function validateContact(input, currentId = null) {
  const name = String(input?.name ?? "").trim();
  const email =
    String(input?.email ?? "")
      .trim()
      .toLowerCase() || null;
  const phone = String(input?.phone ?? "").trim() || null;
  const categoryId = input?.categoryId || null;

  if (!name) {
    return { error: "Nome é obrigatório" };
  }
  if (email && !isEmailValid(email)) {
    return { error: "E-mail inválido" };
  }
  if (
    categoryId &&
    (!isValidUUID(categoryId) || !(await categoryExists(categoryId)))
  ) {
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
  if (!isValidUUID(id)) {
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
  if (!isValidUUID(id)) {
    return { ok: false, error: "Contato não encontrado" };
  }

  await deleteContactById(id);
  revalidatePath("/");
  return { ok: true };
}
