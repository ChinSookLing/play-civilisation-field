import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon022Plain } from "@/lib/play/salon-022";

export const Route = createFileRoute("/salon/eight-runners-k5.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon022Plain(), "text/plain; charset=utf-8"),
    },
  },
});
