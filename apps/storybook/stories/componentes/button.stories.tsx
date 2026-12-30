import type { Meta, StoryObj } from "@storybook/react-vite";

import { Button } from "@empresa/ui";

const VARIANTS = ["default", "secondary", "destructive", "ghost", "link"] as const;
const SIZES = ["sm", "default", "lg"] as const;

const meta = {
  title: "Componentes/Button",
  component: Button,
  args: { children: "Novo chamado" },
  argTypes: {
    variant: { control: "select", options: VARIANTS },
    size: { control: "select", options: [...SIZES, "icon"] },
  },
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Padrao: Story = { name: "Padrão" };

export const Variantes: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {VARIANTS.map((variant) => (
        <Button key={variant} {...args} variant={variant}>
          {variant}
        </Button>
      ))}
    </div>
  ),
};

export const Tamanhos: Story = {
  render: (args) => (
    <div className="flex flex-wrap items-center gap-3">
      {SIZES.map((size) => (
        <Button key={size} {...args} size={size}>
          {size}
        </Button>
      ))}
    </div>
  ),
};

export const Desabilitado: Story = { args: { disabled: true } };
