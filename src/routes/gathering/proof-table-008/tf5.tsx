import { createFileRoute, Link } from "@tanstack/react-router";
import "katex/dist/katex.min.css";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import { readTf5ArticleHtml } from "@/lib/play/proof-table-008-tf5-read";
import {
  TF5_CREDIT,
  TF5_MANUSCRIPT,
  TF5_REVIEW,
  TF5_SHA256,
  TF5_STATUS,
  TF5_TITLE,
  tf5Updated,
} from "@/lib/play/proof-table-008-tf5";

export const Route = createFileRoute("/gathering/proof-table-008/tf5")({
  head: () =>
    pageMeta(
      `PT-008 · ${TF5_TITLE}`,
      "Five lonely runners. The fastest pair, eight exceptions, and integer certificates. The conditional Fourier readout is a supplementary remark. Existence is classical. TF is not solved. TF-6, TF-7, TF-N remain OPEN.",
    ),
  component: Tf5Page,
});

function Tf5Page() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-4xl px-5 py-10">
        <p className="text-sm">
          <Link to="/gathering" className="text-fg underline decoration-1 underline-offset-4">
            聚 · Gathering
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">PT-008 · Time Forge · 五跑者（TF-5）</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{TF5_TITLE}</h1>
        <p className="mt-4 text-sm text-muted">STATUS: {TF5_STATUS}</p>
        <p className="mt-1 text-sm text-muted">CREDIT: {TF5_CREDIT}</p>
        <p className="mt-1 text-sm text-muted">REVIEW_NATURE: {TF5_REVIEW}</p>
        <p className="mt-1 text-sm text-muted">MANUSCRIPT_SHA256: {TF5_SHA256}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
        <article
          className="mt-8 overflow-x-auto text-sm leading-relaxed [&_.katex-display]:overflow-x-auto [&_h1]:mt-2 [&_h1]:text-2xl [&_h2]:mt-8 [&_h2]:text-xl [&_h3]:mt-6 [&_h3]:text-lg [&_li]:mt-1 [&_p]:mt-4 [&_pre]:my-4 [&_pre]:overflow-x-auto [&_pre]:border [&_pre]:border-line [&_pre]:p-3 [&_pre]:font-mono [&_pre]:text-xs [&_table]:my-4 [&_table]:w-full [&_table]:border-collapse [&_td]:border [&_td]:border-line [&_td]:px-2 [&_td]:py-1 [&_th]:border [&_th]:border-line [&_th]:px-2 [&_th]:py-1 [&_th]:text-left [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: readTf5ArticleHtml(TF5_MANUSCRIPT) }}
        />
        <p className="mt-8 text-sm">
          <a href="/gathering/proof-table-008/tf5.txt" className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <Link to="/salon/five-runners-fastest-pair" className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Salon · SALON-023
          </Link>
        </p>
        <SiteFooter updated={tf5Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
