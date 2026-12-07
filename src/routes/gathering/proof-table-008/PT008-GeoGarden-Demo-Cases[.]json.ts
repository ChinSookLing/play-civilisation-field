import { createFileRoute } from "@tanstack/react-router";
import { DEMO_CASES } from "@/lib/play/proof-table-008-geogarden";

export const Route = createFileRoute("/gathering/proof-table-008/PT008-GeoGarden-Demo-Cases.json")({
  server: {
    handlers: {
      GET: () =>
        new Response(DEMO_CASES, {
          status: 200,
          headers: {
            "content-type": "application/json; charset=utf-8",
            "content-disposition": 'inline; filename="PT008-GeoGarden-Demo-Cases.json"',
            "cache-control": "no-store",
          },
        }),
    },
  },
});
