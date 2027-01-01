import { createFileRoute, Link } from "@tanstack/react-router";
import { SalonProse } from "@/components/play/SalonProse";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_029_BY,
  SALON_029_CAPTION,
  SALON_029_DATE,
  SALON_029_FIGURE,
  SALON_029_SLUG,
  SALON_029_STATUS,
  SALON_029_TEXT,
  SALON_029_TITLE,
  salon029Updated,
} from "@/lib/play/salon-029";

export const Route = createFileRoute("/salon/puzzle-tree")({
  head: () => pageMeta(`${SALON_029_TITLE} · Salon · Play`, `${SALON_029_BY}. ${SALON_029_STATUS}.`),
  component: Salon029Page,
});

function Salon029Page() {
  return (
    <main className="min-h-dvh overflow-x-clip bg-bg text-fg">
      <div className="mx-auto min-w-0 max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <h1 className="mt-6 font-display text-4xl tracking-tight text-fg">{SALON_029_TITLE}</h1>
        <p className="mt-4 text-sm text-muted">
          {SALON_029_BY} · {SALON_029_DATE}
        </p>
        <p className="mt-1 text-sm text-muted">{SALON_029_STATUS}</p>
        <SalonProse text={SALON_029_TEXT} figureSrc={SALON_029_FIGURE} figureCaption={SALON_029_CAPTION} />
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_029_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_029_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
        </p>
        <SiteFooter updated={salon029Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
