import type { CSSProperties } from "react";
import type { Decorator, Preview } from "@storybook/react-vite";

import "../../web/app/fonts";
import "../../web/app/globals.css";

import { themeToCssVars } from "@/lib/tenants/theme-vars";

import { DEFAULT_TENANT, resolveTenant, TENANTS } from "../fixtures/tenants";

/** Reproduz o layout do tenant: mesmos tokens, vindos da mesma função do app. */
const withTenant: Decorator = (Story, { globals }) => {
  const tenant = resolveTenant(globals.tenant);

  return (
    // A key remonta a story: campos não controlados releem o tema ao trocar de marca
    <div
      key={tenant.slug}
      data-tenant={tenant.slug}
      className="tenant-theme"
      style={themeToCssVars(tenant.theme) as CSSProperties}
    >
      <Story />
    </div>
  );
};

const preview: Preview = {
  decorators: [withTenant],
  initialGlobals: { tenant: DEFAULT_TENANT },
  globalTypes: {
    tenant: {
      description: "Marca aplicada às stories",
      toolbar: {
        title: "Tenant",
        icon: "paintbrush",
        dynamicTitle: true,
        items: Object.values(TENANTS).map(({ slug, name }) => ({ value: slug, title: name })),
      },
    },
  },
  parameters: {
    layout: "padded",
    // "todo": mostra as violações sem reprovar. Trocar por "error" após a etapa de tokens.
    a11y: {
      test: "todo",
      options: { runOnly: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"] },
    },
  },
};

export default preview;
