import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon025Plain } from "@/lib/play/salon-025";

export const Route = createFileRoute("/salon/how-the-forge-was-lit.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon025Plain(), "text/plain; charset=utf-8"),
    },
  },
});
