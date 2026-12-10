"use client";

import { useState } from "react";

import ContactForm from "@/components/ContactForm";
import { createContactAction } from "@/lib/actions/contacts";
import toast from "@/lib/toast";

export default function NewContactView({ categories }) {
  // Trocar a key remonta o formulário, limpando os campos após o cadastro.
  const [formKey, setFormKey] = useState(0);

  async function handleSubmit(contact) {
    try {
      const result = await createContactAction(contact);
      if (!result.ok) {
        toast({ type: "danger", text: result.error, duration: 3000 });
        return;
      }
      setFormKey((key) => key + 1);
      toast({
        type: "success",
        text: "Contato cadastrado com sucesso!",
        duration: 3000,
      });
    } catch {
      toast({
        type: "danger",
        text: "Ocorreu um erro ao cadastrar o contato!",
        duration: 3000,
      });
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
