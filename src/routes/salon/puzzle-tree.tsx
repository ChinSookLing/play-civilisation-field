import { createFileRoute, Link } from "@tanstack/react-router";
import { SalonProse } from "@/components/play/SalonProse";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_007_BY,
  SALON_007_DATE,
  SALON_007_CAPTION,
  SALON_007_FIGURE,
  SALON_007_SLUG,
  SALON_007_STATUS,
  SALON_007_TEXT,
  SALON_007_TITLE,
  salon007Updated,
} from "@/lib/play/salon-007";

export const Route = createFileRoute("/salon/puzzle-tree")({
  head: () => pageMeta(`${SALON_007_TITLE} · Salon · Play`, `${SALON_007_BY}. ${SALON_007_STATUS}.`),
  component: Salon007Page,
});

function Salon007Page() {
  return (
    <main className="min-h-dvh overflow-x-clip bg-bg text-fg">
      <div className="mx-auto min-w-0 max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <h1 className="mt-6 font-display text-4xl tracking-tight text-fg">{SALON_007_TITLE}</h1>
        <p className="mt-4 text-sm text-muted">
          {SALON_007_BY} · {SALON_007_DATE}
        </p>
        <p className="mt-1 text-sm text-muted">{SALON_007_STATUS}</p>
        <SalonProse text={SALON_007_TEXT} figureSrc={SALON_007_FIGURE} figureCaption={SALON_007_CAPTION} />
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_007_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_007_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
        </p>
        <SiteFooter updated={salon007Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
