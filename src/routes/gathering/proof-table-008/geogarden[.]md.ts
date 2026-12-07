import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { geogardenPlain } from "@/lib/play/proof-table-008-geogarden";

export const Route = createFileRoute("/gathering/proof-table-008/geogarden.md")({
  server: {
    handlers: {
      GET: () => textResponse(geogardenPlain(), "text/markdown; charset=utf-8"),
    },
  },
});
