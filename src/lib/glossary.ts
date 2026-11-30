import { GLOSSARY, type GlossaryTerm } from "@/content/glossary";

/** Một thuật ngữ cần gắn link khi gặp lần đầu trong bài. */
export type InlineLink = { id: string; match: string[]; cs: boolean; href: string; title: string };

type LessonRef = { slug: string; label: string };

/** Dấu kết thúc mục "Khái niệm trong bài": trình gắn link chỉ bắt đầu sau dấu này. */
export const CONCEPT_MARKER = "<!-- het-khai-niem -->";

function escapeRegex(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Biểu thức tìm một cách viết như một từ riêng (không dính vào chữ, đường dẫn, tên file khác). */
export function termRegex(alias: string, cs: boolean) {
  return new RegExp(`(?<![\\p{L}\\p{N}_/.-])${escapeRegex(alias)}(?![\\p{L}\\p{N}_]|[./-][\\p{L}\\p{N}])`, cs ? "u" : "iu");
}

/** Bỏ khối code, dòng tiêu đề, phần URL của link; thay `code` bằng khoảng trắng để giữ vị trí. */
function prepare(body: string) {
  const kept: string[] = [];
  let inFence = false;
  for (const line of body.split("\n")) {
    if (line.trimStart().startsWith("```")) {
      inFence = !inFence;
      kept.push("");
      continue;
    }
    kept.push(inFence || /^#{1,6} /.test(line) ? "" : line.replace(/\]\([^)]*\)/g, "]"));
  }
  const withCode = kept.join("\n");
  const text = withCode.replace(/`[^`\n]*`/g, (m) => " ".repeat(m.length));
  return { withCode, text };
}

/** Vị trí đầu tiên mỗi thuật ngữ xuất hiện trong bài (ngoài khối code). */
export function detectTerms(body: string) {
  const { withCode, text } = prepare(body);
  const found = new Map<string, number>();
  for (const term of GLOSSARY) {
    let first = Infinity;
    for (const alias of term.match ?? []) {
      const codeAt = withCode.indexOf("`" + alias + "`");
      if (codeAt >= 0) first = Math.min(first, codeAt);
      const hit = termRegex(alias, Boolean(term.cs)).exec(text);
      if (hit) first = Math.min(first, hit.index);
    }
    if (first !== Infinity) found.set(term.id, first);
  }
  return found;
}

function plain(text: string) {
  return text.replace(/`/g, "");
}

function cell(text: string) {
  return text.replace(/\|/g, "\\|");
}

/** Nhãn bài như "Mở rộng 9" không bị ngắt giữa chừng khi xuống dòng. */
export function nbsp(text: string) {
  return text.replace(/ /g, "\u00a0");
}

function linkTitle(text: string) {
  return plain(text).replace(/"/g, "'");
}

/**
 * Dựng mục "Khái niệm trong bài" cho một bài, và danh sách thuật ngữ cần gắn link trong thân bài.
 * `order` là thứ tự các bài trong lộ trình; `slug` null nghĩa là trang nằm sau mọi bài (như trang Ôn tập).
 */
export function buildConcepts(slug: string | null, body: string, order: LessonRef[]) {
  const position = (s: string) => order.findIndex((lesson) => lesson.slug === s);
  const here = slug ? position(slug) : order.length;
  const found = detectTerms(body);

  const taughtHere: GlossaryTerm[] = [];
  const later: { term: GlossaryTerm; ref: LessonRef | null }[] = [];
  const earlier: { term: GlossaryTerm; ref: LessonRef }[] = [];
  const inline: InlineLink[] = [];

  const sorted = [...GLOSSARY].sort((a, b) => (found.get(a.id) ?? Infinity) - (found.get(b.id) ?? Infinity));
  for (const term of sorted) {
    const taught = (term.taught ?? []).filter((s) => position(s) >= 0);
    if (slug && taught.includes(slug)) {
      taughtHere.push(term);
      continue;
    }
    if (!found.has(term.id)) continue;
    const before = taught.filter((s) => position(s) < here).sort((a, b) => position(b) - position(a))[0];
    if (before) {
      const ref = order[position(before)];
      earlier.push({ term, ref });
      inline.push({ id: term.id, match: term.match ?? [], cs: Boolean(term.cs), href: `/bai/${ref.slug}`, title: `${linkTitle(term.def)} (Đã học ở ${ref.label})` });
    } else {
      const next = taught.map((s) => order[position(s)])[0] ?? null;
      later.push({ term, ref: next });
      inline.push({ id: term.id, match: term.match ?? [], cs: Boolean(term.cs), href: `/thuat-ngu#${term.id}`, title: linkTitle(term.def) });
    }
  }

  // Khái niệm mới xếp theo thứ tự trong bộ thuật ngữ (đã sắp theo thứ tự dễ học), không theo chỗ xuất hiện.
  taughtHere.sort((a, b) => GLOSSARY.indexOf(a) - GLOSSARY.indexOf(b));

  const lines: string[] = ["## Khái niệm trong bài", ""];
  if (taughtHere.length) {
    lines.push("Khái niệm mới, giải thích ngay trong bài này:", "", "| Khái niệm | Nghĩa |", "|---|---|");
    for (const term of taughtHere) lines.push(`| **${cell(term.term)}** | ${cell(term.def)} |`);
    lines.push("");
  }
  if (later.length) {
    lines.push("Có nhắc tới trong bài, học kỹ ở bài sau (đọc nghĩa ngắn ở đây là đủ để hiểu tiếp):", "", "| Khái niệm | Nghĩa | Học kỹ ở |", "|---|---|---|");
    for (const { term, ref } of later) {
      const where = ref ? `[${nbsp(ref.label)}](/bai/${ref.slug})` : `[Thuật ngữ](/thuat-ngu#${term.id})`;
      lines.push(`| [${cell(term.term)}](/thuat-ngu#${term.id}) | ${cell(term.def)} | ${where} |`);
    }
    lines.push("");
  }
  if (earlier.length) {
    lines.push(
      "<details>",
      `<summary>Khái niệm đã học ở bài trước (${earlier.length}), bấm để xem lại</summary>`,
      "",
      "| Khái niệm | Nghĩa | Đã học ở |",
      "|---|---|---|",
    );
    for (const { term, ref } of earlier) lines.push(`| ${cell(term.term)} | ${cell(term.def)} | [${nbsp(ref.label)}](/bai/${ref.slug}) |`);
    lines.push("", "</details>", "");
  }
  lines.push(CONCEPT_MARKER, "");

  const empty = !taughtHere.length && !later.length && !earlier.length;
  return { block: empty ? "" : lines.join("\n"), inline };
}

// ---- Gắn link vào thân bài (plugin cho react-markdown) ----

type MdNode = { type: string; value?: string; url?: string; title?: string | null; children?: MdNode[] };

const SKIP = new Set(["heading", "link", "linkReference", "code", "definition", "image"]);

/** Tìm thuật ngữ xuất hiện sớm nhất trong một đoạn chữ, trong số các thuật ngữ chưa gắn link. */
function earliest(text: string, links: InlineLink[], done: Set<string>) {
  let best: { link: InlineLink; index: number; length: number } | null = null;
  for (const link of links) {
    if (done.has(link.id)) continue;
    for (const alias of link.match) {
      const hit = termRegex(alias, link.cs).exec(text);
      if (hit && (!best || hit.index < best.index)) best = { link, index: hit.index, length: hit[0].length };
    }
  }
  return best;
}

/**
 * Plugin remark: lần đầu mỗi thuật ngữ xuất hiện (sau mục "Khái niệm trong bài"), biến chữ đó thành link có chú thích khi rê chuột.
 * Không đụng vào tiêu đề, khối code, link có sẵn.
 */
export function remarkGlossaryLinks(options: { links: InlineLink[]; waitForMarker: boolean }) {
  return (tree: MdNode) => {
    const done = new Set<string>();
    let started = !options.waitForMarker;

    const visit = (parent: MdNode) => {
      const children = parent.children ?? [];
      const next: MdNode[] = [];
      for (const node of children) {
        if (node.type === "html") {
          if (node.value?.includes(CONCEPT_MARKER)) started = true;
          next.push(node);
          continue;
        }
        if (!started || SKIP.has(node.type)) {
          next.push(node);
          continue;
        }
        if (node.type === "inlineCode") {
          const link = options.links.find((l) => !done.has(l.id) && l.match.some((a) => (l.cs ? a === node.value : a.toLowerCase() === node.value?.toLowerCase())));
          if (link) {
            done.add(link.id);
            next.push({ type: "link", url: link.href, title: link.title, children: [node] });
          } else next.push(node);
          continue;
        }
        if (node.type === "text" && node.value) {
          let rest = node.value;
          let hit = earliest(rest, options.links, done);
          while (hit) {
            done.add(hit.link.id);
            if (hit.index > 0) next.push({ type: "text", value: rest.slice(0, hit.index) });
            next.push({ type: "link", url: hit.link.href, title: hit.link.title, children: [{ type: "text", value: rest.slice(hit.index, hit.index + hit.length) }] });
            rest = rest.slice(hit.index + hit.length);
            hit = earliest(rest, options.links, done);
          }
          if (rest) next.push({ type: "text", value: rest });
          continue;
        }
        if (node.children) visit(node);
        next.push(node);
      }
      parent.children = next;
    };

    visit(tree);
  };
}
