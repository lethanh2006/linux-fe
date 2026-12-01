import GithubSlugger from "github-slugger";

/**
 * Tìm trong nội dung web cho trợ lý hỏi đáp.
 *
 * Mỗi trang (bài học, tóm tắt chặng, Ôn tập…) được chia thành từng mục theo tiêu đề ## và ###. Mỗi mục là
 * một đoạn, có link tới đúng mục đó. Câu hỏi được so với các đoạn theo từ khoá (thuật toán BM25):
 * - bỏ dấu tiếng Việt khi so, nên gõ "doi nhom so huu" vẫn ra "đổi nhóm sở hữu";
 * - mỗi cặp hai tiếng liền nhau ("so huu", "phan quyen") cũng là một từ khoá, để ưu tiên đoạn có đúng cụm;
 * - tên lệnh, tuỳ chọn, đường dẫn (`chmod`, `-R`, `g+w`, `/etc/passwd`) và ký hiệu shell (`>>`, `2>&1`, `|`)
 *   giữ nguyên làm một từ khoá;
 * - tiêu đề của mục được tính hai lần.
 *
 * File này không import gì ngoài github-slugger, để test chạy thẳng được bằng node.
 */

export type ChatDoc = {
  /** Nhãn ngắn để hiện link nguồn: "Bài 31 · chgrp". */
  label: string;
  /** Tiêu đề đầy đủ đưa cho mô hình đọc. */
  title: string;
  /** Link tới đúng mục, ví dụ /bai/lenh-phan-quyen#doi-nhom. */
  url: string;
  text: string;
};

/** Chữ thường, bỏ dấu tiếng Việt. */
export function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[đĐ]/g, "d")
    .toLowerCase();
}

/** Các tiếng quá phổ biến, không giúp phân biệt đoạn nào liên quan. */
const STOP = new Set(
  "la cua va cac cho de thi co khong mot nhung duoc trong the nao gi lam sao voi nay do khi ve tu ra vao bang hay hoac neu se da dang rat cung nhu ma minh toi ban oi a nhe vay giua".split(" "),
);

/** Cụm hỏi chung chung ("khác nhau giữa", "giải thích", "làm sao"): không nói gì về nội dung cần tìm. */
const FILLER = /\b(?:giai thich|khac nhau|khac gi|nghia la gi|nghia la|la gi|lam sao|lam the nao|nhu the nao|the nao|dung de lam gi|tung chu|giup minh|cho minh)\b/g;

/** Chữ thường, bỏ dấu, bỏ các cụm hỏi chung chung: chỉ để đọc câu hỏi, không áp cho nội dung bài. */
export function stripFiller(question: string): string {
  return fold(question).replace(FILLER, " ");
}

/** Một chữ: ký hiệu shell (`>`, `>>`, `2>&1`, `|`, `&&`), hoặc chữ, số, tên lệnh, tuỳ chọn, đường dẫn. */
const WORD = /\d?(?:>>|<<|>|<|\|\||\||&&|&)(?:&\d)?|(?:--?|\/)?[a-z0-9][a-z0-9_+\-./]*/g;

/**
 * Tách chữ thành từ khoá. Giữ nguyên tên lệnh, tuỳ chọn, đường dẫn và tách thêm các phần bên trong
 * đường dẫn (`/etc/passwd` thêm `etc`, `passwd`). Thêm cặp hai tiếng liền nhau.
 */
export function tokenize(text: string): string[] {
  const out: string[] = [];
  let prev: { word: string; end: number } | null = null;
  for (const match of fold(text).matchAll(WORD)) {
    const word = match[0].replace(/[.\-/+]+$/, "");
    const start = match.index ?? 0;
    if (!word || STOP.has(word)) {
      prev = null;
      continue;
    }
    out.push(word);
    if (/[./]/.test(word)) {
      for (const part of word.split(/[./]+/)) if (part.length > 1 && part !== word && !STOP.has(part)) out.push(part);
    }
    const plain = /^[a-z]+$/.test(word);
    // Cặp hai tiếng chỉ tính khi hai tiếng đứng liền nhau, ngăn bằng đúng một dấu cách.
    if (plain && prev && start === prev.end + 1) out.push(`${prev.word} ${word}`);
    prev = plain ? { word, end: start + match[0].length } : null;
  }
  return out;
}

export type ChatIndex = {
  docs: ChatDoc[];
  terms: Map<string, number>[];
  lengths: number[];
  average: number;
  frequency: Map<string, number>;
};

/** Trong dòng bảng Markdown, dấu | không có \\ phía trước chỉ là chỗ ngăn cột: bỏ đi trước khi tách chữ. */
function withoutTableBars(text: string) {
  return text
    .split("\n")
    .map((line) => (line.trimStart().startsWith("|") ? line.replace(/(?<!\\)\|/g, " ") : line))
    .join("\n");
}

