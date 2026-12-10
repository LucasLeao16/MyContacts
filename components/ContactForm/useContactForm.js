import { useState } from "react";

import useErrors from "@/hooks/useErrors";
import formatPhone from "@/utils/formatPhone";
import isEmailValid from "@/utils/isEmailValid";

export default function useContactForm(defaultValues, onSubmit) {
  const [name, setName] = useState(defaultValues?.name ?? "");
  const [email, setEmail] = useState(defaultValues?.email ?? "");
  const [phone, setPhone] = useState(formatPhone(defaultValues?.phone ?? ""));
  const [categoryId, setCategoryId] = useState(defaultValues?.categoryId ?? "");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { errors, setError, removeError, getErrorMessageByFieldName } =
    useErrors();

  const isFormValid = Boolean(name) && errors.length === 0;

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
    try {
      await onSubmit({ name, email, phone, categoryId });
    } finally {
      setIsSubmitting(false);
    }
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
    categoryId,
    setCategoryId,
    isFormValid,
  };
}
