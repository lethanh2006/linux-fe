import "server-only";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { COMMAND_OPTIONS, COMMANDS } from "@/content/commands";
import { GLOSSARY } from "@/content/glossary";
import { getEntries, getModules, lessonOrder, SUMMARY_DIR } from "@/lib/content";
import { buildIndex, splitSections, type ChatDoc, type ChatIndex } from "@/lib/chat-search";

/**
 * Kho nội dung cho trợ lý hỏi đáp: mọi bài học, tóm tắt chặng, Ôn tập (câu hỏi trong note và Thử nhanh
 * từng chặng), bộ thuật ngữ và từ điển lệnh, chia thành từng đoạn theo mục. Đọc thẳng từ content/ nên
 * bài mới tự có mặt sau mỗi lần deploy. Dựng một lần cho mỗi tiến trình server.
 */

const CONTENT = path.join(process.cwd(), "content");

type QuizItem = { q: string; options: string[]; answer: number; explain: string };

function lessonDocs(): ChatDoc[] {
  const docs: ChatDoc[] = [];
  for (const entry of getEntries()) {
    const file = path.join(CONTENT, "lessons", `${entry.slug}.md`);
    if (!entry.ready || !existsSync(file)) continue;
    const { data, content } = matter(readFileSync(file, "utf8"));
    const url = `/bai/${entry.slug}`;
    const title = `${entry.label}. ${entry.title}`;
    const intro = [data.summary, Array.isArray(data.commands) ? `Lệnh chính của bài: ${data.commands.join(", ")}` : ""];
    docs.push({ label: entry.label, title, url, text: intro.filter(Boolean).join("\n") });
    docs.push(...splitSections(content, { url, label: entry.label, title, before: ["Khái niệm trong bài"] }));
    const quiz = (data.quiz ?? []) as QuizItem[];
    if (quiz.length) {
      const text = quiz
        .map((item) => `Hỏi: ${item.q}\nĐáp án: ${item.options[item.answer]}\nVì sao: ${item.explain}`)
        .join("\n\n");
      docs.push({ label: `${entry.label} · Câu hỏi kiểm tra`, title: `${title} › Câu hỏi kiểm tra`, url: `${url}#quiz-title`, text });
    }
  }
  return docs;
}

function reviewDocs(): ChatDoc[] {
  const docs: ChatDoc[] = [];
  for (const mod of getModules()) {
    const n = mod.index + 1;
    const summary = path.join(SUMMARY_DIR, `${mod.slug}.md`);
    if (existsSync(summary)) {
      const page = { url: `/tom-tat/${mod.slug}`, label: `Tóm tắt chặng ${n}`, title: `Tóm tắt chặng ${n}. ${mod.title}` };
      docs.push(...splitSections(readFileSync(summary, "utf8"), page));
    }
    const quickTry = path.join(CONTENT, "on-tap", `${mod.slug}.md`);
    if (existsSync(quickTry)) {
      const page = { url: `/on-tap/${mod.slug}`, label: `Thử nhanh chặng ${n}`, title: `Ôn tập, Thử nhanh chặng ${n}. ${mod.title}`, before: ["Khối lệnh thử nhanh"] };
      docs.push(...splitSections(readFileSync(quickTry, "utf8"), page));
    }
  }
  const onTap = path.join(CONTENT, "on-tap.md");
  if (existsSync(onTap)) {
    docs.push(...splitSections(readFileSync(onTap, "utf8"), { url: "/on-tap", label: "Ôn tập", title: "Ôn tập, câu hỏi trong note" }));
  }
  const network = path.join(CONTENT, "on-tap-network.md");
  if (existsSync(network)) {
    docs.push(...splitSections(readFileSync(network, "utf8"), { url: "/on-tap/network", label: "Ôn tập Network", title: "Ôn tập, câu hỏi về mạng" }));
  }
  return docs;
}

function dictionaryDocs(): ChatDoc[] {
  const labels = new Map(lessonOrder().map((lesson) => [lesson.slug, lesson.label]));
  const where = (slug?: string) => (slug && labels.has(slug) ? ` (học ở ${labels.get(slug)}: /bai/${slug})` : "");
  const docs: ChatDoc[] = GLOSSARY.map((term) => ({
    label: `Thuật ngữ · ${term.term}`,
    title: `Thuật ngữ: ${term.term}`,
    url: `/thuat-ngu#${term.id}`,
    text: `${term.term}: ${term.def}${(term.taught ?? []).map((slug) => where(slug)).join("")}`,
  }));
  // Lệnh có trong từ điển, và cả những lệnh chỉ có tuỳ chọn được giải thích (timedatectl, findmnt…).
  const names = [...new Set([...COMMANDS.map((command) => command.name), ...COMMAND_OPTIONS.map((option) => option.cmd)])];
  for (const name of names) {
    const command = COMMANDS.find((item) => item.name === name);
    const options = COMMAND_OPTIONS.filter((option) => option.cmd === name)
      .map((option) => `- \`${name} ${option.opt}\`: ${option.def}${where(option.taught)}`)
      .join("\n");
    const taught = command?.taught ?? COMMAND_OPTIONS.find((option) => option.cmd === name && option.taught)?.taught;
    docs.push({
      label: `Từ điển lệnh · ${name}`,
      title: `Lệnh ${name}`,
      url: taught ? `/bai/${taught}` : "/tra-cuu",
      text: [command ? `\`${name}\`: ${command.def}${where(command.taught)}` : `\`${name}\``, options].filter(Boolean).join("\n"),
    });
  }
  return docs;
}

let cached: ChatIndex | null = null;

export function getChatIndex(): ChatIndex {
  cached ??= buildIndex([...lessonDocs(), ...reviewDocs(), ...dictionaryDocs()]);
  return cached;
}
