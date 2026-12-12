import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { reviewText } from "@/lib/play/proof-table-008-review";

export const Route = createFileRoute("/gathering/proof-table-008/review.txt")({
  server: {
    handlers: {
      GET: () => textResponse(reviewText(), "text/plain; charset=utf-8"),
    },
  },
});
