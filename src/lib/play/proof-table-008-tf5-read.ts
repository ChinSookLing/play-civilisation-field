import { readArticleHtml } from "./read-html.ts";

// Display and code delimiters in the TF5 manuscript. The stored file is not
// rewritten. This pass exists only so the new page can render. It is not used
// by the T6, T7, or T8 readers.
export function adaptTf5Delimiters(source: string): string {
  const lines = source.split("\n");
  let fence: "none" | "tilde" | "backtick" = "none";
  const out: string[] = [];
  for (const line of lines) {
    const trimmed = line.trim();
    if (fence === "none" && trimmed.startsWith("~~~")) {
      fence = "tilde";
      out.push("```" + trimmed.slice(3));
      continue;
    }
    if (fence === "tilde" && trimmed.startsWith("~~~")) {
      fence = "none";
      out.push("```");
      continue;
    }
    if (fence === "none" && trimmed.startsWith("```")) {
      fence = "backtick";
      out.push(line);
      continue;
    }
    if (fence === "backtick" && trimmed.startsWith("```")) {
      fence = "none";
      out.push(line);
      continue;
    }
    if (fence !== "none") {
      out.push(line);
      continue;
    }
    if (trimmed === "\\[" || trimmed === "\\]") {
      out.push("$$");
      continue;
    }
    out.push(line.replace(/\\\(([\s\S]*?)\\\)/g, (_match, tex: string) => `$${tex}$`));
  }
  return out.join("\n");
}

export function readTf5ArticleHtml(source: string): string {
  return readArticleHtml(adaptTf5Delimiters(source));
}
