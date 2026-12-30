import { cn } from "@empresa/ui";

import type { Message } from "@/lib/messages/types";
import type { SenderRole } from "@/lib/messages/constants";

import { ChatBubble } from "./chat-bubble";

interface MessageListProps {
  messages: Message[];
  currentRole: SenderRole;
  threadToken?: string;
}

/**
 * Lista de mensagens da thread — renderiza bolhas alinhadas
 * conforme o papel do remetente atual.
 */
export function MessageList({
  messages,
  currentRole,
  threadToken,
}: MessageListProps) {
  // O admin passa o dia no chat: o fundo da marca é só para o cliente
  const canvas = currentRole === "client" ? "chat-canvas" : "";

  if (messages.length === 0) {
    return (
      <div className={cn("flex flex-1 items-center justify-center p-8", canvas)}>
        <p className="rounded-lg bg-[var(--color-background)] px-3 py-2 text-sm text-[var(--color-muted-foreground)]">
          Nenhuma mensagem ainda. Inicie a conversa!
        </p>
      </div>
    );
  }

  return (
    <div className={cn("flex flex-1 flex-col gap-3 overflow-y-auto p-4", canvas)}>
      {messages.map((msg) => (
        <ChatBubble
          key={msg.id}
          message={msg}
          isOwnMessage={msg.senderRole === currentRole}
          threadToken={threadToken}
        />
      ))}
    </div>
  );
}
