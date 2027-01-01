import { createFileRoute } from "@tanstack/react-router";
import { GeoGarden } from "@/components/geogarden/GeoGarden";
import { pageMeta } from "@/lib/play/page-meta";

export const Route = createFileRoute("/geogarden")({
  head: () =>
    pageMeta(
      "GeoGarden",
      "同一个时钟的两种示意：星象连珠，与圆周跑者证书。几何示意，非天文预报。",
    ),
  component: GeoGarden,
});
