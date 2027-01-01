import katex from "katex";
import "katex/dist/katex.min.css";
import type { Block, Inline } from "@/lib/play/salon-prose";
import { parseSalon } from "@/lib/play/salon-prose";

function htmlMath(tex: string, display: boolean): string {
  return katex.renderToString(tex, {
    displayMode: display,
    throwOnError: false,
    strict: "ignore",
  });
}

function Inlines({ nodes }: { nodes: Inline[] }) {
  return (
    <>
      {nodes.map((node, i) => {
        if (node.t === "text") return <span key={i}>{node.s}</span>;
        if (node.t === "br") return <br key={i} />;
        if (node.t === "em")
          return (
            <em key={i}>
              <Inlines nodes={node.s} />
            </em>
          );
        if (node.t === "strong")
          return (
            <strong key={i}>
              <Inlines nodes={node.s} />
            </strong>
          );
        if (node.t === "code")
          return (
            <code key={i} className="font-mono text-[0.92em]">
              {node.s}
            </code>
          );
        if (node.t === "link")
          return (
            <a key={i} href={node.href} className="underline decoration-1 underline-offset-4">
              <Inlines nodes={node.s} />
            </a>
          );
        return (
          <span
            key={i}
            className="salon-math-inline"
            dangerouslySetInnerHTML={{ __html: htmlMath(node.s, false) }}
          />
        );
      })}
    </>
  );
}

const alignClass = {
  left: "text-left",
  right: "text-right",
  center: "text-center",
} as const;

function Blocks({ blocks, figureSrc, figureCaption }: { blocks: Block[]; figureSrc?: string; figureCaption?: string }) {
  return (
    <>
      {blocks.map((block, i) => {
        if (block.t === "hr") return <hr key={i} className="my-8 border-line" />;
        if (block.t === "math")
          return (
            <div
              key={i}
              className="salon-math my-4 max-w-full overflow-x-auto"
              dangerouslySetInnerHTML={{ __html: htmlMath(block.s, true) }}
            />
          );
        if (block.t === "h") {
          const Tag = (`h${Math.min(block.level, 3)}` as "h1" | "h2" | "h3");
          const cls =
            block.level <= 1
              ? "mt-10 font-display text-3xl tracking-tight"
              : block.level === 2
                ? "mt-10 font-display text-2xl tracking-tight"
                : "mt-8 text-lg font-medium";
          return (
            <Tag key={i} className={cls}>
              <Inlines nodes={block.s} />
            </Tag>
          );
        }
        if (block.t === "quote")
          return (
            <blockquote key={i} className="my-6 border-l border-line pl-4 text-muted">
              {block.paras.map((para, j) => (
                <p key={j} className={j ? "mt-3" : ""}>
                  <Inlines nodes={para} />
                </p>
              ))}
            </blockquote>
          );
        if (block.t === "ul")
          return (
            <ul key={i} className="my-4 list-disc space-y-2 pl-5">
              {block.items.map((item, j) => (
                <li key={j}>
                  <Inlines nodes={item} />
                </li>
              ))}
            </ul>
          );
        if (block.t === "table")
          return (
            <div key={i} className="my-4 max-w-full overflow-x-auto">
              <table className="w-max min-w-full border-collapse text-left">
                <thead>
                  {block.head.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <th key={c} className={`border border-line px-2 py-1.5 font-medium ${alignClass[block.align[c] ?? "left"]}`}>
                          <Inlines nodes={cell} />
                        </th>
                      ))}
                    </tr>
                  ))}
                </thead>
                <tbody>
                  {block.body.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c} className={`border border-line px-2 py-1.5 ${alignClass[block.align[c] ?? "left"]}`}>
                          <Inlines nodes={cell} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        const showFigure = figureSrc && figureCaption && block.raw.trim() === figureCaption;
        return (
          <div key={i}>
            {showFigure ? (
              <figure className="my-6 bg-white p-3">
                <a href={figureSrc} target="_blank" rel="noopener noreferrer">
                  <img src={figureSrc} alt={figureCaption.replace(/^\*|\*$/gu, "")} className="mx-auto block h-auto w-full max-w-full" />
                </a>
              </figure>
            ) : null}
            <p className="mt-4">
              <Inlines nodes={block.s} />
            </p>
          </div>
        );
      })}
    </>
  );
}

export function SalonProse({
  text,
  figureSrc,
  figureCaption,
}: {
  text: string;
  figureSrc?: string;
  figureCaption?: string;
}) {
  const blocks = parseSalon(text);
  return (
    <div className="salon-prose mt-8 min-w-0 text-sm leading-relaxed">
      <Blocks blocks={blocks} figureSrc={figureSrc} figureCaption={figureCaption} />
    </div>
  );
}
