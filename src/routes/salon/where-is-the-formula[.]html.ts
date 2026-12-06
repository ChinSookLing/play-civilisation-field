import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon026StaticHtml } from "@/lib/play/salon-026";

export const Route = createFileRoute("/salon/where-is-the-formula.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon026StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
