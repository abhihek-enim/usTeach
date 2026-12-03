interface MarkdownMark {
  type: string;
  attrs?: Record<string, string>;
}

interface MarkdownText {
  type: "text";
  text: string;
  marks?: MarkdownMark[];
}

interface MarkdownNode {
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

export function markdownToTiptapContent(source: string): MarkdownNode[] | null {
  const normalized = source.replace(/\r\n?/g, "\n");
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
