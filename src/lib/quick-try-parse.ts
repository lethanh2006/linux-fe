/**
 * Khối "Thử nhanh" cuối mỗi trang tóm tắt chặng, và phần giải thích từng chữ của nó trong Ôn tập
 * (content/on-tap/<slug-chặng>.md).
 *
 * Trang Ôn tập chép nguyên phần "## Thử nhanh" từ trang tóm tắt (đọc lúc dựng trang, nên luôn giống hệt),
 * rồi nối phần giải thích vào sau. Phần giải thích có một mục (## hoặc ###) cho mỗi dòng lệnh, tiêu đề
 * chứa nguyên dòng đó trong `code`, và một bảng "| Phần | Ý nghĩa | Học ở |" tách từng chữ của dòng.
 *
 * File này không import gì, để scripts/check-content.mjs và test chạy thẳng được bằng node.
 */

/** Phần "## Thử nhanh" của trang tóm tắt: từ sau tiêu đề tới tiêu đề ## kế tiếp (hoặc hết file). */
export function quickTrySection(summary: string): string | null {
  const lines = summary.split("\n");
  const start = lines.findIndex((line) => /^## Thử nhanh\s*$/.test(line));
  if (start < 0) return null;
  let end = lines.length;
  let inFence = false;
  for (let i = start + 1; i < lines.length; i++) {
    if (lines[i].startsWith("```")) inFence = !inFence;
    if (!inFence && lines[i].startsWith("## ")) {
      end = i;
      break;
    }
  }
  return lines.slice(start + 1, end).join("\n").trim();
}

/** Các dòng của khối ```bash đầu tiên trong phần Thử nhanh, đã bỏ khoảng trắng hai đầu và dòng trống. */
export function quickTryLines(section: string): string[] {
  const match = /```bash\n([\s\S]*?)\n```/.exec(section);
  return match ? match[1].split("\n").map((line) => line.trim()).filter(Boolean) : [];
}

/** Tách dòng lệnh thành các chữ theo dấu cách; chữ trong nháy đơn, nháy kép được giữ nguyên là một chữ. */
export function shellWords(line: string): string[] {
  const words: string[] = [];
  let word = "";
  let quote: string | null = null;
  for (const c of line) {
    if (quote) {
      word += c;
      if (c === quote) quote = null;
    } else if (c === "'" || c === '"') {
      quote = c;
      word += c;
    } else if (/\s/.test(c)) {
      if (word) words.push(word);
      word = "";
    } else {
      word += c;
    }
  }
  if (word) words.push(word);
  return words;
}

export type ExplainSection = {
  /** Các đoạn `code` trong tiêu đề mục. */
  heading: string[];
  /** Các đoạn `code` ở cột đầu của các bảng "| Phần |" trong mục (đã đổi `\|` thành `|`). */
  labels: string[];
};

/**
 * Chia phần giải thích thành các mục theo tiêu đề ## và ###. Chỉ bảng có cột đầu là "Phần" mới tính là
 * bảng tách chữ; các bảng khác (so sánh, tóm tắt) không được tính.
 */
export function explainSections(md: string): ExplainSection[] {
  const sections: ExplainSection[] = [];
  let current: ExplainSection | null = null;
  let inFence = false;
  /** null: không ở trong bảng; true/false: đang ở trong bảng "Phần" hay bảng khác. */
  let partTable: boolean | null = null;
  for (const line of md.split("\n")) {
    if (line.startsWith("```")) inFence = !inFence;
    if (inFence) continue;
    if (/^#{2,3} /.test(line)) {
      current = { heading: [...line.matchAll(/`([^`]+)`/g)].map((m) => m[1]), labels: [] };
      sections.push(current);
      partTable = null;
      continue;
    }
    if (!line.startsWith("|")) {
      partTable = null;
      continue;
    }
    if (partTable === null) {
      partTable = /^\|\s*Phần\s*\|/.test(line);
      continue;
    }
    if (!current || !partTable) continue;
    const first = line.replace(/\\\|/g, "\u0000").split("|")[1] ?? "";
    for (const m of first.matchAll(/`([^`]+)`/g)) current.labels.push(m[1].replace(/\u0000/g, "|"));
  }
  return sections;
}

/**
 * Chữ `word` đã được giải thích chưa: nằm trọn trong một nhãn ở cột "Phần", là tuỳ chọn gộp (`-ld`) mà
 * từng chữ (`-l`, `-d`) đều có nhãn, hoặc ghép lại được từ các mảnh nằm trong nhãn (`~/thu_key.pub`
 * từ `~` và `thu_key.pub`).
 */
export function covered(word: string, labels: string[]): boolean {
  if (labels.some((label) => label.includes(word))) return true;
  if (/^-[A-Za-z]{2,}$/.test(word)) return [...word.slice(1)].every((c) => covered(`-${c}`, labels));
  const tokens = new Set(labels.flatMap((label) => label.split(/\s+/)));
  const ok = (piece: string) =>
    tokens.has(piece) || ((piece.length > 1 || !/[\p{L}\p{N}]/u.test(piece)) && labels.some((label) => label.includes(piece)));
  const reach = new Array<boolean>(word.length + 1).fill(false);
  reach[0] = true;
  for (let i = 0; i < word.length; i++) {
    if (!reach[i]) continue;
    for (let j = i + 1; j <= word.length; j++) if (!reach[j] && ok(word.slice(i, j))) reach[j] = true;
  }
  return reach[word.length];
}

/**
 * Đối chiếu khối lệnh với phần giải thích. Trả về các lỗi: dòng chưa có mục riêng (tiêu đề chứa nguyên
 * dòng trong `code`, hoặc một hàng trong bảng có nhãn là nguyên dòng, như `done`, `fi`), và chữ trong
 * dòng chưa có trong bảng của mục đó.
 */
export function checkExplanation(lines: string[], md: string): string[] {
  const sections = explainSections(md);
  const problems: string[] = [];
  for (const line of lines) {
    const section = sections.find((item) => item.heading.includes(line));
    if (!section) {
      if (!sections.some((item) => item.labels.includes(line))) problems.push(`chưa có mục giải thích dòng \`${line}\``);
      continue;
    }
    for (const word of shellWords(line)) {
      if (!covered(word, section.labels)) problems.push(`dòng \`${line}\`: chưa giải thích chữ \`${word}\``);
    }
  }
  return problems;
}
