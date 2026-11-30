import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { SUMMARY_DIR, extractHeadings, getModules } from "@/lib/content";
import { quickTrySection } from "@/lib/quick-try-parse";

/** Giải thích từng chữ trong khối "Thử nhanh" của từng chặng: content/on-tap/<slug-chặng>.md */
export const QUICK_TRY_DIR = path.join(process.cwd(), "content", "on-tap");

/** Các chặng có trang ôn khối Thử nhanh (có trang tóm tắt và có file giải thích), theo thứ tự lộ trình. */
export function getQuickTryModules() {
  return getModules().filter((mod) => mod.summary && existsSync(path.join(QUICK_TRY_DIR, `${mod.slug}.md`)));
}

/**
 * Trang ôn một chặng: phần "## Thử nhanh" chép nguyên từ trang tóm tắt (đọc mỗi lần dựng trang nên luôn
 * giống hệt), rồi tới phần giải thích từng lệnh, từng chữ.
 */
export function getQuickTry(slug: string) {
  const modules = getQuickTryModules();
  const index = modules.findIndex((mod) => mod.slug === slug);
  if (index < 0) return null;
  const section = quickTrySection(readFileSync(path.join(SUMMARY_DIR, `${slug}.md`), "utf8"));
  if (!section) return null;
  const explain = readFileSync(path.join(QUICK_TRY_DIR, `${slug}.md`), "utf8").trim();
  const body = `## Khối lệnh thử nhanh\n\n${section}\n\n${explain}\n`;
  return {
    mod: modules[index],
    modules,
    body,
    headings: extractHeadings(body),
    prev: modules[index - 1] ?? null,
    next: modules[index + 1] ?? null,
  };
}
