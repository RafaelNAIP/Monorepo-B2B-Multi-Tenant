import { fileURLToPath } from "node:url";

import type { Config } from "tailwindcss";

import webConfig from "../web/tailwind.config";

const root = fileURLToPath(new URL("../..", import.meta.url)).replaceAll("\\", "/");

// Mesma configuração do app; só os caminhos mudam (absolutos, por causa do cwd).
export default {
  ...webConfig,
  content: [
    `${root}apps/web/app/**/*.{ts,tsx}`,
    `${root}apps/web/components/**/*.{ts,tsx}`,
    `${root}packages/ui/src/**/*.{ts,tsx}`,
    `${root}apps/storybook/{.storybook,stories}/**/*.{ts,tsx}`,
  ],
} satisfies Config;
