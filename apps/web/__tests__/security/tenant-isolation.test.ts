/**
 * Suíte de ataques — isolamento multi-tenant.
 *
 * Cada teste reproduz um ataque conhecido (IDOR/BOLA, quebra de controle de
 * acesso, mass assignment) contra o código REAL das Server Actions, com o
 * banco falso. Antes da correção cada um destes passava (= exploit funcionava);
 * depois da correção, o ataque é bloqueado.
 *
 * Cenário: atacante autenticado no tenant A (t_A) tenta agir sobre recursos do
 * tenant B (t_B). O ObjectId do recurso é tratado como conhecido pelo atacante.
 */
import { beforeEach, describe, expect, it, vi } from "vitest";

import { makeFormData } from "../helpers/form-data";
import { prismaMock, resetPrismaMocks } from "../helpers/mock-prisma";

vi.mock("@empresa/db", () => ({ prisma: prismaMock }));

const getSessionMock = vi.fn();
const requireSessionMock = vi.fn();
vi.mock("@empresa/auth", () => ({
  getSession: () => getSessionMock(),
  requireSession: (...a: unknown[]) => requireSessionMock(...a),
}));
vi.mock("next/cache", () => ({ revalidatePath: vi.fn() }));

import {
  assignTicketAction,
  disconnectTicketAction,
} from "@/lib/tickets/actions";
import {
  createThreadAccessAction,
  pollThreadMessages,
  sendMessageAction,
  submitFeedbackAction,
} from "@/lib/messages/actions";

const T_A = "aaaaaaaaaaaaaaaaaaaaaaaa";
const T_B = "bbbbbbbbbbbbbbbbbbbbbbbb";
const TICKET_B = "ticketbticketbticketb01";

const attackerAdminA = {
  sub: "admin-a",
  email: "admin@a.com",
  name: "Admin A",
  tenantId: T_A,
  tenantSlug: "empresa-a",
  role: "admin" as const,
  iat: 1,
  exp: 9_999_999_999,
};

/** Chamado da VÍTIMA (tenant B) */
const victimTicket = {
  id: TICKET_B,
  code: "tkt_b",
  title: "Dado confidencial da empresa B",
  requester: "Cliente B",
  status: "open",
  priority: "high",
  category: "financeiro",
  description: "Conteúdo privado do tenant B",
  tenantId: T_B,
  assignedTo: null,
  disconnectedAt: null,
  feedbackDeadline: null,
  relatedTicketId: null,
  closedReason: null,
  createdAt: new Date(),
};

beforeEach(() => {
  resetPrismaMocks();
  getSessionMock.mockResolvedValue(attackerAdminA);
  requireSessionMock.mockResolvedValue({ ok: true, session: attackerAdminA });
  // findFirst respeita o filtro de tenant; findUnique (inseguro) ignora
  prismaMock.ticket.findFirst.mockImplementation(async ({ where }) =>
    where.id === victimTicket.id && where.tenantId === victimTicket.tenantId
      ? victimTicket
      : null,
  );
  prismaMock.ticket.findUnique.mockImplementation(async ({ where }) =>
    where.id === victimTicket.id ? victimTicket : null,
  );
});

describe("Ataque: IDOR de leitura (BOLA) — ler a thread de outra empresa", () => {
  it("não entrega mensagens nem o chamado do tenant B para o admin do tenant A", async () => {
    prismaMock.message.findMany.mockResolvedValue([
      { id: "m1", ticketId: TICKET_B, tenantId: T_B, senderRole: "client", senderName: "x", content: "segredo", createdAt: new Date() },
    ]);

    const result = await pollThreadMessages(TICKET_B);

    expect(result.ticket).toBeNull();
    expect(result.messages).toEqual([]);
  });
});

