import { createFileRoute, Link } from "@tanstack/react-router";
import "katex/dist/katex.min.css";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import { readArticleHtml } from "@/lib/play/read-html";
import {
  T8_CLOSED_GLOBAL,
  T8_CLOSED_K5,
  T8_CLOSED_KIMI,
  T8_CLOSED_MANUSCRIPT,
  T8_CLOSED_SHA256,
  T8_CLOSED_STATUS,
  T8_CLOSED_TITLE,
  t8ClosedUpdated,
} from "@/lib/play/proof-table-008-t8-closed";

export const Route = createFileRoute("/gathering/proof-table-008/t8-closed")({
  head: () =>
    pageMeta(
      `PT-008 · ${T8_CLOSED_TITLE}`,
      "T8 integer model closed inside the project on 2026-11-29, conditional on C48 and T2–T7. Not externally peer-reviewed. The proof table stays OPEN.",
    ),
  component: T8ClosedPage,
});

function T8ClosedPage() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/gathering" className="text-fg underline decoration-1 underline-offset-4">
            聚 · Gathering
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">PT-008 · Time Forge · 八跑者（T8）</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{T8_CLOSED_TITLE}</h1>
        <p className="mt-4 text-sm text-muted">STATUS: {T8_CLOSED_STATUS}</p>
        <p className="mt-1 text-sm text-muted">MANUSCRIPT_SHA256: {T8_CLOSED_SHA256}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. The earlier T8 page stays.</p>
        <article
          className="mt-8 text-sm leading-relaxed [&_h1]:mt-2 [&_h1]:text-2xl [&_p]:mt-4 [&_li]:mt-1 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-line [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-line [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-line [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: readArticleHtml(T8_CLOSED_MANUSCRIPT) }}
        />
        <p className="mt-8 text-sm">
          <a href="/gathering/proof-table-008/t8-closed.txt" className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={T8_CLOSED_GLOBAL} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Global ZIP
          </a>
          <a href={T8_CLOSED_KIMI} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Kimi review
          </a>
          <a href={T8_CLOSED_K5} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            K=5 ZIP
          </a>
        </p>
        <SiteFooter updated={t8ClosedUpdated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
