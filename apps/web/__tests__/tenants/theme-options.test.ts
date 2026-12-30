import { readFileSync } from "node:fs";
import { resolve } from "node:path";

import { describe, expect, it } from "vitest";

import { BUBBLE_STYLES, CHAT_BACKGROUNDS, TENANT_FONTS } from "@/lib/tenants/theme-options";

const schema = readFileSync(
  resolve(__dirname, "../../../../packages/db/prisma/schema.prisma"),
  "utf8",
);

function prismaEnum(name: string): string[] {
  const body = schema.match(new RegExp(`enum ${name} \\{([^}]*)\\}`))?.[1] ?? "";
  return body.split(/\s+/).filter(Boolean);
}

describe("opções de tema", () => {
  it.each([
    ["TenantFont", TENANT_FONTS],
    ["ChatBackground", CHAT_BACKGROUNDS],
    ["BubbleStyle", BUBBLE_STYLES],
  ])("%s tem os mesmos valores no banco e no app", (name, options) => {
    expect(prismaEnum(name)).toEqual(Object.keys(options));
  });
});
