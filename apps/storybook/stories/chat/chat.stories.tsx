import type { Meta, StoryObj } from "@storybook/react-vite";

import { AdminThreadActions } from "@/components/thread/admin-thread-actions";
import { FeedbackCard } from "@/components/thread/feedback-card";
import { MessageInput } from "@/components/thread/message-input";
import { MessageList } from "@/components/thread/message-list";
import { ThreadHeader } from "@/components/thread/thread-header";
import type { SenderRole } from "@/lib/messages/constants";
import type { Message } from "@/lib/messages/types";
import type { Ticket } from "@/lib/tickets/types";

import { resolveTenant } from "../../fixtures/tenants";
import { MESSAGES, TICKET } from "../../fixtures/thread";

interface ChatProps {
  tenantSlug: string;
  role: SenderRole;
  messages: Message[];
  ticket: Ticket;
}

/** Mesma composição das telas de thread, sem o canal em tempo real. */
function Chat({ tenantSlug, role, messages, ticket }: ChatProps) {
  const tenant = resolveTenant(tenantSlug);
  const { primaryColor } = tenant.theme;

  return (
    <div className="flex min-h-screen flex-col">
      <ThreadHeader tenant={tenant} ticket={ticket} />
      {role === "admin" && (
        <AdminThreadActions
          ticket={ticket}
          tenantSlug={tenant.slug}
          primaryColor={primaryColor}
          onDisconnect={() => {}}
          isDisconnecting={false}
          canDisconnect
        />
      )}
      <MessageList messages={messages} currentRole={role} primaryColor={primaryColor} />
      {role === "client" && ticket.status === "pending_feedback" && (
        <FeedbackCard ticket={ticket} tenantSlug={tenant.slug} primaryColor={primaryColor} />
      )}
      <MessageInput
        ticketId={ticket.id}
        tenantId={tenant.id}
        senderRole={role}
        senderName={role === "admin" ? "Carlos Lima" : "Ana Souza"}
        tenantSlug={tenant.slug}
        primaryColor={primaryColor}
        disabled={ticket.status !== "in_progress"}
      />
    </div>
  );
}

const meta = {
  title: "Chat/Conversa",
  component: Chat,
  parameters: { layout: "fullscreen" },
  args: { tenantSlug: "", role: "client", messages: MESSAGES, ticket: TICKET },
  argTypes: {
    tenantSlug: { table: { disable: true } },
    role: { control: "inline-radio", options: ["client", "admin"] },
  },
  render: (args, { globals }) => <Chat {...args} tenantSlug={String(globals.tenant)} />,
} satisfies Meta<typeof Chat>;

export default meta;
type Story = StoryObj<typeof meta>;

export const VisaoDoCliente: Story = { name: "Visão do cliente" };

export const VisaoDoAdmin: Story = { name: "Visão do admin", args: { role: "admin" } };

export const SemMensagens: Story = { name: "Sem mensagens", args: { messages: [] } };

export const AguardandoFeedback: Story = {
  name: "Aguardando feedback",
  args: { ticket: { ...TICKET, status: "pending_feedback" } },
};
