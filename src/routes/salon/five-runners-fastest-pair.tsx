import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_023_CATEGORY,
  SALON_023_CREDIT,
  SALON_023_ENGLISH,
  SALON_023_READING,
  SALON_023_REVIEW,
  SALON_023_SHA256,
  SALON_023_SLUG,
  SALON_023_STATUS,
  SALON_023_SUBTITLE,
  SALON_023_TITLE,
  salon023ArticleHtml,
  salon023Updated,
} from "@/lib/play/salon-023";

export const Route = createFileRoute("/salon/five-runners-fastest-pair")({
  head: () =>
    pageMeta(
      `${SALON_023_TITLE} · Salon · Play`,
      "SALON-023. Five runners and a certificate anyone can check. Existence is classical. TF is not solved. Not externally peer-reviewed. Not posted to X. The proof-table ledger is unchanged.",
    ),
  component: Salon023Page,
});

function Salon023Page() {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <p className="mt-6 text-sm text-muted">ID: SALON-023 · {SALON_023_CATEGORY}</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight text-fg">{SALON_023_TITLE}</h1>
        <p className="mt-2 text-sm text-fg">SUBTITLE: {SALON_023_SUBTITLE}</p>
        <p className="mt-2 text-sm text-muted">{SALON_023_ENGLISH}</p>
        <p className="mt-4 text-sm text-muted">STATUS: {SALON_023_STATUS}</p>
        <p className="mt-1 text-sm text-muted">CREDIT: {SALON_023_CREDIT}</p>
        <p className="mt-1 text-sm text-muted">REVIEW_NATURE: {SALON_023_REVIEW}</p>
        <p className="mt-1 text-sm text-muted">TEXT_SHA256: {SALON_023_SHA256}</p>
        <p className="mt-1 text-sm text-muted">Not posted to X. The proof-table ledger is unchanged. R003a OPEN · TF OPEN.</p>
        <article
          className="mt-8 text-sm leading-relaxed [&_h1]:mt-2 [&_h1]:text-2xl [&_h2]:mt-8 [&_h2]:text-xl [&_p]:mt-4 [&_blockquote]:my-3 [&_blockquote]:border-l [&_blockquote]:border-line [&_blockquote]:pl-3 [&_li]:mt-1 [&_ul]:my-3 [&_ul]:list-disc [&_ul]:pl-5 [&_a]:underline"
          dangerouslySetInnerHTML={{ __html: salon023ArticleHtml() }}
        />
        <p className="mt-4 text-sm">
          <Link to={SALON_023_READING.href} className="text-fg underline decoration-1 underline-offset-4">
            {SALON_023_READING.label}
          </Link>
        </p>
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_023_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_023_SLUG}.md`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Markdown
          </a>
          <a href={`/salon/${SALON_023_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
          <Link to="/gathering/proof-table-008/tf5" className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Gathering · PT008-TF5
          </Link>
        </p>
        <SiteFooter updated={salon023Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
