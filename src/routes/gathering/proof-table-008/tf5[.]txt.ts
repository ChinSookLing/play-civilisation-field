import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { tf5Plain } from "@/lib/play/proof-table-008-tf5";

export const Route = createFileRoute("/gathering/proof-table-008/tf5.txt")({
  server: {
    handlers: {
      GET: () => textResponse(tf5Plain(), "text/plain; charset=utf-8"),
    },
  },
});
