import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { reviewPlain } from "@/lib/play/proof-table-008-review";

export const Route = createFileRoute("/gathering/proof-table-008/review.txt")({
  server: {
    handlers: {
      GET: () => textResponse(reviewPlain(), "text/plain; charset=utf-8"),
    },
  },
});
