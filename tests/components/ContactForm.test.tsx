// @vitest-environment jsdom
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ComponentProps } from "react";
import { describe, expect, it, vi } from "vitest";

import ContactForm from "@/components/ContactForm";
import type { Category } from "@/lib/types";

type ContactFormProps = ComponentProps<typeof ContactForm>;

const categories: Category[] = [
  { id: "c4ca4238-a0b9-4382-8dcc-509a6f75849b", name: "Família" },
  { id: "c81e728d-9d4c-4f63-9f2a-1c2d3e4f5a6b", name: "Trabalho" },
];

function renderForm(props: Partial<ContactFormProps> = {}) {
  const user = userEvent.setup();
  const {
    buttonLabel = "Cadastrar",
    onSubmit = vi.fn<ContactFormProps["onSubmit"]>(),
  } = props;
  render(
    <ContactForm
      categories={categories}
      {...props}
      buttonLabel={buttonLabel}
      onSubmit={onSubmit}
    />,
  );
  return {
    user,
    onSubmit,
    name: screen.getByRole("textbox", { name: "Nome" }),
    email: screen.getByRole("textbox", { name: "Email" }),
    phone: screen.getByRole("textbox", { name: "Telefone" }),
    category: screen.getByRole<HTMLSelectElement>("combobox", {
      name: "Categoria",
    }),
    button: screen.getByRole("button", { name: buttonLabel }),
  };
}

describe("ContactForm", () => {
  it("lista as categorias recebidas e a opção sem categoria", () => {
    const { category } = renderForm();

    expect(
      Array.from(category.options).map((option) => option.textContent),
    ).toEqual(["Sem categoria", "Família", "Trabalho"]);
  });

  it("desabilita o botão enquanto não há nome", async () => {
    const { user, name, button } = renderForm();

    expect(button).toBeDisabled();
    await user.type(name, "Maria");
    expect(button).toBeEnabled();
    await user.clear(name);
    expect(button).toBeDisabled();
  });

  it("mostra erro de nome obrigatório ao apagar o nome", async () => {
    const { user, name } = renderForm();

    await user.type(name, "M");
    await user.clear(name);

    expect(await screen.findByText("Nome é obrigatório")).toBeInTheDocument();
    expect(name).toHaveAttribute("aria-invalid", "true");
  });

  it("valida o e-mail e o converte para minúsculas", async () => {
    const { user, name, email, button } = renderForm();

    await user.type(name, "Maria");
    await user.type(email, "MARIA@");
    expect(email).toHaveValue("maria@");
    expect(await screen.findByText("E-mail inválido")).toBeInTheDocument();
    expect(button).toBeDisabled();

    await user.type(email, "Example.com");
    expect(email).toHaveValue("maria@example.com");
    await waitFor(() => expect(button).toBeEnabled());
    expect(screen.queryByText("E-mail inválido")).not.toBeInTheDocument();
  });

  it("aplica a máscara de telefone ao digitar", async () => {
    const { user, phone } = renderForm();

    await user.type(phone, "11987654321");

    expect(phone).toHaveValue("(11) 98765-4321");
  });

  it("envia os dados validados", async () => {
    const { user, onSubmit, name, email, phone, category, button } =
      renderForm();

    await user.type(name, "  Maria Silva ");
    await user.type(email, "maria@example.com");
    await user.type(phone, "1133334444");
    await user.selectOptions(category, "Trabalho");
    await user.click(button);

    expect(onSubmit).toHaveBeenCalledOnce();
    expect(vi.mocked(onSubmit).mock.calls[0][0]).toEqual({
      name: "Maria Silva",
      email: "maria@example.com",
      phone: "(11) 3333-4444",
      categoryId: categories[1].id,
    });
  });

  it("preenche os campos com defaultValues na edição", async () => {
    const { name, email, phone, category, button } = renderForm({
      buttonLabel: "Salvar alterações",
      defaultValues: {
        name: "João",
        email: "joao@example.com",
        phone: "11987654321",
        categoryId: categories[0].id,
      },
    });

    expect(name).toHaveValue("João");
    expect(email).toHaveValue("joao@example.com");
    expect(phone).toHaveValue("(11) 98765-4321");
    expect(category).toHaveValue(categories[0].id);
    await waitFor(() => expect(button).toBeEnabled());
  });

  it("desabilita os campos enquanto envia", async () => {
    let finishSubmit = () => {};
    const onSubmit = vi.fn(
      () =>
        new Promise<void>((resolve) => {
          finishSubmit = resolve;
        }),
    );
    const { user, name, email, button } = renderForm({ onSubmit });

    await user.type(name, "Maria");
    await user.click(button);

    expect(name).toBeDisabled();
    expect(email).toBeDisabled();
    expect(button).toBeDisabled();

    finishSubmit();
    await waitFor(() => expect(name).toBeEnabled());
  });
});
