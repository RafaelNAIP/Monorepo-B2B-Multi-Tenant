import type { Meta, StoryObj } from "@storybook/react-vite";

const COLORS = [
  "--color-primary",
  "--color-primary-foreground",
  "--color-primary-hover",
  "--color-primary-text",
  "--color-primary-muted",
  "--color-canvas",
  "--color-background",
  "--color-foreground",
  "--color-muted",
  "--color-muted-foreground",
  "--color-border",
  "--color-ring",
  "--color-destructive",
];

/** Troque o tenant na barra: tudo que começa com --color-primary é derivado da marca. */
const meta: Meta = { title: "Fundamentos/Tokens" };

export default meta;

export const Cores: StoryObj = {
  render: () => (
    <ul className="grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-3">
      {COLORS.map((token) => (
        <li key={token}>
          <div
            className="h-16 rounded-md border border-[var(--color-border)]"
            style={{ backgroundColor: `var(${token})` }}
          />
          <code className="mt-1 block text-xs">{token}</code>
        </li>
      ))}
    </ul>
  ),
};

export const Curvatura: StoryObj = {
  render: () => (
    <div
      className="flex h-24 w-48 items-center justify-center border border-[var(--color-border)] text-sm"
      style={{ borderRadius: "var(--tenant-radius)" }}
    >
      --tenant-radius
    </div>
  ),
};
