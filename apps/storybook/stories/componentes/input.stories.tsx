import type { Meta, StoryObj } from "@storybook/react-vite";

import { Input, Label } from "@empresa/ui";

const meta = {
  title: "Componentes/Input",
  component: Input,
  args: { id: "email", type: "email", placeholder: "voce@empresa.com" },
  render: (args) => (
    <div className="max-w-sm space-y-2">
      <Label htmlFor={args.id}>E-mail</Label>
      <Input {...args} />
    </div>
  ),
} satisfies Meta<typeof Input>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { name: "Padrão" };

export const Desabilitado: Story = { args: { disabled: true } };

export const ComErro: Story = {
  args: { error: true, defaultValue: "ana@", "aria-describedby": "email-error" },
  render: (args) => (
    <div className="max-w-sm space-y-2">
      <Label htmlFor={args.id}>E-mail</Label>
      <Input {...args} />
      <p id="email-error" className="text-xs text-[var(--color-destructive)]">
        E-mail inválido
      </p>
    </div>
  ),
};
