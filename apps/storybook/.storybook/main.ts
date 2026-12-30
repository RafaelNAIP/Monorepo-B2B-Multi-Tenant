import { fileURLToPath } from "node:url";

import type { StorybookConfig } from "@storybook/react-vite";
import react from "@vitejs/plugin-react";
import autoprefixer from "autoprefixer";
import tailwindcss from "tailwindcss";
import { mergeConfig } from "vite";

const path = (relative: string) => fileURLToPath(new URL(relative, import.meta.url));

/**
 * Server Actions e módulos do Next não rodam no browser: aqui são trocados por
 * mocks. A ordem importa — os caminhos exatos vêm antes do alias genérico "@/".
 */
const alias = [
  { find: /^@\/lib\/messages\/actions$/, replacement: path("../mocks/message-actions.ts") },
  { find: /^@\/lib\/tickets\/actions$/, replacement: path("../mocks/ticket-actions.ts") },
  { find: /^@\/lib\/tenants\/actions$/, replacement: path("../mocks/tenant-actions.ts") },
  { find: /^@empresa\/auth\/actions$/, replacement: path("../mocks/auth-actions.ts") },
  { find: /^next\/link$/, replacement: path("../mocks/next-link.tsx") },
  { find: /^next\/navigation$/, replacement: path("../mocks/next-navigation.ts") },
  { find: /^@empresa\/ui$/, replacement: path("../../../packages/ui/src/index.ts") },
  { find: /^@\//, replacement: path("../../web/") },
];

const config: StorybookConfig = {
  stories: ["../stories/**/*.stories.tsx"],
  addons: ["@storybook/addon-docs", "@storybook/addon-a11y"],
  framework: "@storybook/react-vite",
  core: { disableTelemetry: true },
  viteFinal: (base) =>
    mergeConfig(base, {
      plugins: [react()],
      resolve: { alias, dedupe: ["react", "react-dom"] },
      css: { postcss: { plugins: [tailwindcss({ config: path("../tailwind.config.ts") }), autoprefixer()] } },
    }),
};

export default config;
