import type { ReactNode } from "react";

import { AttachmentList } from "@/components/shared/attachment-list";
import { SENDER_ROLE } from "@/lib/messages/constants";
import type { Message } from "@/lib/messages/types";

interface ChatBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  /** Token da thread pública: necessário para o cliente (sem sessão) baixar anexos */
  threadToken?: string;
}

interface BubbleProps {
  isOwnMessage: boolean;
  children: ReactNode;
}

/** Forma e cores da bolha, vindas do tema do tenant. */
export function Bubble({ isOwnMessage, children }: BubbleProps) {
  return (
    <div className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] px-4 py-2.5 ${
          isOwnMessage
            ? "rounded-[var(--chat-bubble-radius-own)] bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
            : "rounded-[var(--chat-bubble-radius-other)] bg-[var(--chat-bubble-other)] text-[var(--color-foreground)]"
        }`}
      >
        {children}
      </div>
    </div>
  );
}

/**
 * Bolha de mensagem — alinhada à direita se é do remetente atual,
 * à esquerda caso contrário.
 */
export function ChatBubble({ message, isOwnMessage, threadToken }: ChatBubbleProps) {
  const roleLabel = SENDER_ROLE[message.senderRole];
  const time = new Date(message.createdAt).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });

  // Sem opacidade sobre a marca: a hierarquia vem do tamanho e do peso
  const metaColor = isOwnMessage ? "" : "text-[var(--color-muted-foreground)]";

  return (
    <Bubble isOwnMessage={isOwnMessage}>
      <div className="mb-1 flex items-baseline gap-2">
        <span className={`text-xs font-semibold ${metaColor}`}>{message.senderName}</span>
        <span className={`text-[11px] ${metaColor}`}>{roleLabel}</span>
      </div>
      <p className="whitespace-pre-wrap text-sm leading-relaxed">{message.content}</p>
      <AttachmentList attachments={message.attachments} threadToken={threadToken} />
      <p className={`mt-1 text-right text-[11px] ${metaColor}`}>{time}</p>
    </Bubble>
  );
}
