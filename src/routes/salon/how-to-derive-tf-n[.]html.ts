import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon028StaticHtml } from "@/lib/play/salon-028";

export const Route = createFileRoute("/salon/how-to-derive-tf-n.html")({
  server: {
    handlers: {
      GET: () => textResponse(salon028StaticHtml(), "text/html; charset=utf-8"),
    },
  },
});