export function buildIndex(docs: ChatDoc[]): ChatIndex {
  const terms = docs.map((doc) => {
    const counts = new Map<string, number>();
    const title = tokenize(doc.title);
    for (const term of [...title, ...title, ...tokenize(withoutTableBars(doc.text))]) counts.set(term, (counts.get(term) ?? 0) + 1);
    return counts;
  });
  const lengths = terms.map((counts) => [...counts.values()].reduce((a, b) => a + b, 0));
  const frequency = new Map<string, number>();
  for (const counts of terms) for (const term of counts.keys()) frequency.set(term, (frequency.get(term) ?? 0) + 1);
  const average = lengths.reduce((a, b) => a + b, 0) / Math.max(1, lengths.length);
  return { docs, terms, lengths, average, frequency };
}

/**
 * Các đoạn hợp với câu hỏi nhất, tốt nhất trước. Mỗi trang lấy tối đa `perPage` đoạn để kết quả không
 * bị một bài chiếm hết.
 */
export function search(index: ChatIndex, query: string, limit = 6, perPage = 3): ChatDoc[] {
  const k1 = 1.2;
  const b = 0.75;
  const total = index.docs.length;
  const wanted = [...new Set(tokenize(stripFiller(query)))];
  if (!wanted.length) return [];
  const scored: { doc: ChatDoc; score: number }[] = [];
  index.terms.forEach((counts, i) => {
    let score = 0;
    for (const term of wanted) {
      const f = counts.get(term);
      if (!f) continue;
      const df = index.frequency.get(term) ?? 0;
      const idf = Math.log(1 + (total - df + 0.5) / (df + 0.5));
      const weight = term.includes(" ") ? 1.5 : 1;
      score += weight * idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * index.lengths[i]) / index.average)));
    }
    if (score > 0) scored.push({ doc: index.docs[i], score });
  });
  scored.sort((x, y) => y.score - x.score);
  const used = new Map<string, number>();
  const result: ChatDoc[] = [];
  for (const { doc } of scored) {
    const page = doc.url.split("#")[0];
    const count = used.get(page) ?? 0;
    if (count >= perPage) continue;
    used.set(page, count + 1);
    result.push(doc);
    if (result.length >= limit) break;
  }
  return result;
}

/** Bỏ thẻ HTML, chú thích và dòng trống thừa. */
function clean(text: string) {
  return text
    .replace(/<!--[\s\S]*?-->/g, "")
    .replace(/<\/?(details|summary|span|div|br)[^>]*>/gi, "")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Cắt một mục dài thành các đoạn ngắn hơn `max` ký tự, chỉ cắt ở dòng trống nằm ngoài khối code. */
function pieces(text: string, max: number) {
  const out: string[] = [];
  let current: string[] = [];
  let size = 0;
  let inFence = false;
  for (const line of text.split("\n")) {
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    if (!inFence && line.trim() === "" && size > max) {
      out.push(current.join("\n").trim());
      current = [];
      size = 0;
      continue;
    }
    current.push(line);
    size += line.length + 1;
  }
  if (current.join("").trim()) out.push(current.join("\n").trim());
  return out;
}

export type PageInfo = {
  /** Đường dẫn trang, ví dụ /bai/lenh-phan-quyen. */
  url: string;
  /** Nhãn ngắn: "Bài 31", "Tóm tắt chặng 6". */
  label: string;
  /** Tiêu đề trang: "Bài 31. Lệnh đổi quyền, chủ, nhóm". */
  title: string;
  /** Tiêu đề đứng trước nội dung trên trang thật (ví dụ "Khái niệm trong bài"), để id của các mục khớp với web. */
  before?: string[];
};

/**
 * Chia một trang Markdown thành các đoạn theo tiêu đề ## và ###. Id của mục tính giống rehype-slug
 * (github-slugger, theo thứ tự mọi tiêu đề) để link nhảy đúng chỗ.
 */
export function splitSections(markdown: string, page: PageInfo, max = 2200): ChatDoc[] {
  const slugger = new GithubSlugger();
  for (const heading of page.before ?? []) slugger.slug(heading);
  const docs: ChatDoc[] = [];
  let heading: { text: string; id: string } | null = null;
  let lines: string[] = [];
  const flush = () => {
    const body = clean(lines.join("\n"));
    lines = [];
    if (!body) return;
    const name = heading?.text;
    const url = heading ? `${page.url}#${heading.id}` : page.url;
    pieces(body, max).forEach((text, i) => {
      const suffix = i > 0 ? " (tiếp)" : "";
      docs.push({
        label: name ? `${page.label} · ${name}${suffix}` : page.label,
        title: name ? `${page.title} › ${name}${suffix}` : page.title,
        url,
        text,
      });
    });
  };
  let inFence = false;
  for (const line of markdown.split("\n")) {
    if (line.trimStart().startsWith("```")) inFence = !inFence;
    const match = inFence ? null : /^(#{1,6})\s+(.+?)\s*#*\s*$/.exec(line);
    if (!match) {
      lines.push(line);
      continue;
    }
    const text = match[2].replace(/\[([^\]]+)\]\([^)]*\)/g, "$1").replace(/`/g, "").trim();
    const id = slugger.slug(text);
    if (match[1].length > 3) {
      lines.push(line);
      continue;
    }
    flush();
    heading = { text, id };
  }
  flush();
  return docs;
}
