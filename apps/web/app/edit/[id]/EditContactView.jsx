"use client";

import ContactForm from "@/components/ContactForm";
import { updateContactAction } from "@/lib/actions/contacts";
import toast from "@/lib/toast";

export default function EditContactView({ contact, categories }) {
  async function handleSubmit(values) {
    try {
      const result = await updateContactAction(contact.id, values);
      if (!result.ok) {
        toast({ type: "danger", text: result.error, duration: 3000 });
        return;
      }
      // A Server Action revalida a rota: o título "Editar <nome>" vem atualizado.
      toast({
        type: "success",
        text: "Contato editado com sucesso!",
        duration: 3000,
      });
    } catch {
      toast({
        type: "danger",
        text: "Ocorreu um erro ao editar o contato!",
        duration: 3000,
      });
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
