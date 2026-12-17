import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon027V10 } from "@/lib/play/salon-027";

export const Route = createFileRoute("/salon/the-unopened-letter-v1.0.md")({
  server: {
    handlers: {
      GET: () => textResponse(salon027V10(), "text/markdown; charset=utf-8"),
    },
  },
});
