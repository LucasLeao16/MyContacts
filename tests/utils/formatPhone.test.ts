import { describe, expect, it } from "vitest";

import formatPhone from "@/utils/formatPhone";

describe("formatPhone", () => {
  it("formata celular com 11 dígitos", () => {
    expect(formatPhone("11987654321")).toBe("(11) 98765-4321");
  });

  it("formata fixo com 10 dígitos", () => {
    expect(formatPhone("1133334444")).toBe("(11) 3333-4444");
  });

  it("remove caracteres que não são dígitos", () => {
    expect(formatPhone("(11) 98765-4321")).toBe("(11) 98765-4321");
    expect(formatPhone("11 a9876b54321")).toBe("(11) 98765-4321");
  });

  it("formata aos poucos enquanto o usuário digita", () => {
    expect(formatPhone("11")).toBe("11");
    expect(formatPhone("119")).toBe("(11) 9");
    expect(formatPhone("1198765")).toBe("(11) 98765");
  });

  it("retorna vazio para entrada vazia", () => {
    expect(formatPhone("")).toBe("");
  });
});
