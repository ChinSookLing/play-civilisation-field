import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_027_CATEGORY,
  SALON_027_CREDIT,
  SALON_027_ENGLISH,
  SALON_027_READING,
  SALON_027_REVIEW,
  SALON_027_SHA256,
  SALON_027_SHA_NOTE,
  SALON_027_SLUG,
  SALON_027_STATUS,
  SALON_027_SUBTITLE,
  SALON_027_TITLE,
  SALON_027_V10_SHA256,
  SALON_027_VERSION,
  salon027ArticleHtml,
  salon027Updated,
} from "@/lib/play/salon-027";

export const Route = createFileRoute("/salon/the-unopened-letter")({
  head: () =>
    pageMeta(
      `${SALON_027_TITLE} · Salon · Play`,
      "SALON-027. The letter that was never opened. Narrative. No new theorem. Not a proof. The piece keeps the terminal formula OPEN. Not a proof-wall record. Not posted to X. The proof-table ledger is unchanged.",
    ),
  component: Salon027Page,
});

function Salon027Page() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">ID: SALON-027 · {SALON_027_CATEGORY}</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{SALON_027_TITLE}</h1>
        <p className="mt-2 text-sm text-fg">SUBTITLE: {SALON_027_SUBTITLE}</p>
        <p className="mt-2 text-sm text-muted">{SALON_027_ENGLISH}</p>
        <p className="mt-4 text-sm text-muted">STATUS: {SALON_027_STATUS}</p>
        <p className="mt-1 text-sm text-muted">VERSION: {SALON_027_VERSION}</p>
        <p className="mt-1 text-sm">
          <a href={`/salon/${SALON_027_SLUG}-v1.0.md`} className="text-fg underline decoration-1 underline-offset-4">
            v1.0
          </a>
          <span className="text-muted"> · TEXT_SHA256: {SALON_027_V10_SHA256}</span>
        </p>
        <p className="mt-1 text-sm text-muted">CREDIT: {SALON_027_CREDIT}</p>
        <p className="mt-1 text-sm text-muted">REVIEW_NATURE: {SALON_027_REVIEW}</p>
        <p className="mt-1 text-sm text-muted">TEXT_SHA256: {SALON_027_SHA256}</p>
        <p className="mt-1 text-sm text-muted">{SALON_027_SHA_NOTE}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
        <article
          className="mt-8 text-sm leading-relaxed [&_h1]:mt-2 [&_h1]:text-2xl [&_h2]:mt-8 [&_h2]:text-xl [&_blockquote]:my-3 [&_blockquote]:border-l [&_blockquote]:border-line [&_blockquote]:pl-3 [&_p]:mt-4 [&_li]:mt-1 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:my-3 [&_ol]:list-decimal [&_ol]:pl-5 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: salon027ArticleHtml() }}
        />
        <p className="mt-4 text-sm">
          <Link to={SALON_027_READING.href} className="text-fg underline decoration-1 underline-offset-4">
            {SALON_027_READING.label}
          </Link>
        </p>
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_027_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_027_SLUG}.md`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Markdown
          </a>
          <a href={`/salon/${SALON_027_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
        </p>
        <SiteFooter updated={salon027Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
