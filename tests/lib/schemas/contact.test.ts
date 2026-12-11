import { describe, expect, it } from "vitest";

import { contactSchema, isValidId } from "@/lib/schemas/contact";

const UUID = "8f14e45f-ceea-467f-a0e6-5f9b2c3d4e5a";

const validContact = {
  name: "Maria Silva",
  email: "maria@example.com",
  phone: "(11) 98765-4321",
  categoryId: UUID,
};

function firstError(input: unknown) {
  return contactSchema.safeParse(input).error?.issues[0].message;
}

describe("contactSchema", () => {
  it("aceita um contato completo", () => {
    expect(contactSchema.safeParse(validContact).success).toBe(true);
  });

  it("aceita e-mail, telefone e categoria vazios", () => {
    const result = contactSchema.safeParse({
      name: "Maria",
      email: "",
      phone: "",
      categoryId: "",
    });
    expect(result.success).toBe(true);
  });

  it("remove espaços nas pontas do nome", () => {
    const result = contactSchema.parse({ ...validContact, name: "  Maria  " });
    expect(result.name).toBe("Maria");
  });

  it("exige nome", () => {
    expect(firstError({ ...validContact, name: "" })).toBe(
      "Nome é obrigatório",
    );
    expect(firstError({ ...validContact, name: "   " })).toBe(
      "Nome é obrigatório",
    );
  });

  it("recusa e-mail inválido", () => {
    expect(firstError({ ...validContact, email: "maria@" })).toBe(
      "E-mail inválido",
    );
  });

  it("recusa categoria que não é UUID", () => {
    expect(firstError({ ...validContact, categoryId: "abc" })).toBe(
      "Categoria inválida",
    );
  });

  it("recusa campos ausentes", () => {
    expect(contactSchema.safeParse({ name: "Maria" }).success).toBe(false);
  });
});

describe("isValidId", () => {
  it("aceita UUID v4 e v7 (ids antigos e novos do banco)", () => {
    expect(isValidId(UUID)).toBe(true);
    expect(isValidId("01a26265-1758-734d-83ea-c045d4017120")).toBe(true);
  });

  it("recusa valores que não são UUID", () => {
    expect(isValidId("123")).toBe(false);
    expect(isValidId("")).toBe(false);
    expect(isValidId(undefined)).toBe(false);
  });
});
