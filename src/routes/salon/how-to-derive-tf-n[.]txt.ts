import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon028Plain } from "@/lib/play/salon-028";

export const Route = createFileRoute("/salon/how-to-derive-tf-n.txt")({
  server: {
    handlers: {
      GET: () => textResponse(salon028Plain(), "text/plain; charset=utf-8"),
    },
  },
});
