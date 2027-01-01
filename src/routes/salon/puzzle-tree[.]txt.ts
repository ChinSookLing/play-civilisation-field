import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon029Plain } from "@/lib/play/salon-029";

export const Route = createFileRoute("/salon/puzzle-tree.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon029Plain(), "text/plain; charset=utf-8"),
    },
  },
});
