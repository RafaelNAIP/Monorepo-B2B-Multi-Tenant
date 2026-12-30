import type { Meta, StoryObj } from "@storybook/react-vite";

import { AdminTicketTable } from "@/app/(tenant)/[tenantSlug]/admin/chamados/admin-ticket-table";
import { ThemeEditorForm } from "@/app/(tenant)/[tenantSlug]/admin/tema/theme-editor-form";
import { LoginForm } from "@/app/(tenant)/[tenantSlug]/auth/login-form";

import { resolveTenant } from "../../fixtures/tenants";
import { TICKET } from "../../fixtures/thread";

const meta: Meta = { title: "Telas" };

export default meta;

export const Login: StoryObj = {
  render: (_args, { globals }) => (
    <div className="max-w-md">
      <LoginForm tenantSlug={resolveTenant(globals.tenant).slug} />
    </div>
  ),
};

export const ChamadosDoAdmin: StoryObj = {
  name: "Chamados do admin",
  render: (_args, { globals }) => (
    <AdminTicketTable
      tickets={[
        { ...TICKET, id: "ticket-2", status: "open", priority: "medium", assignedTo: null },
        TICKET,
        { ...TICKET, id: "ticket-3", status: "resolved", priority: "low" },
      ]}
      assignedNames={{ "user-admin": "Carlos Lima" }}
      adminUserId="user-admin"
      tenantSlug={resolveTenant(globals.tenant).slug}
    />
  ),
};

export const EditorDeMarca: StoryObj = {
  name: "Editor de marca",
  render: (_args, { globals }) => {
    const tenant = resolveTenant(globals.tenant);
    return (
      <ThemeEditorForm
        tenantId={tenant.id}
        currentName={tenant.name}
        currentTheme={tenant.theme}
      />
    );
  },
};
