import { useParams, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";

import useSafeAsyncAction from "@/hooks/useSafeAsyncAction";
import toast from "@/lib/toast";
import ContactsService from "@/services/ContactsService";

export default function useEditContact() {
  const [isLoading, setIsLoading] = useState(true);
  const [contactName, setContactName] = useState("");
  const contactFormRef = useRef(null);
  const { id } = useParams();
  const router = useRouter();
  const safeAsyncAction = useSafeAsyncAction();

  useEffect(() => {
    const controller = new AbortController();

    async function loadContact() {
      try {
        const contact = await ContactsService.getContactById(
          id,
          controller.signal,
        );
        safeAsyncAction(() => {
          contactFormRef.current.setFieldsValues(contact);
          setIsLoading(false);
          setContactName(contact.name);
        });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
        safeAsyncAction(() => {
          // replace em vez de push: não deixa voltar para uma página sem contato.
          router.replace("/");
          toast({ type: "danger", text: "Contato não encontrado!" });
        });
      }
    }

    loadContact();
    return () => controller.abort();
  }, [id, router, safeAsyncAction]);

  async function handleSubmit(contact) {
    try {
      const contactData = await ContactsService.updateContact(id, contact);
      setContactName(contactData.name);
      toast({
        type: "success",
        text: "Contato editado com sucesso!",
        duration: 3000,
      });
    } catch (error) {
      toast({
        type: "danger",
        text: `Ocorreu um erro ao editar o contato: ${error.message}`,
        duration: 3000,
      });
    }
  }

  return { isLoading, contactName, contactFormRef, handleSubmit };
}
