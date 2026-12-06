import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon026Markdown } from "@/lib/play/salon-026";

export const Route = createFileRoute("/salon/where-is-the-formula.md")({
  server: {
    handlers: {
      GET: () => textResponse(salon026Markdown(), "text/markdown; charset=utf-8"),
    },
  },
});
