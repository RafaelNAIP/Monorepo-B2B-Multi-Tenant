import type { Message } from "@/lib/messages/types";
import type { Ticket } from "@/lib/tickets/types";

export const TICKET: Ticket = {
  id: "ticket-1",
  code: "tkt_01",
  title: "Não consigo emitir a nota fiscal",
  requester: "Ana Souza",
  status: "in_progress",
  priority: "high",
  category: "financeiro",
  description: "O sistema mostra erro ao emitir a nota.",
  createdAt: new Date("2026-12-01T13:00:00Z"),
  tenantId: "tenant-demo",
  assignedTo: "user-admin",
  disconnectedAt: null,
  feedbackDeadline: null,
  relatedTicketId: null,
  closedReason: null,
};

function buildMessage(
  id: string,
  senderRole: Message["senderRole"],
  content: string,
  minute: number,
): Message {
  return {
    id,
    ticketId: TICKET.id,
    tenantId: TICKET.tenantId,
    senderRole,
    senderName: senderRole === "client" ? "Ana Souza" : "Carlos Lima",
    content,
    createdAt: new Date(Date.UTC(2026, 11, 1, 13, minute)),
  };
}

export const MESSAGES: Message[] = [
  buildMessage("m1", "client", "Oi! Não consigo emitir a nota fiscal deste mês.", 2),
  buildMessage("m2", "admin", "Oi, Ana! Qual mensagem aparece na tela?", 4),
  {
    ...buildMessage("m3", "client", "“Certificado inválido”. Já tentei sair e entrar de novo.", 6),
    attachments: [
      {
        id: "a1",
        fileName: "erro-nota.pdf",
        fileKey: "tenant-demo/ticket-1/erro.pdf",
        fileSize: 84_000,
        mimeType: "application/pdf",
      },
    ],
  },
  buildMessage(
    "m4",
    "admin",
    "Entendi. O certificado digital venceu ontem.\nVou enviar o passo a passo para renovar.",
    9,
  ),
];
