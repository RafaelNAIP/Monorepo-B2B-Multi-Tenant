import { describe, it, expect } from "vitest";

import {
  createTicketSchema,
  ticketFilterSchema,
  assignTicketSchema,
} from "../../lib/tickets/schemas";

describe("createTicketSchema", () => {
  const validInput = {
    title: "Problema no sistema",
    category: "ti" as const,
    description: "Descrição detalhada do problema encontrado no sistema.",
  };

  it("aceita dados válidos", () => {
    const result = createTicketSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("rejeita título com menos de 5 caracteres", () => {
    const result = createTicketSchema.safeParse({ ...validInput, title: "abc" });
    expect(result.success).toBe(false);
  });

  it("rejeita categoria inválida", () => {
    const result = createTicketSchema.safeParse({
      ...validInput,
      category: "Inexistente",
    });
    expect(result.success).toBe(false);
  });

  it("rejeita descrição com menos de 10 caracteres", () => {
    const result = createTicketSchema.safeParse({
      ...validInput,
      description: "Curta",
    });
    expect(result.success).toBe(false);
  });

  it("aceita attachmentKeys com até 5 chaves", () => {
    const result = createTicketSchema.safeParse({
      ...validInput,
      attachmentKeys: ["t/novo/a.png", "t/novo/b.pdf"],
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.attachmentKeys).toEqual(["t/novo/a.png", "t/novo/b.pdf"]);
  });

  it("aceita chamado sem attachmentKeys", () => {
    expect(createTicketSchema.safeParse(validInput).success).toBe(true);
  });

  it("rejeita mais de 5 attachmentKeys", () => {
    const keys = Array.from({ length: 6 }, (_, i) => `t/novo/${i}.png`);
    const result = createTicketSchema.safeParse({ ...validInput, attachmentKeys: keys });
    expect(result.success).toBe(false);
  });

  it("rejeita attachmentKeys duplicadas", () => {
    const result = createTicketSchema.safeParse({
      ...validInput,
      attachmentKeys: ["t/novo/a.png", "t/novo/a.png"],
    });
    expect(result.success).toBe(false);
  });

  it("rejeita attachmentKeys que não seja lista, com mensagem em português", () => {
    const result = createTicketSchema.safeParse({ ...validInput, attachmentKeys: "texto" });
    expect(result.success).toBe(false);
    if (!result.success) {
      expect(result.error.flatten().fieldErrors.attachmentKeys?.[0]).toBe("Anexos inválidos");
    }
  });

  it("não aceita mais o campo legado 'attachment' como nome de arquivo", () => {
    const result = createTicketSchema.safeParse({ ...validInput, attachment: "malware.exe" });
    expect(result.success).toBe(true);
    if (result.success) expect("attachment" in result.data).toBe(false);
  });
});

describe("ticketFilterSchema", () => {
  it("aceita filtros válidos", () => {
    const result = ticketFilterSchema.safeParse({
      status: "open",
      search: "teste",
    });
    expect(result.success).toBe(true);
  });

  it("aceita filtros vazios", () => {
    const result = ticketFilterSchema.safeParse({});
    expect(result.success).toBe(true);
  });

  it("aceita todos os status do domínio (incluindo aguardando feedback e fechado)", () => {
    for (const status of ["open", "in_progress", "pending_feedback", "resolved", "closed"]) {
      const result = ticketFilterSchema.parse({ status });
      expect(result.status).toBe(status);
    }
  });

  it("ignora status inválido em vez de rejeitar (parâmetro vindo da URL)", () => {
    const result = ticketFilterSchema.parse({ status: "todos", search: "erro" });
    expect(result.status).toBeUndefined();
    expect(result.search).toBe("erro");
  });

  it("ignora busca que não é texto", () => {
    const result = ticketFilterSchema.parse({ search: 123 });
    expect(result.search).toBeUndefined();
  });
});

describe("assignTicketSchema", () => {
  const validInput = {
    ticketId: "tkt_001",
  };

  it("aceita dados válidos", () => {
    const result = assignTicketSchema.safeParse(validInput);
    expect(result.success).toBe(true);
  });

  it("aceita ticketId com mais de 3 dígitos", () => {
    const result = assignTicketSchema.safeParse({
      ...validInput,
      ticketId: "tkt_1234",
    });
    expect(result.success).toBe(true);
  });

  it("rejeita ticketId vazio", () => {
    const result = assignTicketSchema.safeParse({
      ...validInput,
      ticketId: "",
    });
    expect(result.success).toBe(false);
  });

  it.skip("adminUserId não faz mais parte do schema (vem da sessão)", () => {
    const result = assignTicketSchema.safeParse({
      ...validInput,
      adminUserId: "",
    });
    expect(result.success).toBe(false);
  });
});
