// Tipos do domínio. Só tipos: podem ser importados por Client Components.

export type Category = {
  id: string;
  name: string;
};

export type Contact = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  // LEFT JOIN: contato sem categoria vem com id e name nulos.
  category: { id: string | null; name: string | null };
};

// Contato validado e normalizado, pronto para gravar (vazio vira null).
export type ContactData = {
  name: string;
  email: string | null;
  phone: string | null;
  categoryId: string | null;
};

export type OrderBy = "asc" | "desc";

// Retorno das Server Actions; erros inesperados são lançados.
export type ActionResult = { ok: true } | { ok: false; error: string };
