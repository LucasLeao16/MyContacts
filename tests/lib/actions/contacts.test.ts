import { revalidatePath } from "next/cache";
import { beforeEach, describe, expect, it, vi } from "vitest";

import { categoryExists } from "@/lib/data/categories";
import {
  deleteContactById,
  findContactIdByEmail,
  insertContact,
  updateContactById,
} from "@/lib/data/contacts";

import {
  createContactAction,
  deleteContactAction,
  updateContactAction,
} from "@/lib/actions/contacts";

// Sem banco: a camada de dados e o cache do Next são substituídos por mocks.
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));
vi.mock("@/lib/data/categories", () => ({ categoryExists: vi.fn() }));
vi.mock("@/lib/data/contacts", () => ({
  deleteContactById: vi.fn(),
  findContactIdByEmail: vi.fn(),
  insertContact: vi.fn(),
  updateContactById: vi.fn(),
}));

const CONTACT_ID = "8f14e45f-ceea-467f-a0e6-5f9b2c3d4e5a";
const OTHER_ID = "b6453892-473a-4f7a-90e6-1c2d3e4f5a6b";
const CATEGORY_ID = "c4ca4238-a0b9-4382-8dcc-509a6f75849b";

const input = {
  name: "  Maria Silva ",
  email: "Maria@Example.com",
  phone: " (11) 98765-4321 ",
  categoryId: CATEGORY_ID,
};

beforeEach(() => {
  vi.resetAllMocks();
  vi.mocked(categoryExists).mockResolvedValue(true);
  vi.mocked(findContactIdByEmail).mockResolvedValue(null);
  vi.mocked(updateContactById).mockResolvedValue(CONTACT_ID);
});

describe("createContactAction", () => {
  it("normaliza os campos, grava e revalida a Home", async () => {
    await expect(createContactAction(input)).resolves.toEqual({ ok: true });

    expect(insertContact).toHaveBeenCalledWith({
      name: "Maria Silva",
      email: "maria@example.com",
      phone: "(11) 98765-4321",
      categoryId: CATEGORY_ID,
    });
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("grava campos opcionais vazios como null", async () => {
    await createContactAction({
      name: "Maria",
      email: "",
      phone: "  ",
      categoryId: "",
    });

    expect(insertContact).toHaveBeenCalledWith({
      name: "Maria",
      email: null,
      phone: null,
      categoryId: null,
    });
    expect(categoryExists).not.toHaveBeenCalled();
    expect(findContactIdByEmail).not.toHaveBeenCalled();
  });

  it("recusa dados que não passam no schema", async () => {
    await expect(createContactAction({ ...input, name: "" })).resolves.toEqual({
      ok: false,
      error: "Nome é obrigatório",
    });
    await expect(
      createContactAction({ ...input, email: "maria@" }),
    ).resolves.toEqual({ ok: false, error: "E-mail inválido" });
    expect(insertContact).not.toHaveBeenCalled();
  });

  it("recusa categoria inexistente", async () => {
    vi.mocked(categoryExists).mockResolvedValue(false);

    await expect(createContactAction(input)).resolves.toEqual({
      ok: false,
      error: "Categoria inválida",
    });
    expect(categoryExists).toHaveBeenCalledWith(CATEGORY_ID);
    expect(insertContact).not.toHaveBeenCalled();
  });

  it("recusa e-mail já usado por outro contato", async () => {
    vi.mocked(findContactIdByEmail).mockResolvedValue(OTHER_ID);

    await expect(createContactAction(input)).resolves.toEqual({
      ok: false,
      error: "Este e-mail já está em uso",
    });
    expect(findContactIdByEmail).toHaveBeenCalledWith("maria@example.com");
    expect(insertContact).not.toHaveBeenCalled();
    expect(revalidatePath).not.toHaveBeenCalled();
  });

  it("propaga erros inesperados do banco", async () => {
    vi.mocked(insertContact).mockRejectedValue(new Error("conexão recusada"));

    await expect(createContactAction(input)).rejects.toThrow(
      "conexão recusada",
    );
  });
});

describe("updateContactAction", () => {
  it("atualiza e revalida a Home e a página de edição", async () => {
    await expect(updateContactAction(CONTACT_ID, input)).resolves.toEqual({
      ok: true,
    });

    expect(updateContactById).toHaveBeenCalledWith(CONTACT_ID, {
      name: "Maria Silva",
      email: "maria@example.com",
      phone: "(11) 98765-4321",
      categoryId: CATEGORY_ID,
    });
    expect(revalidatePath).toHaveBeenCalledWith("/");
    expect(revalidatePath).toHaveBeenCalledWith(`/edit/${CONTACT_ID}`);
  });

  it("permite manter o próprio e-mail", async () => {
    vi.mocked(findContactIdByEmail).mockResolvedValue(CONTACT_ID);

    await expect(updateContactAction(CONTACT_ID, input)).resolves.toEqual({
      ok: true,
    });
  });

  it("recusa e-mail já usado por outro contato", async () => {
    vi.mocked(findContactIdByEmail).mockResolvedValue(OTHER_ID);

    await expect(updateContactAction(CONTACT_ID, input)).resolves.toEqual({
      ok: false,
      error: "Este e-mail já está em uso",
    });
    expect(updateContactById).not.toHaveBeenCalled();
  });

  it("recusa id inválido sem consultar o banco", async () => {
    await expect(updateContactAction("123", input)).resolves.toEqual({
      ok: false,
      error: "Contato não encontrado",
    });
    expect(findContactIdByEmail).not.toHaveBeenCalled();
    expect(updateContactById).not.toHaveBeenCalled();
  });

  it("informa quando o contato não existe", async () => {
    vi.mocked(updateContactById).mockResolvedValue(null);

    await expect(updateContactAction(CONTACT_ID, input)).resolves.toEqual({
      ok: false,
      error: "Contato não encontrado",
    });
    expect(revalidatePath).not.toHaveBeenCalled();
  });
});

describe("deleteContactAction", () => {
  it("exclui e revalida a Home", async () => {
    await expect(deleteContactAction(CONTACT_ID)).resolves.toEqual({
      ok: true,
    });

    expect(deleteContactById).toHaveBeenCalledWith(CONTACT_ID);
    expect(revalidatePath).toHaveBeenCalledWith("/");
  });

  it("recusa id inválido sem consultar o banco", async () => {
    await expect(deleteContactAction("não-é-uuid")).resolves.toEqual({
      ok: false,
      error: "Contato não encontrado",
    });
    expect(deleteContactById).not.toHaveBeenCalled();
  });
});
