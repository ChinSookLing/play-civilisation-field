import { createFileRoute } from "@tanstack/react-router";
import { textResponse } from "@/lib/play/json-response";
import { salon022Markdown } from "@/lib/play/salon-022";

export const Route = createFileRoute("/salon/eight-runners-k5.md")({
  server: {
    handlers: {
      GET: () => textResponse(salon022Markdown(), "text/markdown; charset=utf-8"),
    },
  },
});
