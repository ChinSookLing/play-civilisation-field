import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon023Markdown } from "@/lib/play/salon-023";

export const Route = createFileRoute("/salon/five-runners-fastest-pair.md")({
  server: {
    handlers: {
      GET: () => textResponse(salon023Markdown(), "text/markdown; charset=utf-8"),
    },
  },
});
