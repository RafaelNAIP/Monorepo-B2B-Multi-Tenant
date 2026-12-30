import type { Meta, StoryObj } from "@storybook/react-vite";

import type { ReactNode } from "react";

import { AdminHeader } from "@/app/(tenant)/[tenantSlug]/admin/admin-header";
import { AdminTicketTable } from "@/app/(tenant)/[tenantSlug]/admin/chamados/admin-ticket-table";
import { ThemeEditorForm } from "@/app/(tenant)/[tenantSlug]/admin/tema/theme-editor-form";
import { CompanyCard } from "@/app/(tenant)/[tenantSlug]/admin/company-card";
import { LoginCard } from "@/app/(tenant)/[tenantSlug]/auth/login-card";

import type { Tenant } from "@/lib/tenants/types";

import { resolveTenant } from "../../fixtures/tenants";
import { TICKET } from "../../fixtures/thread";

/** Mesma moldura de admin/layout.tsx. */
function AdminFrame({ tenant, children }: { tenant: Tenant; children: ReactNode }) {
  return (
    <div className="min-h-screen bg-[var(--color-canvas)]">
      <AdminHeader
        tenantSlug={tenant.slug}
        companyName={tenant.name}
        logoUrl={tenant.theme.logoUrl}
        userName="Carlos Lima"
        userRole="admin"
      />
      <main className="mx-auto max-w-6xl p-8">{children}</main>
    </div>
  );
}

const meta: Meta = { title: "Telas", parameters: { layout: "fullscreen" } };

export default meta;

export const Login: StoryObj = {
  render: (_args, { globals }) => {
    const { slug, name, theme } = resolveTenant(globals.tenant);
    return <LoginCard tenantSlug={slug} companyName={name} logoUrl={theme.logoUrl} />;
  },
};

export const ChamadosDoAdmin: StoryObj = {
  name: "Chamados do admin",
  render: (_args, { globals }) => (
    <AdminFrame tenant={resolveTenant(globals.tenant)}>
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
    </AdminFrame>
  ),
};

export const EditorDeMarca: StoryObj = {
  name: "Editor de marca",
  render: (_args, { globals }) => {
    const tenant = resolveTenant(globals.tenant);
    return (
      <AdminFrame tenant={tenant}>
        <ThemeEditorForm
          currentName={tenant.name}
          currentTheme={tenant.theme}
        />
      </AdminFrame>
    );
  },
};

export const MinhaEmpresa: StoryObj = {
  name: "Minha empresa",
  render: (_args, { globals }) => {
    const tenant = resolveTenant(globals.tenant);
    return (
      <AdminFrame tenant={tenant}>
        <CompanyCard tenant={tenant} />
      </AdminFrame>
    );
  },
};
