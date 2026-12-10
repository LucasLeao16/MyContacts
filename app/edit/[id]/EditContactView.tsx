"use client";

import ContactForm from "@/components/ContactForm";
import { updateContactAction } from "@/lib/actions/contacts";
import type { ContactFormValues } from "@/lib/schemas/contact";
import type { Category, Contact } from "@/lib/types";
import { toast } from "sonner";

export default function EditContactView({
  contact,
  categories,
}: {
  contact: Contact;
  categories: Category[];
}) {
  async function handleSubmit(values: ContactFormValues) {
    try {
      const result = await updateContactAction(contact.id, values);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      // A Server Action revalida a rota: o título "Editar <nome>" vem atualizado.
      toast.success("Contato editado com sucesso!");
    } catch {
      toast.error("Ocorreu um erro ao editar o contato!");
    }
  }

  return (
    <ContactForm
      categories={categories}
      defaultValues={{
        name: contact.name,
        email: contact.email,
        phone: contact.phone,
        categoryId: contact.category.id,
      }}
      buttonLabel="Salvar alterações"
      onSubmit={handleSubmit}
    />
  );
}
