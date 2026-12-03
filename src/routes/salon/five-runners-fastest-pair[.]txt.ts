import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon023Plain } from "@/lib/play/salon-023";

export const Route = createFileRoute("/salon/five-runners-fastest-pair.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon023Plain(), "text/plain; charset=utf-8"),
    },
  },
});
