import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_022_CATEGORY,
  SALON_022_CREDIT,
  SALON_022_ENGLISH,
  SALON_022_READING,
  SALON_022_REVIEW,
  SALON_022_SHA256,
  SALON_022_SLUG,
  SALON_022_STATUS,
  SALON_022_SUBTITLE,
  SALON_022_TITLE,
  salon022ArticleHtml,
  salon022Updated,
} from "@/lib/play/salon-022";

export const Route = createFileRoute("/salon/eight-runners-k5")({
  head: () =>
    pageMeta(
      `${SALON_022_TITLE} · Salon · Play`,
      "SALON-022. Eight runners and the stubborn K=5. A dramatised narrative. Not externally peer-reviewed. Not posted to X. The proof-table ledger is unchanged.",
    ),
  component: Salon022Page,
});

function Salon022Page() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">ID: SALON-022 · {SALON_022_CATEGORY}</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{SALON_022_TITLE}</h1>
        <p className="mt-2 text-sm text-fg">SUBTITLE: {SALON_022_SUBTITLE}</p>
        <p className="mt-2 text-sm text-muted">{SALON_022_ENGLISH}</p>
        <p className="mt-4 text-sm text-muted">STATUS: {SALON_022_STATUS}</p>
        <p className="mt-1 text-sm text-muted">CREDIT: {SALON_022_CREDIT}</p>
        <p className="mt-1 text-sm text-muted">REVIEW_NATURE: {SALON_022_REVIEW}</p>
        <p className="mt-1 text-sm text-muted">TEXT_SHA256: {SALON_022_SHA256}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged.</p>
        <article
          className="mt-8 text-sm leading-relaxed [&_h1]:mt-2 [&_h1]:text-2xl [&_p]:mt-4 [&_blockquote]:my-3 [&_blockquote]:border-l [&_blockquote]:border-line [&_blockquote]:pl-3 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: salon022ArticleHtml() }}
        />
        <p className="mt-4 text-sm">
          <Link to={SALON_022_READING.href} className="text-fg underline decoration-1 underline-offset-4">
            {SALON_022_READING.label}
          </Link>
        </p>
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_022_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_022_SLUG}.md`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Markdown
          </a>
          <a href={`/salon/${SALON_022_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
        </p>
        <SiteFooter updated={salon022Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
