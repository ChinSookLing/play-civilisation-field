import { createFileRoute, Link } from "@tanstack/react-router";
import "katex/dist/katex.min.css";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import { readArticleHtml } from "@/lib/play/read-html";
import {
  DEMO_JSON,
  GEOGARDEN_MD,
  GEOGARDEN_PAGE,
  REVIEW_CREDIT,
  REVIEW_MANUSCRIPT,
  REVIEW_MD,
  REVIEW_NATURE,
  REVIEW_SHA256,
  REVIEW_STATUS,
  REVIEW_TITLE,
  REVIEW_TXT,
  reviewUpdated,
} from "@/lib/play/proof-table-008-review";

export const Route = createFileRoute("/gathering/proof-table-008/review")({
  head: () =>
    pageMeta(
      REVIEW_TITLE,
      "PT-008 Gathering. AI review record and the author's responses for preprint v1.0. Not the preprint. TF-N remains OPEN. Not externally peer-reviewed.",
    ),
  component: ReviewPage,
});

function ReviewPage() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-4xl px-5 py-10">
        <p className="text-sm">
          <Link to="/gathering" className="text-fg underline decoration-1 underline-offset-4">
            聚 · Gathering
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">PT-008 · Time Forge · v1.0</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{REVIEW_TITLE}</h1>
        <p className="mt-3 text-sm">
          <a
            href="https://doi.org/10.5281/zenodo.24935120"
            className="text-fg underline decoration-1 underline-offset-4"
            rel="noreferrer"
          >
            Preprint · Time Forge: Certifiable Time Selection for Six and Seven Lonely Runners · DOI 10.5281/zenodo.24935120
          </a>
        </p>
        <p className="mt-4 text-sm text-muted">STATUS: {REVIEW_STATUS}</p>
        <p className="mt-1 text-sm text-muted">CREDIT: {REVIEW_CREDIT}</p>
        <p className="mt-1 text-sm text-muted">REVIEW_NATURE: {REVIEW_NATURE}</p>
        <p className="mt-1 text-sm text-muted">TEXT_SHA256: {REVIEW_SHA256}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. TF-N remains OPEN.</p>
        <p className="mt-4 text-sm">
          <a href={REVIEW_MD} className="text-fg underline decoration-1 underline-offset-4">
            Markdown
          </a>
          <a href={REVIEW_TXT} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={GEOGARDEN_PAGE} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            GeoGarden 說明
          </a>
          <a href={GEOGARDEN_MD} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            說明 Markdown
          </a>
          <a href={DEMO_JSON} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            示範 JSON
          </a>
        </p>
        <article
          className="mt-8 overflow-x-auto text-sm leading-relaxed [&_.katex-display]:overflow-x-auto [&_h1]:mt-2 [&_h1]:text-2xl [&_h2]:mt-8 [&_h2]:text-xl [&_h3]:mt-6 [&_h3]:text-lg [&_li]:mt-1 [&_p]:mt-4 [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-line [&_td]:px-2 [&_td]:py-1 [&_td]:align-top [&_th]:border [&_th]:border-line [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: readArticleHtml(REVIEW_MANUSCRIPT) }}
        />
        <SiteFooter updated={reviewUpdated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
