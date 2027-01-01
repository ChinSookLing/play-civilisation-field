import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon029StaticHtml } from "@/lib/play/salon-029";

export const Route = createFileRoute("/salon/puzzle-tree.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon029StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
