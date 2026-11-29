import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { t8ClosedPlain } from "@/lib/play/proof-table-008-t8-closed";

export const Route = createFileRoute("/gathering/proof-table-008/t8-closed.txt")({
  server: {
    handlers: {
      GET: () => textResponse(t8ClosedPlain(), "text/plain; charset=utf-8"),
    },
  },
});
