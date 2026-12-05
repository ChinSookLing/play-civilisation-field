import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_024_CATEGORY,
  SALON_024_CREDIT,
  SALON_024_ENGLISH,
  SALON_024_READING,
  SALON_024_REVIEW,
  SALON_024_SHA256,
  SALON_024_SLUG,
  SALON_024_STATUS,
  SALON_024_SUBTITLE,
  SALON_024_TITLE,
  salon024ArticleHtml,
  salon024Updated,
} from "@/lib/play/salon-024";

export const Route = createFileRoute("/salon/neon-living-room")({
  head: () =>
    pageMeta(
      `${SALON_024_TITLE} · Salon · Play`,
      "SALON-024. A narrative of the 2026-12-05 meeting in Neon's living room. No new theorem. Not a proof-wall record. Not posted to X. The proof-table ledger is unchanged.",
    ),
  component: Salon024Page,
});

function Salon024Page() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">ID: SALON-024 · {SALON_024_CATEGORY}</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{SALON_024_TITLE}</h1>
        <p className="mt-2 text-sm text-fg">SUBTITLE: {SALON_024_SUBTITLE}</p>
        <p className="mt-2 text-sm text-muted">{SALON_024_ENGLISH}</p>
        <p className="mt-4 text-sm text-muted">STATUS: {SALON_024_STATUS}</p>
        <p className="mt-1 text-sm text-muted">CREDIT: {SALON_024_CREDIT}</p>
        <p className="mt-1 text-sm text-muted">REVIEW_NATURE: {SALON_024_REVIEW}</p>
        <p className="mt-1 text-sm text-muted">TEXT_SHA256: {SALON_024_SHA256}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
        <article
          className="mt-8 text-sm leading-relaxed [&_h1]:mt-2 [&_h1]:text-2xl [&_h2]:mt-8 [&_h2]:text-xl [&_blockquote]:my-3 [&_blockquote]:border-l [&_blockquote]:border-line [&_blockquote]:pl-3 [&_p]:mt-4 [&_li]:mt-1 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: salon024ArticleHtml() }}
        />
        <p className="mt-4 text-sm">
          <Link to={SALON_024_READING.href} className="text-fg underline decoration-1 underline-offset-4">
            {SALON_024_READING.label}
          </Link>
        </p>
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_024_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_024_SLUG}.md`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Markdown
          </a>
          <a href={`/salon/${SALON_024_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
        </p>
        <SiteFooter updated={salon024Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
