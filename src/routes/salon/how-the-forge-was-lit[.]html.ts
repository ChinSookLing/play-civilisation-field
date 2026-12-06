import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon025StaticHtml } from "@/lib/play/salon-025";

export const Route = createFileRoute("/salon/how-the-forge-was-lit.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon025StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
