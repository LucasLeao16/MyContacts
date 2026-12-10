import { z } from "zod";

// Usado no formulário (react-hook-form) e revalidado na Server Action.
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório"),
  email: z.union([z.literal(""), z.email("E-mail inválido")]),
  phone: z.string(),
  categoryId: z.union([z.literal(""), z.guid("Categoria inválida")]),
});

// Ids vêm do Postgres (uuid); guid aceita qualquer UUID bem formado.
export const contactIdSchema = z.guid();

export function isValidId(id) {
  return contactIdSchema.safeParse(id).success;
}
