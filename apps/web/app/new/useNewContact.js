import { useRef } from "react";

import toast from "@/lib/toast";
import ContactsService from "@/services/ContactsService";

export default function useNewContact() {
  const contactFormRef = useRef(null);

  async function handleSubmit(contact) {
    try {
      await ContactsService.createContact(contact);
      contactFormRef.current.resetFields();
      toast({
        type: "success",
        text: "Contato cadastrado com sucesso!",
        duration: 3000,
      });
    } catch (error) {
      toast({
        type: "danger",
        text: `Ocorreu um erro ao cadastrar o contato: ${error.message}`,
        duration: 3000,
      });
    }
  }

  return { contactFormRef, handleSubmit };
}
