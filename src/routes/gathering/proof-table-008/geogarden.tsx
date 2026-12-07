import { createFileRoute, Link } from "@tanstack/react-router";
import "katex/dist/katex.min.css";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import { readArticleHtml } from "@/lib/play/read-html";
import {
  DEMO_CASES_SHA256,
  DEMO_JSON,
  GEOGARDEN_MD,
  GEOGARDEN_SHA256,
  GEOGARDEN_STATUS,
  GEOGARDEN_SUMMARY,
  GEOGARDEN_TITLE,
  REVIEW_PAGE,
  geogardenUpdated,
} from "@/lib/play/proof-table-008-geogarden";

export const Route = createFileRoute("/gathering/proof-table-008/geogarden")({
  head: () =>
    pageMeta(
      GEOGARDEN_TITLE,
      "GeoGarden. Integer-checkable time selection for six and seven runners. Ten demonstration cases. TF-N remains OPEN. Not the preprint.",
    ),
  component: GeogardenPage,
});

function GeogardenPage() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-3xl px-5 py-10">
        <p className="text-sm">
          <Link to="/gathering" className="text-fg underline decoration-1 underline-offset-4">
            聚 · Gathering
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">PT-008 · GeoGarden · v1.0.0</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{GEOGARDEN_TITLE}</h1>
        <p className="mt-4 text-sm text-muted">STATUS: {GEOGARDEN_STATUS}</p>
        <p className="mt-1 text-sm text-muted">TEXT_SHA256: {GEOGARDEN_SHA256}</p>
        <p className="mt-1 text-sm text-muted">DEMO_CASES_SHA256: {DEMO_CASES_SHA256}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. TF-N remains OPEN.</p>
        <p className="mt-4 text-sm">
          <a href={GEOGARDEN_MD} className="text-fg underline decoration-1 underline-offset-4">
            Markdown
          </a>
          <a href={DEMO_JSON} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            PT008-GeoGarden-Demo-Cases.json
          </a>
          <a href={REVIEW_PAGE} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            AI 審讀紀錄
          </a>
        </p>
        <article
          className="mt-8 overflow-x-auto text-sm leading-relaxed [&_.katex-display]:overflow-x-auto [&_h1]:mt-2 [&_h1]:text-2xl [&_h2]:mt-8 [&_h2]:text-xl [&_li]:mt-1 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:mt-4 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: readArticleHtml(GEOGARDEN_SUMMARY) }}
        />
        <SiteFooter updated={geogardenUpdated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
