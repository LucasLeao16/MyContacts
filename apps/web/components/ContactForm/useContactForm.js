import { useEffect, useImperativeHandle, useState } from "react";

import useErrors from "@/hooks/useErrors";
import useSafeAsyncAction from "@/hooks/useSafeAsyncAction";
import useSafeAsyncState from "@/hooks/useSafeAsyncState";
import CategoriesService from "@/services/CategoriesService";
import formatPhone from "@/utils/formatPhone";
import isEmailValid from "@/utils/isEmailValid";

export default function useContactForm(onSubmit, ref) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useSafeAsyncState([]);
  const [isLoadingCategories, setIsLoadingCategories] = useSafeAsyncState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const safeAsyncAction = useSafeAsyncAction();
  const { errors, setError, removeError, getErrorMessageByFieldName } =
    useErrors();

  const isFormValid = Boolean(name) && errors.length === 0;

  useImperativeHandle(
    ref,
    () => ({
      setFieldsValues(contact) {
        setName(contact.name ?? "");
        setEmail(contact.email ?? "");
        setPhone(formatPhone(contact.phone ?? ""));
        setCategoryId(contact.category.id ?? "");
      },
      resetFields() {
        setName("");
        setEmail("");
        setPhone("");
        setCategoryId("");
      },
    }),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();

    async function loadCategories() {
      try {
        const categoriesList = await CategoriesService.listCategories(
          controller.signal,
        );
        safeAsyncAction(() => setCategories(categoriesList));
      } catch {
        // Sem categorias o formulário continua utilizável ("Sem categoria").
      } finally {
        safeAsyncAction(() => setIsLoadingCategories(false));
      }
    }

    loadCategories();
    return () => controller.abort();
  }, [setCategories, setIsLoadingCategories, safeAsyncAction]);

  function handleNameChange(event) {
    setName(event.target.value);
    if (!event.target.value) {
      setError({ field: "name", message: "Nome é obrigatório" });
    } else {
      removeError("name");
    }
  }

  function handleEmailChange(event) {
    // O e-mail é opcional, mas, se informado, precisa ser válido.
    setEmail(event.target.value.toLowerCase());
    if (event.target.value && !isEmailValid(event.target.value)) {
      setError({ field: "email", message: "E-mail inválido" });
    } else {
      removeError("email");
    }
  }

  function handlePhoneChange(event) {
    setPhone(formatPhone(event.target.value));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setIsSubmitting(true);
    await onSubmit({ name, email, phone, categoryId });
    setIsSubmitting(false);
  }

  return {
    handleSubmit,
    getErrorMessageByFieldName,
    name,
    handleNameChange,
    isSubmitting,
    email,
    handleEmailChange,
    phone,
    handlePhoneChange,
    isLoadingCategories,
    categoryId,
    setCategoryId,
    categories,
    isFormValid,
  };
}
