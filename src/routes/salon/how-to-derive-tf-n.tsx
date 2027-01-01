import { createFileRoute, Link } from "@tanstack/react-router";
import { SalonProse } from "@/components/play/SalonProse";
import { SiteFooter } from "@/components/play/SiteFooter";
import { pageMeta } from "@/lib/play/page-meta";
import {
  SALON_006_BY,
  SALON_006_DATE,
  SALON_006_SLUG,
  SALON_006_STATUS,
  SALON_006_TEXT,
  SALON_006_TITLE,
  salon006Updated,
} from "@/lib/play/salon-006";

export const Route = createFileRoute("/salon/how-to-derive-tf-n")({
  head: () => pageMeta(`${SALON_006_TITLE} · Salon · Play`, `${SALON_006_BY}. ${SALON_006_STATUS}.`),
  component: Salon006Page,
});

function Salon006Page() {
  return (
    <main className="min-h-dvh overflow-x-clip bg-bg text-fg">
      <div className="mx-auto min-w-0 max-w-2xl px-5 py-10">
        <p className="text-sm">
          <Link to="/salon" className="text-fg underline decoration-1 underline-offset-4">
            文 · Salon
          </Link>
        </p>
        <h1 className="mt-6 font-display text-4xl tracking-tight text-fg">{SALON_006_TITLE}</h1>
        <p className="mt-4 text-sm text-muted">
          {SALON_006_BY} · {SALON_006_DATE}
        </p>
        <p className="mt-1 text-sm text-muted">{SALON_006_STATUS}</p>
        <SalonProse text={SALON_006_TEXT} />
        <p className="mt-8 text-sm">
          <a href={`/salon/${SALON_006_SLUG}.txt`} className="text-fg underline decoration-1 underline-offset-4">
            Plain text
          </a>
          <a href={`/salon/${SALON_006_SLUG}.html`} className="ml-4 text-fg underline decoration-1 underline-offset-4">
            Light reading
          </a>
        </p>
        <SiteFooter updated={salon006Updated()} publishedLabel="Site first published: 2026-09-17" />
      </div>
    </main>
  );
}
