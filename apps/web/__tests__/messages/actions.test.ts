import { describe, it, expect, beforeEach, vi } from "vitest";

import { prismaMock, resetPrismaMocks } from "../helpers/mock-prisma";
import { makeFormData } from "../helpers/form-data";
import { mockRequireSession, mockGetSession, resetAuthMocks } from "../helpers/mock-auth";

vi.mock("@empresa/db", () => ({ prisma: prismaMock }));
vi.mock("@empresa/auth", () => ({
  requireSession: (...args: unknown[]) => mockRequireSession(...args),
  getSession: (...args: unknown[]) => mockGetSession(...args),
}));

// Mock next/cache antes de importar as actions
vi.mock("next/cache", () => ({
  revalidatePath: vi.fn(),
}));

import {
  sendMessageAction,
  createThreadAccessAction,
  submitFeedbackAction,
} from "../../lib/messages/actions";

const initialState = { success: false, error: null, fieldErrors: {} };

describe("Server Actions de mensagens", () => {
  const ticketT01 = {
    id: "tkt_001",
    code: "tkt_001",
    title: "Chamado do tenant da sessão",
    requester: "Maria",
    status: "in_progress",
    priority: "high",
    category: "suporte_tecnico",
    description: "Desc",
    tenantId: "t_01",
    assignedTo: "u_01",
    disconnectedAt: null,
    feedbackDeadline: null,
    relatedTicketId: null,
    closedReason: null,
    createdAt: new Date(),
  };

  beforeEach(() => {
    resetPrismaMocks();
    resetAuthMocks();
    // Por padrão o chamado é do tenant da sessão (admin autorizado)
    prismaMock.ticket.findUnique.mockResolvedValue(ticketT01);
    // submitTicketFeedback/assign usam findFirst (escopo por tenant)
    prismaMock.ticket.findFirst.mockImplementation((...a: unknown[]) =>
      (prismaMock.ticket.findUnique as (...x: unknown[]) => unknown)(...a),
    );
  });

  // ─── sendMessageAction ─────────────────────────────────────────

  describe("sendMessageAction", () => {
    it("cria mensagem com dados válidos (admin via sessão)", async () => {
      prismaMock.message.create.mockResolvedValue({
        id: "msg_new",
        ticketId: "tkt_001",
        tenantId: "t_01",
        senderRole: "admin",
        senderName: "Admin Demo",
        content: "Olá, como posso ajudar?",
        createdAt: new Date(),
      });

      const fd = makeFormData({
        ticketId: "tkt_001",
        content: "Olá, como posso ajudar?",
      });

      const result = await sendMessageAction(initialState, fd);
      expect(result.success).toBe(true);
      expect(result.error).toBeNull();
      expect(prismaMock.message.create).toHaveBeenCalledOnce();
    });

    it("cria mensagem como cliente via threadToken", async () => {
      // Sem sessão — client usa threadToken
      mockGetSession.mockResolvedValue(null);

      prismaMock.threadAccess.findFirst.mockResolvedValue({
        id: "ta_01",
        ticketId: "tkt_001",
        tenantId: "t_01",
        token: "valid-thread-token",
        clientName: "Maria Cliente",
        clientEmail: "maria@exemplo.com",
        createdAt: new Date(),
      });
      prismaMock.message.create.mockResolvedValue({
        id: "msg_new",
        ticketId: "tkt_001",
        tenantId: "t_01",
        senderRole: "client",
        senderName: "Maria Cliente",
        content: "Preciso de ajuda com o sistema",
        createdAt: new Date(),
      });

      const fd = makeFormData({
        ticketId: "tkt_001",
        threadToken: "valid-thread-token",
        content: "Preciso de ajuda com o sistema",
      });

      const result = await sendMessageAction(initialState, fd);
      expect(result.success).toBe(true);
    });

    it("retorna fieldErrors com conteúdo vazio", async () => {
      const fd = makeFormData({
        ticketId: "tkt_001",
        content: "",
      });

      const result = await sendMessageAction(initialState, fd);
      expect(result.success).toBe(false);
      expect(result.fieldErrors).toBeDefined();
      expect(result.fieldErrors.content).toBeDefined();
    });

    it("retorna erro sem autenticação", async () => {
      mockGetSession.mockResolvedValue(null);

      const fd = makeFormData({
        ticketId: "tkt_001",
        content: "Mensagem válida",
      });

      const result = await sendMessageAction(initialState, fd);
      expect(result.success).toBe(false);
      expect(result.error).toContain("Autenticação");
    });

    it("não chama prisma.message.create quando validação falha", async () => {
      const fd = makeFormData({
        ticketId: "tkt_001",
        content: "",
      });

      await sendMessageAction(initialState, fd);
      expect(prismaMock.message.create).not.toHaveBeenCalled();
    });
  });

  // ─── createThreadAccessAction ──────────────────────────────────

  describe("createThreadAccessAction", () => {
    it("cria acesso de thread com dados válidos", async () => {
      prismaMock.threadAccess.deleteMany.mockResolvedValue({ count: 0 });
      prismaMock.threadAccess.create.mockResolvedValue({
        id: "ta_new",
        ticketId: "tkt_001",
        tenantId: "t_01",
        token: "generated-token-value-1234567890ab",
        clientName: "Maria Oliveira",
        clientEmail: "maria@exemplo.com",
        createdAt: new Date(),
      });

      const fd = makeFormData({
        ticketId: "tkt_001",
        clientName: "Maria Oliveira",
        clientEmail: "maria@exemplo.com",
      });

      const result = await createThreadAccessAction(initialState, fd);
      expect(result.success).toBe(true);
      expect(result.error).toBeNull();
      expect(result.threadToken).toBeDefined();
      expect(result.threadToken!.length).toBeGreaterThan(10);
    });

    it("retorna fieldErrors com email inválido", async () => {
      const fd = makeFormData({
        ticketId: "tkt_001",
        clientName: "Maria",
        clientEmail: "email-invalido",
      });

      const result = await createThreadAccessAction(initialState, fd);
      expect(result.success).toBe(false);
      expect(result.fieldErrors.clientEmail).toBeDefined();
    });

    it("retorna fieldErrors com nome muito curto", async () => {
      const fd = makeFormData({
        ticketId: "tkt_001",
        clientName: "A",
        clientEmail: "maria@exemplo.com",
      });

      const result = await createThreadAccessAction(initialState, fd);
      expect(result.success).toBe(false);
      expect(result.fieldErrors.clientName).toBeDefined();
    });
  });

  // ─── submitFeedbackAction ──────────────────────────────────────

  describe("submitFeedbackAction", () => {
    it("retorna fieldErrors com resolution inválido", async () => {
      const fd = makeFormData({
        ticketId: "tkt_001",
        resolution: "maybe",
      });

      const result = await submitFeedbackAction(initialState, fd);
      expect(result.success).toBe(false);
      expect(result.fieldErrors.resolution).toBeDefined();
    });

    it("aceita feedback 'resolved' com dados válidos (admin via sessão)", async () => {
      const pendingTicket = {
        id: "tkt_001",
        code: "tkt_001",
        title: "Problema no sistema",
        requester: "Maria",
        status: "pending_feedback",
        priority: "high",
        category: "suporte_tecnico",
        description: "Desc",
        tenantId: "t_01",
        assignedTo: "u_01",
        disconnectedAt: new Date().toISOString(),
        feedbackDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        relatedTicketId: null,
        closedReason: null,
        createdAt: new Date(),
      };
      prismaMock.ticket.findUnique.mockResolvedValue(pendingTicket);
      prismaMock.ticket.update.mockResolvedValue({
        ...pendingTicket,
        status: "resolved",
        closedReason: "client_confirmed",
      });

      const fd = makeFormData({
        ticketId: "tkt_001",
        resolution: "resolved",
      });

      const result = await submitFeedbackAction(initialState, fd);
      expect(result.success).toBe(true);
    });

    it("aceita feedback 'unresolved' com dados válidos", async () => {
      const pendingTicket = {
        id: "tkt_001",
        code: "tkt_001",
        title: "Problema no sistema",
        requester: "Maria",
        status: "pending_feedback",
        priority: "high",
        category: "suporte_tecnico",
        description: "Desc",
        tenantId: "t_01",
        assignedTo: "u_01",
        disconnectedAt: new Date().toISOString(),
        feedbackDeadline: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
        relatedTicketId: null,
        closedReason: null,
        createdAt: new Date(),
      };
      prismaMock.ticket.findUnique.mockResolvedValue(pendingTicket);
      prismaMock.ticket.update.mockResolvedValue({
        ...pendingTicket,
        status: "closed",
        closedReason: "client_unresolved",
      });

      const fd = makeFormData({
        ticketId: "tkt_001",
        resolution: "unresolved",
      });

      const result = await submitFeedbackAction(initialState, fd);
      expect(result.success).toBe(true);
    });

    it("retorna erro quando ticket não está em pending_feedback", async () => {
      prismaMock.ticket.findUnique.mockResolvedValue({
        id: "tkt_002",
        code: "tkt_002",
        title: "Outro chamado",
        requester: "Carlos",
        status: "open",
        priority: "medium",
        category: "financeiro",
        description: "Desc",
        tenantId: "t_01",
        assignedTo: null,
        disconnectedAt: null,
        feedbackDeadline: null,
        relatedTicketId: null,
        closedReason: null,
        createdAt: new Date(),
      });

      const fd = makeFormData({
        ticketId: "tkt_002",
        resolution: "resolved",
      });

      const result = await submitFeedbackAction(initialState, fd);
      expect(result.success).toBe(false);
      expect(result.error).toBe("Chamado não encontrado ou não está aguardando feedback.");
    });
  });
});

