interface MarkdownMark {
  type: string;
  attrs?: Record<string, string>;
}

export interface MarkdownText {
  type: "text";
  text: string;
  marks?: MarkdownMark[];
}

export interface MarkdownNode {
  type: string;
  attrs?: Record<string, string | number>;
  content?: MarkdownNode[] | MarkdownText[];
  text?: string;
  marks?: MarkdownMark[];
}

function inlineContent(source: string): MarkdownText[] {
  const result: MarkdownText[] = [];
  const tokenPattern =
    /(\*\*.+?\*\*|__.+?__|~~.+?~~|`[^`\n]+`|\*[^*\n]+\*|_[^_\n]+_|\[[^\]]+\]\([^)]+\))/g;
  let cursor = 0;

  for (const match of source.matchAll(tokenPattern)) {
    const token = match[0];
    const index = match.index ?? 0;
    if (index > cursor) {
      result.push({ type: "text", text: source.slice(cursor, index) });
    }

    let text = token;
    let marks: MarkdownMark[] = [];
    if (token.startsWith("**") || token.startsWith("__")) {
      text = token.slice(2, -2);
      marks = [{ type: "bold" }];
    } else if (token.startsWith("~~")) {
      text = token.slice(2, -2);
      marks = [{ type: "strike" }];
    } else if (token.startsWith("`")) {
      text = token.slice(1, -1);
      marks = [{ type: "code" }];
    } else if (token.startsWith("*") || token.startsWith("_")) {
      text = token.slice(1, -1);
      marks = [{ type: "italic" }];
    } else {
      const link = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (link) {
        const [, label, href] = link;
        if (/^(https?:|mailto:|\/|#)/i.test(href)) {
          text = label;
          marks = [{ type: "link", attrs: { href } }];
        }
      }
    }

    result.push({ type: "text", text, ...(marks.length ? { marks } : {}) });
    cursor = index + token.length;
  }

  if (cursor < source.length) {
    result.push({ type: "text", text: source.slice(cursor) });
  }
  return result;
}

function paragraph(text: string): MarkdownNode {
  return { type: "paragraph", content: inlineContent(text) };
}