describe("Ataque: IDOR de escrita — postar na thread de outra empresa", () => {
  it("não cria mensagem no chamado do tenant B", async () => {
    const fd = makeFormData({ ticketId: TICKET_B, content: "injetando mensagem" });

    const result = await sendMessageAction({ success: false, error: null, fieldErrors: {} }, fd);

    expect(result.success).toBe(false);
    expect(prismaMock.message.create).not.toHaveBeenCalled();
  });
});

describe("Ataque: escalada de papel — cliente agindo como admin na thread", () => {
  it("recusa uma sessão de cliente que tenta operar a thread sem token", async () => {
    getSessionMock.mockResolvedValue({ ...attackerAdminA, role: "client", tenantId: T_B });
    prismaMock.ticket.findFirst.mockResolvedValue(victimTicket); // mesmo tenant

    const fd = makeFormData({ ticketId: TICKET_B, content: "sou cliente agindo de admin" });
    const result = await sendMessageAction({ success: false, error: null, fieldErrors: {} }, fd);

    expect(result.success).toBe(false);
    expect(prismaMock.message.create).not.toHaveBeenCalled();
  });
});

describe("Ataque: IDOR — assumir chamado de outra empresa", () => {
  it("não atribui o chamado do tenant B", async () => {
    const result = await assignTicketAction(
      { success: false, error: null },
      makeFormData({ ticketId: TICKET_B }),
    );

    expect(result.success).toBe(false);
    expect(prismaMock.ticket.update).not.toHaveBeenCalled();
  });
});

describe("Ataque: mass assignment — forjar o responsável via FormData", () => {
  it("ignora adminUserId do formulário e usa o da sessão", async () => {
    prismaMock.ticket.findFirst.mockResolvedValue({ ...victimTicket, tenantId: T_A });
    prismaMock.ticket.update.mockResolvedValue({ id: TICKET_B });

    await assignTicketAction(
      { success: false, error: null },
      makeFormData({ ticketId: TICKET_B, adminUserId: "vitima-de-outro-tenant" }),
    );

    const call = prismaMock.ticket.update.mock.calls[0]?.[0];
    expect(call?.data.assignedTo).toBe("admin-a");
    expect(call?.data.assignedTo).not.toBe("vitima-de-outro-tenant");
  });
});

describe("Ataque: IDOR — encerrar chamado de outra empresa", () => {
  it("não desconecta o chamado do tenant B", async () => {
    const result = await disconnectTicketAction(
      { success: false, error: null },
      makeFormData({ ticketId: TICKET_B }),
    );

    expect(result.success).toBe(false);
    expect(prismaMock.ticket.update).not.toHaveBeenCalled();
  });
});

describe("Ataque: IDOR — gerar/sequestrar link público de outra empresa", () => {
  it("não cria ThreadAccess e não apaga o link da vítima", async () => {
    const result = await createThreadAccessAction(
      { success: false, error: null, fieldErrors: {} },
      makeFormData({ ticketId: TICKET_B, clientName: "Fulano", clientEmail: "f@x.com" }),
    );

    expect(result.success).toBe(false);
    expect(prismaMock.threadAccess.create).not.toHaveBeenCalled();
    expect(prismaMock.threadAccess.deleteMany).not.toHaveBeenCalled();
  });
});

describe("Ataque: IDOR — enviar feedback no chamado de outra empresa", () => {
  it("não altera o status do chamado do tenant B", async () => {
    const pendingB = { ...victimTicket, status: "pending_feedback" };
    prismaMock.ticket.findUnique.mockResolvedValue(pendingB);
    prismaMock.ticket.findFirst.mockImplementation(async ({ where }) =>
      where.tenantId === T_B ? pendingB : null,
    );

    const result = await submitFeedbackAction(
      { success: false, error: null, fieldErrors: {} },
      makeFormData({ ticketId: TICKET_B, resolution: "resolved" }),
    );

    expect(result.success).toBe(false);
    expect(prismaMock.ticket.update).not.toHaveBeenCalled();
  });
});
