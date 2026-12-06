import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon025Markdown } from "@/lib/play/salon-025";

export const Route = createFileRoute("/salon/how-the-forge-was-lit.md")({
  server: {
    handlers: {
      GET: () => textResponse(salon025Markdown(), "text/markdown; charset=utf-8"),
    },
  },
});
