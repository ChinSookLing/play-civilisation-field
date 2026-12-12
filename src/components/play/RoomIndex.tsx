import type { ReactNode } from "react";
import { SheetBottom, SheetTop } from "@/components/play/SheetMark";
import type { Sheet } from "@/lib/play/sheet";

export type RoomItem = {
  href: string;
  title: string;
  subtitle?: string;
  note: string;
  status?: string;
  light?: string;
  id?: string;
  also?: { href: string; label: string };
};

export function RoomIndex({
  mark,
  title,
  intro,
  sections,
  sheet,
  numbered = false,
  banner,
}: {
  mark: string;
  title: string;
  intro: string;
  sections: { heading?: string; items: RoomItem[] }[];
  sheet: Sheet;
  numbered?: boolean;
  banner?: ReactNode;
}) {
  return (
    <main className="min-h-dvh bg-bg text-fg">
      <div className="mx-auto max-w-2xl px-5 py-10">
        <SheetTop sheet={sheet} />
        <p className="text-xs tracking-[0.18em] text-muted uppercase">Civilisation Field · {mark}</p>
        <h1 className="mt-2 font-display text-4xl tracking-tight">{title}</h1>
        <p className="mt-4 text-base leading-relaxed text-fg">{intro}</p>
        {banner}
        {sections.map((section) => (
          <section key={section.heading ?? "items"} className="mt-8">
            {section.heading ? <h2 className="font-display text-2xl">{section.heading}</h2> : null}
            {section.items.length === 0 ? (
              <p className="mt-3 text-base text-muted">Nothing inside yet.</p>
            ) : (
              <ul className={`${section.heading ? "mt-3" : ""} divide-y divide-line border-y border-line`}>
                {section.items.map((item, index) => (
                  <li key={item.href} className="py-4">
                    {item.id ? <p className="text-xs tracking-[0.14em] text-muted">ID: {item.id}</p> : null}
                    <a href={item.href} className="font-display text-2xl text-fg underline decoration-1 underline-offset-4">
                      {numbered ? <span className="mr-3 text-muted">{String(index + 1).padStart(2, "0")}</span> : null}
                      {item.title}
                    </a>
                    {item.subtitle ? <p className="mt-1 text-sm text-fg">{item.subtitle}</p> : null}
                    {item.status ? <p className="mt-1 text-sm text-fg">{item.status}</p> : null}
                    <p className="mt-1 text-sm text-muted">{item.note}</p>
                    {item.also ? (
                      <p className="mt-2 text-sm">
                        <a href={item.also.href} className="text-fg underline decoration-1 underline-offset-4" rel="noreferrer">
                          {item.also.label}
                        </a>
                      </p>
                    ) : null}
                    {item.light ? (
                      <p className="mt-2 text-sm">
                        <a href={item.light} className="text-fg underline decoration-1 underline-offset-4">Light reading</a>
                      </p>
                    ) : null}
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
        <SheetBottom sheet={sheet} />
      </div>
    </main>
  );
}
