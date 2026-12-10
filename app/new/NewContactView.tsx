"use client";

import { useState } from "react";

import ContactForm from "@/components/ContactForm";
import { createContactAction } from "@/lib/actions/contacts";
import type { ContactFormValues } from "@/lib/schemas/contact";
import type { Category } from "@/lib/types";
import { toast } from "sonner";

export default function NewContactView({
  categories,
}: {
  categories: Category[];
}) {
  // Trocar a key remonta o formulário, limpando os campos após o cadastro.
  const [formKey, setFormKey] = useState(0);

  async function handleSubmit(contact: ContactFormValues) {
    try {
      const result = await createContactAction(contact);
      if (!result.ok) {
        toast.error(result.error);
        return;
      }
      setFormKey((key) => key + 1);
      toast.success("Contato cadastrado com sucesso!");
    } catch {
      toast.error("Ocorreu um erro ao cadastrar o contato!");
    }
  }

  return (
    <ContactForm
      key={formKey}
      categories={categories}
      buttonLabel="Cadastrar"
      onSubmit={handleSubmit}
    />
  );
}
