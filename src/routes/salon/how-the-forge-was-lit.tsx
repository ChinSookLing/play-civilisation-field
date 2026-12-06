import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_025_CATEGORY,
  SALON_025_CREDIT,
  SALON_025_ENGLISH,
  SALON_025_READING,
  SALON_025_REVIEW,
  SALON_025_SHA256,
  SALON_025_SHA_NOTE,
  SALON_025_SLUG,
  SALON_025_STATUS,
  SALON_025_SUBTITLE,
  SALON_025_TITLE,
  salon025ArticleHtml,
  salon025Updated,
} from "@/lib/play/salon-025";

export const Route = createFileRoute("/salon/how-the-forge-was-lit")({
  head: () =>
    pageMeta(
      `${SALON_025_TITLE} · Salon · Play`,
      "SALON-025. A film panorama of how the time forge was lit. Narrative. No new theorem. Does not claim first discovery. Not a proof-wall record. Not posted to X. The proof-table ledger is unchanged.",
    ),
  component: Salon025Page,
});

function Salon025Page() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">ID: SALON-025 · {SALON_025_CATEGORY}</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{SALON_025_TITLE}</h1>
        <p className="mt-2 text-sm text-fg">SUBTITLE: {SALON_025_SUBTITLE}</p>
        <p className="mt-2 text-sm text-muted">{SALON_025_ENGLISH}</p>
        <p className="mt-4 text-sm text-muted">STATUS: {SALON_025_STATUS}</p>
        <p className="mt-1 text-sm text-muted">CREDIT: {SALON_025_CREDIT}</p>
        <p className="mt-1 text-sm text-muted">REVIEW_NATURE: {SALON_025_REVIEW}</p>
        <p className="mt-1 text-sm text-muted">TEXT_SHA256: {SALON_025_SHA256}</p>
        <p className="mt-1 text-sm text-muted">{SALON_025_SHA_NOTE}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
        <article
          className="mt-8 text-sm leading-relaxed [&_h1]:mt-2 [&_h1]:text-2xl [&_h2]:mt-8 [&_h2]:text-xl [&_blockquote]:my-3 [&_blockquote]:border-l [&_blockquote]:border-line [&_blockquote]:pl-3 [&_p]:mt-4 [&_li]:mt-1 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: salon025ArticleHtml() }}
        />
        <p className="mt-4 text-sm">
          <Link to={SALON_025_READING.href} className="text-fg underline decoration-1 underline-offset-4">
            {SALON_025_READING.label}
          </Link>
        </p>
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_025_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_025_SLUG}.md`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Markdown
          </a>
          <a href={`/salon/${SALON_025_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
        </p>
        <SiteFooter updated={salon025Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
