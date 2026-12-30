import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { MessageList } from "@/components/thread/message-list";
import type { Message } from "@/lib/messages/types";

const message: Message = {
  id: "m1",
  ticketId: "tkt_1",
  tenantId: "t1",
  senderRole: "client",
  senderName: "Ana",
  content: "Oi",
  createdAt: new Date("2026-12-01T13:00:00Z"),
};
const html = (currentRole: "admin" | "client", messages = [message]) =>
  renderToStaticMarkup(createElement(MessageList, { messages, currentRole }));

describe("MessageList — fundo do chat", () => {
  it("aplica o fundo da marca só na visão do cliente", () => {
    expect(html("client")).toContain("chat-canvas");
    expect(html("client", [])).toContain("chat-canvas");
    expect(html("admin")).not.toContain("chat-canvas");
    expect(html("admin", [])).not.toContain("chat-canvas");
  });
});
