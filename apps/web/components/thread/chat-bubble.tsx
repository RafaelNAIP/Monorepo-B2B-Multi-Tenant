import { AttachmentList } from "@/components/shared/attachment-list";
import { SENDER_ROLE } from "@/lib/messages/constants";
import type { Message } from "@/lib/messages/types";

interface ChatBubbleProps {
  message: Message;
  isOwnMessage: boolean;
  /** Token da thread pública: necessário para o cliente (sem sessão) baixar anexos */
  threadToken?: string;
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
    <div className={`flex ${isOwnMessage ? "justify-end" : "justify-start"}`}>
      <div
        className={`max-w-[75%] rounded-2xl px-4 py-2.5 ${
          isOwnMessage
            ? "bg-[var(--color-primary)] text-[var(--color-primary-foreground)]"
            : "bg-[var(--color-muted,#f1f5f9)] text-[var(--color-foreground)]"
        }`}
      >
        <div className="mb-1 flex items-baseline gap-2">
          <span className={`text-xs font-semibold ${metaColor}`}>{message.senderName}</span>
          <span className={`text-[11px] ${metaColor}`}>{roleLabel}</span>
        </div>
        <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
        <AttachmentList attachments={message.attachments} threadToken={threadToken} />
        <p className={`mt-1 text-right text-[11px] ${metaColor}`}>{time}</p>
      </div>
    </div>
  );
}
