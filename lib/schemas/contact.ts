import { z } from "zod";

// Usado no formulário (react-hook-form) e revalidado na Server Action.
export const contactSchema = z.object({
  name: z.string().trim().min(1, "Nome é obrigatório"),
  email: z.union([z.literal(""), z.email("E-mail inválido")]),
  phone: z.string(),
  categoryId: z.union([z.literal(""), z.guid("Categoria inválida")]),
});

// Valores do formulário: o que o usuário digita e o que a Server Action recebe.
export type ContactFormValues = z.infer<typeof contactSchema>;

// Ids vêm do Postgres (uuid); guid aceita qualquer UUID bem formado.
export const contactIdSchema = z.guid();

export function isValidId(id: unknown): id is string {
  return contactIdSchema.safeParse(id).success;
}
