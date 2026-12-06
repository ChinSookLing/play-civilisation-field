import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon026Plain } from "@/lib/play/salon-026";

export const Route = createFileRoute("/salon/where-is-the-formula.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon026Plain(), "text/plain; charset=utf-8"),
    },
  },
});
