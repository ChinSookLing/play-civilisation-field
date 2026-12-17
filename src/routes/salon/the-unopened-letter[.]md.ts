import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon027Markdown } from "@/lib/play/salon-027";

export const Route = createFileRoute("/salon/the-unopened-letter.md")({
  server: {
    handlers: {
      GET: () => textResponse(salon027Markdown(), "text/markdown; charset=utf-8"),
    },
  },
});
