import type { Meta, StoryObj } from "@storybook/react-vite";

import { Badge } from "@empresa/ui";

import { priorityVariant, ticketStatusVariant } from "@/lib/shared/badge-variants";
import { TICKET_PRIORITY, TICKET_STATUS } from "@/lib/tickets/constants";

const meta = {
  title: "Componentes/Badge",
  component: Badge,
  args: { children: "Aberto", variant: "info" },
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { name: "Padrão" };

export const StatusDoChamado: Story = {
  name: "Status do chamado",
  render: () => (
    <div className="flex flex-wrap gap-2">
      {Object.entries(TICKET_STATUS).map(([status, label]) => (
        <Badge key={status} variant={ticketStatusVariant(status)}>
          {label}
        </Badge>
      ))}
    </div>
  ),
};

export const Prioridade: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {Object.entries(TICKET_PRIORITY).map(([priority, label]) => (
        <Badge key={priority} variant={priorityVariant(priority)}>
          {label}
        </Badge>
      ))}
    </div>
  ),
};
