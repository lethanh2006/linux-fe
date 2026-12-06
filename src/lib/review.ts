import "server-only";
import { readFileSync } from "node:fs";
import path from "node:path";
import { SUMMARY_DIR, explainCommands, extractHeadings, getModules } from "@/lib/content";

/** Khoảng bài của chặng: "Bài 5–9" ở phần 1, "Mở rộng 1–7" ở phần 2, "Networking 1–4" ở phần 3. */
export function lessonRange(mod: { part: 1 | 2 | 3; lessons: { code: string }[] }) {
  const codes = mod.lessons.map((lesson) => lesson.code.replace(/^(MR|NW)/, ""));
  const first = codes[0];
  const last = codes.at(-1);
  if (!first || !last) return "";
  const prefix = mod.part === 1 ? "Bài" : mod.part === 2 ? "Mở rộng" : "Networking";
  return first === last ? `${prefix} ${first}` : `${prefix} ${first}–${last}`;
}

/** Các chặng có trang tóm tắt, theo thứ tự lộ trình. */
export function getSummaryModules() {
  return getModules().filter((mod) => mod.summary);
}

export function getSummary(slug: string) {
  const modules = getModules();
  const mod = modules.find((item) => item.slug === slug && item.summary);
  if (!mod) return null;
  const body = explainCommands(readFileSync(path.join(SUMMARY_DIR, `${slug}.md`), "utf8"), mod.lessons.at(-1)?.slug);
  return {
    mod,
    body,
    headings: extractHeadings(body),
    /** Bài cuối của chặng này và bài đầu của chặng sau, để đi tiếp. */
    prev: mod.lessons.filter((lesson) => lesson.ready).at(-1) ?? null,
    next: modules[mod.index + 1]?.lessons.find((lesson) => lesson.ready) ?? null,
  };
}