describe("sendMessageAction — anexos", () => {
  const ticketT01 = {
    id: "tkt_001",
    code: "tkt_001",
    title: "Chamado",
    requester: "Maria",
    status: "in_progress",
    priority: "high",
    category: "suporte_tecnico",
    description: "Desc",
    tenantId: "t_01",
    assignedTo: "u_01",
    disconnectedAt: null,
    feedbackDeadline: null,
    relatedTicketId: null,
    closedReason: null,
    createdAt: new Date(),
  };
  const baseFields = {
    ticketId: "tkt_001",
    content: "Segue o print do erro",
  };

  beforeEach(() => {
    resetPrismaMocks();
    resetAuthMocks();
    prismaMock.ticket.findUnique.mockResolvedValue(ticketT01);
  });

  it("envia mensagem associando os anexos informados", async () => {
    prismaMock.message.create.mockResolvedValue({
      id: "msg_new", ticketId: "tkt_001", tenantId: "t_01",
      senderRole: "admin", senderName: "Admin Demo",
      content: baseFields.content, createdAt: new Date(),
    });
    prismaMock.attachment.findMany.mockResolvedValue([
      { id: "A1", fileKey: "t_01/tkt_001/a.png", tenantId: "t_01", status: "pending", ticketId: null, messageId: null },
    ]);
    prismaMock.attachment.updateMany.mockResolvedValue({ count: 1 });

    const fd = makeFormData({ ...baseFields, attachmentKeys: JSON.stringify(["t_01/tkt_001/a.png"]) });
    const result = await sendMessageAction(initialState, fd);

    expect(result.success).toBe(true);
    const findArg = prismaMock.attachment.findMany.mock.calls[0][0];
    expect(findArg.where.fileKey).toEqual({ in: ["t_01/tkt_001/a.png"] });
  });

  it("rejeita attachmentKeys malformado sem criar a mensagem", async () => {
    const fd = makeFormData({ ...baseFields, attachmentKeys: "{quebrado" });
    const result = await sendMessageAction(initialState, fd);

    expect(result.success).toBe(false);
    expect(result.fieldErrors.attachmentKeys?.[0]).toBe("Anexos inválidos");
    expect(prismaMock.message.create).not.toHaveBeenCalled();
  });

  it("retorna erro de anexo inválido e não notifica a thread", async () => {
    prismaMock.message.create.mockResolvedValue({
      id: "msg_new", ticketId: "tkt_001", tenantId: "t_01",
      senderRole: "admin", senderName: "Admin Demo",
      content: baseFields.content, createdAt: new Date(),
    });
    prismaMock.attachment.findMany.mockResolvedValue([]); // nenhum candidato encontrado

    const fd = makeFormData({ ...baseFields, attachmentKeys: JSON.stringify(["outro/tenant/x.png"]) });
    const result = await sendMessageAction(initialState, fd);

    expect(result.success).toBe(false);
    expect(result.error).toBe("Um ou mais anexos são inválidos ou expiraram. Envie os arquivos novamente.");
  });
});
