"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";

import { contactSchema, type ContactFormValues } from "@/lib/schemas/contact";
import type { Category } from "@/lib/types";
import formatPhone from "@/utils/formatPhone";

import Button from "../Button";
import FormGroup from "../FormGroup";
import Input from "../Input";
import Select from "../Select";

type ContactFormProps = {
  categories: Category[];
  // Na edição, os valores vêm do banco: campos opcionais podem ser null.
  defaultValues?: {
    name: string;
    email: string | null;
    phone: string | null;
    categoryId: string | null;
  };
  buttonLabel: string;
  onSubmit: (values: ContactFormValues) => void | Promise<void>;
};

// As categorias vêm do Server Component da página; defaultValues preenche a edição.
export default function ContactForm({
  categories,
  defaultValues,
  buttonLabel,
  onSubmit,
}: ContactFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    resolver: zodResolver(contactSchema),
    mode: "onChange",
    defaultValues: {
      name: defaultValues?.name ?? "",
      email: defaultValues?.email ?? "",
      phone: formatPhone(defaultValues?.phone ?? ""),
      categoryId: defaultValues?.categoryId ?? "",
    },
  });

  const emailField = register("email");
  const phoneField = register("phone");

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-4"
    >
      {/* O fieldset desabilita todos os campos enquanto a Server Action roda. */}
      <fieldset disabled={isSubmitting} className="contents">
        <FormGroup error={errors.name?.message}>
          <Input
            aria-label="Nome"
            error={Boolean(errors.name)}
            placeholder="Nome *"
            {...register("name")}
          />
        </FormGroup>

        <FormGroup error={errors.email?.message}>
          <Input
            type="email"
            aria-label="Email"
            error={Boolean(errors.email)}
            placeholder="Email"
            {...emailField}
            onChange={(event) => {
              event.target.value = event.target.value.toLowerCase();
              return emailField.onChange(event);
            }}
          />
        </FormGroup>

        <FormGroup>
          <Input
            type="tel"
            aria-label="Telefone"
            placeholder="Telefone"
            maxLength={15}
            {...phoneField}
            onChange={(event) => {
              event.target.value = formatPhone(event.target.value);
              return phoneField.onChange(event);
            }}
          />
        </FormGroup>

        <FormGroup>
          <Select aria-label="Categoria" {...register("categoryId")}>
            <option value="">Sem categoria</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </Select>
        </FormGroup>
      </fieldset>

      <Button
        type="submit"
        className="mt-2 w-full"
        disabled={!isValid}
        isLoading={isSubmitting}
      >
        {buttonLabel}
      </Button>
    </form>
  );
}
