import type { Config } from "tailwindcss";

const config: Config = {
  // Ainda não há tema escuro: sem isto, `dark:` seguiria o sistema e só parte da
  // tela escureceria. Para ativar no futuro, basta a classe `dark` no contêiner.
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "../../packages/ui/src/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      // calc() fica aqui, e não em :root, para usar o --tenant-radius do contêiner
      borderRadius: {
        DEFAULT: "max(0px, calc(var(--tenant-radius) - 4px))",
        md: "max(0px, calc(var(--tenant-radius) - 2px))",
        lg: "var(--tenant-radius)",
        xl: "calc(var(--tenant-radius) * 1.5)",
      },
      boxShadow: {
        card: "var(--shadow-card)",
      },
    },
  },
  plugins: [],
};

export default config;