function isBlockStart(line: string) {
  return (
    /^\s*```/.test(line) ||
    /^#{1,6}\s+/.test(line) ||
    /^\s*[-*+]\s+/.test(line) ||
    /^\s*\d+[.)]\s+/.test(line) ||
    /^\s*>/.test(line) ||
    /^(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)
  );
}

function isBareCodeStart(line: string) {
  return /^(?:\s*(?:const|let|var|function|class|async\s+function|export|import|return|if\s*\(|for\s*\(|while\s*\(|try\b|catch\b|finally\b|throw\b|await\b|fetch\s*\(|console\.|document\.|window\.|use[A-Z]\w*\s*\(|<[A-Z][\w.]*(?:\s|>|\/)))/.test(
    line,
  );
}

function decodeEntities(source: string) {
  return source.replace(
    /&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos|nbsp);/gi,
    (entity, code: string) => {
      const normalized = code.toLowerCase();
      if (normalized === "amp") return "&";
      if (normalized === "lt") return "<";
      if (normalized === "gt") return ">";
      if (normalized === "quot") return '"';
      if (normalized === "apos") return "'";
      if (normalized === "nbsp") return " ";

      const numeric = normalized.startsWith("#x")
        ? Number.parseInt(normalized.slice(2), 16)
        : Number.parseInt(normalized.slice(1), 10);
      try {
        return Number.isFinite(numeric)
          ? String.fromCodePoint(numeric)
          : entity;
      } catch {
        return entity;
      }
    },
  );
}

function normalizeMarkdown(source: string) {
  return decodeEntities(source)
    .replace(/\u00a0/g, " ")
    .replace(/\r\n?/g, "\n")
    .replace(/\\[ \t]*\n/g, "\n")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/^(#{1,6}\s+\*\*[^*\n]+\*\*)[ \t]+(?=\S)/gm, "$1\n")
    .replace(/([^\n])\s+(#{1,6}\s+)/g, "$1\n$2")
    .replace(/([^\n])\s+(>\s+)/g, "$1\n$2")
    .replace(/([^\n])\s+([-*+]\s+(?=[A-Z]|\[))/g, "$1\n$2")
    .replace(/([^\n])\s+(\d+[.)]\s+)/g, "$1\n$2");
}

export function markdownToTiptapContent(source: string): MarkdownNode[] | null {
  const normalized = normalizeMarkdown(source).trim();
  if (!normalized) return null;
  const looksLikeMarkdown =
    /^\s*(?:#{1,6}\s|>|[-*+]\s+|\d+[.)]\s+|```|(?:-{3,}|\*{3,}|_{3,})\s*$)/m.test(
      normalized,
    ) ||
    /(?:\*\*.+?\*\*|~~.+?~~|`[^`]+`|\[[^\]]+\]\([^)]+\))/s.test(normalized);
  if (!looksLikeMarkdown) return null;

  const lines = normalized.split("\n");
  const content: MarkdownNode[] = [];
  let paragraphLines: string[] = [];
  let index = 0;

  const flushParagraph = () => {
    const text = paragraphLines.join(" ").trim();
    if (text) content.push(paragraph(text));
    paragraphLines = [];
  };

  while (index < lines.length) {
    const line = lines[index];
    if (!line.trim()) {
      flushParagraph();
      index += 1;
      continue;
    }

    const fence = line.match(/^\s*```([\w+-]*)\s*$/);
    if (fence) {
      flushParagraph();
      const codeLines: string[] = [];
      index += 1;
      while (index < lines.length && !/^\s*```\s*$/.test(lines[index])) {
        codeLines.push(lines[index]);
        index += 1;
      }
      if (index < lines.length) index += 1;
      const code = codeLines.join("\n");
      content.push({
        type: "codeBlock",
        ...(fence[1] ? { attrs: { language: fence[1] } } : {}),
        content: code ? [{ type: "text", text: code }] : [],
      });
      continue;
    }

    if (isBareCodeStart(line)) {
      flushParagraph();
      const codeLines: string[] = [];
      while (
        index < lines.length &&
        lines[index].trim() &&
        (codeLines.length === 0 || !isBlockStart(lines[index]))
      ) {
        codeLines.push(lines[index]);
        index += 1;
      }
      content.push({
        type: "codeBlock",
        content: [{ type: "text", text: codeLines.join("\n") }],
      });
      continue;
    }

    const heading = line.match(/^\s*(#{1,6})\s+(.+?)\s*#*\s*$/);
    if (heading) {
      flushParagraph();
      content.push({
        type: "heading",
        attrs: { level: Math.min(heading[1].length, 3) },
        content: inlineContent(heading[2]),
      });
      index += 1;
      continue;
    }

    if (/^(?:-{3,}|\*{3,}|_{3,})\s*$/.test(line)) {
      flushParagraph();
      content.push({ type: "horizontalRule" });
      index += 1;
      continue;
    }

    if (/^\s*>/.test(line)) {
      flushParagraph();
      const quoteLines: string[] = [];
      while (index < lines.length && /^\s*>/.test(lines[index])) {
        quoteLines.push(lines[index].replace(/^\s*>\s?/, ""));
        index += 1;
      }
      content.push({
        type: "blockquote",
        content: [paragraph(quoteLines.join(" "))],
      });
      continue;
    }

    const bullet = line.match(/^\s*[-*+]\s+(.*)$/);
    const numbered = line.match(/^\s*\d+[.)]\s+(.*)$/);
    if (bullet || numbered) {
      flushParagraph();
      const listType = bullet ? "bulletList" : "orderedList";
      const itemPattern =
        listType === "bulletList" ? /^\s*[-*+]\s+(.*)$/ : /^\s*\d+[.)]\s+(.*)$/;
      const items: MarkdownNode[] = [];
      while (index < lines.length) {
        const item = lines[index].match(itemPattern);
        if (!item) break;
        items.push({ type: "listItem", content: [paragraph(item[1])] });
        index += 1;
      }
      content.push({ type: listType, content: items });
      continue;
    }

    if (paragraphLines.length && isBlockStart(line)) {
      flushParagraph();
      continue;
    }
    paragraphLines.push(line);
    index += 1;
  }

  flushParagraph();
  return content.length ? content : null;
}

function nodeText(node: MarkdownNode | MarkdownText): string {
  if ("text" in node && typeof node.text === "string") return node.text;
  if ("content" in node && Array.isArray(node.content)) {
    return node.content.map((child) => nodeText(child)).join("");
  }
  return "";
}

export function markdownDocumentTitle(source: string) {
  const content = markdownToTiptapContent(source);
  if (!content || content.length < 2) return null;
  const firstHeading = content.find((node) => node.type === "heading");
  if (!firstHeading) return null;
  const title = nodeText(firstHeading).trim();
  return title && title.length <= 120 ? title : null;
}
