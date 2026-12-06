// Kiểm tra nội dung bài học trước khi build:
// - frontmatter đọc được, có summary/minutes/commands/quiz đúng kiểu;
// - mỗi câu hỏi có ít nhất 2 lựa chọn, đáp án nằm trong khoảng;
// - link nội bộ /bai/<slug> trỏ tới bài có trong lộ trình;
// - mọi file trong content/lessons có trong lộ trình;
// - ba tài liệu ôn tập có link, bảng, khối code và details hợp lệ;
// - bộ thuật ngữ và từ điển lệnh không trùng, bài ghi trong `taught` có thật;
// - mọi lệnh, lệnh con, tuỳ chọn trong các khối ```bash đều được giải thích (trong bài hoặc trong từ điển).
// - Ôn tập "Thử nhanh từng chặng" (content/on-tap/<chặng>.md): mỗi dòng của khối Thử nhanh có mục giải thích,
//   mỗi chữ trong dòng có trong bảng, link "Bài N" / "MRn" trỏ đúng bài.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const root = path.resolve(import.meta.dirname, "..");
const curriculum = readFileSync(path.join(root, "src/content/curriculum.ts"), "utf8");
const slugs = new Set([...curriculum.matchAll(/\{ slug: "([a-z0-9-]+)", title:/g)].map((m) => m[1]));
const dir = path.join(root, "content/lessons");
const errors = [];
/** Các trang có khối lệnh cần giải thích: { where, slug, after, content }. */
const pages = [];

function validateMarkdown(content, where) {
  for (const m of content.matchAll(/\]\(\/bai\/([a-z0-9-]+)/g)) {
    if (!slugs.has(m[1])) errors.push(`${where}: link tới bài không tồn tại /bai/${m[1]}`);
  }
  const fences = (content.match(/^\s*```/gm) ?? []).length;
  if (fences % 2 !== 0) errors.push(`${where}: số dấu \`\`\` lẻ (khối code chưa đóng)`);
  // Bảng GFM: mọi dòng của một bảng phải có cùng số cột (dấu | trong ô phải viết \\| hoặc &#124;).
  let inFence = false;
  let cols = null;
  for (const [i, raw] of content.split("\n").entries()) {
    const line = raw.trim();
    if (line.startsWith("```")) inFence = !inFence;
    if (inFence || !line.startsWith("|")) {
      cols = null;
      continue;
    }
    const n = line.replace(/\\\|/g, "").split("|").length;
    if (cols === null) cols = n;
    else if (n !== cols) errors.push(`${where}: dòng ${i + 1} của bảng có số cột khác dòng tiêu đề`);
  }
  const open = (content.match(/<details>/g) ?? []).length;
  const close = (content.match(/<\/details>/g) ?? []).length;
  if (open !== close) errors.push(`${where}: <details> mở ${open}, đóng ${close}`);
}

for (const file of readdirSync(dir).filter((f) => f.endsWith(".md"))) {
  const slug = file.replace(/\.md$/, "");
  const where = `content/lessons/${file}`;
  if (!slugs.has(slug)) errors.push(`${where}: không có trong curriculum.ts`);
  let parsed;
  try {
    parsed = matter(readFileSync(path.join(dir, file), "utf8"));
  } catch (err) {
    errors.push(`${where}: frontmatter lỗi: ${err.message}`);
    continue;
  }
  const { data, content } = parsed;
  if (typeof data.summary !== "string") errors.push(`${where}: thiếu summary`);
  if (typeof data.minutes !== "number") errors.push(`${where}: thiếu minutes`);
  if (!Array.isArray(data.commands)) errors.push(`${where}: thiếu commands`);
  if (!Array.isArray(data.quiz) || data.quiz.length === 0) errors.push(`${where}: thiếu quiz`);
  for (const [i, q] of (data.quiz ?? []).entries()) {
    const n = i + 1;
    if (typeof q.q !== "string") errors.push(`${where}: câu ${n} thiếu q`);
    if (!Array.isArray(q.options) || q.options.length < 2) errors.push(`${where}: câu ${n} thiếu options`);
    else if (!q.options.every((o) => typeof o === "string")) errors.push(`${where}: câu ${n} có option không phải chuỗi`);
    if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= (q.options?.length ?? 0)) errors.push(`${where}: câu ${n} answer sai`);
    if (typeof q.explain !== "string") errors.push(`${where}: câu ${n} thiếu explain`);
  }
  validateMarkdown(content, where);
  pages.push({ where, slug, content });
}

// Tóm tắt chặng: content/review/<slug-chặng>.md, tên file phải là slug của một chặng.
const moduleSlugs = new Set([...curriculum.matchAll(/^ {4}slug: "([a-z0-9-]+)",$/gm)].map((m) => m[1]));
const reviewDir = path.join(root, "content/review");
const reviewFiles = existsSync(reviewDir) ? readdirSync(reviewDir).filter((f) => f.endsWith(".md")) : [];
for (const file of reviewFiles) {
  const where = `content/review/${file}`;
  if (!moduleSlugs.has(file.replace(/\.md$/, ""))) errors.push(`${where}: tên file không phải slug của chặng nào`);
  const content = readFileSync(path.join(reviewDir, file), "utf8");
  validateMarkdown(content, where);
  pages.push({ where, slug: null, module: file.replace(/\.md$/, ""), content });
}

// Trang Ôn tập: trả lời các câu hỏi trong note.
const onTap = path.join(root, "content/on-tap.md");
if (existsSync(onTap)) {
  const content = readFileSync(onTap, "utf8");
  validateMarkdown(content, "content/on-tap.md");
  pages.push({ where: "content/on-tap.md", slug: null, content });
}

// Ôn tập, tab Network: content/on-tap-network.md trả lời các câu hỏi về mạng.
const onTapNetwork = path.join(root, "content/on-tap-network.md");
if (existsSync(onTapNetwork)) {
  const content = readFileSync(onTapNetwork, "utf8");
  validateMarkdown(content, "content/on-tap-network.md");
  pages.push({ where: "content/on-tap-network.md", slug: null, content });
}

// Ôn tập từng chặng: content/on-tap/<slug-chặng>.md giải thích từng chữ trong khối Thử nhanh của trang tóm tắt.
const quickTryDir = path.join(root, "content/on-tap");
const quickTryFiles = existsSync(quickTryDir) ? readdirSync(quickTryDir).filter((f) => f.endsWith(".md")) : [];
for (const file of quickTryFiles) {
  const where = `content/on-tap/${file}`;
  if (!reviewFiles.includes(file)) errors.push(`${where}: không có trang tóm tắt content/review/${file} tương ứng`);
  validateMarkdown(readFileSync(path.join(quickTryDir, file), "utf8"), where);
}

// Bộ thuật ngữ và từ điển lệnh là file TypeScript: Node 22.18 trở lên chạy thẳng được (tự bỏ phần kiểu).
try {
  const { CURRICULUM } = await import("../src/content/curriculum.ts");
  const { GLOSSARY } = await import("../src/content/glossary.ts");
  const { COMMANDS, COMMAND_OPTIONS, NOT_COMMANDS, OPERATORS } = await import("../src/content/commands.ts");
  const { addCommandNotes } = await import("../src/lib/command-notes.ts");

  let extra = 0;
  let net = 0;
  const order = CURRICULUM.flatMap((mod) =>
    mod.lessons.map((lesson) => {
      if (mod.part === 2) extra += 1;
      if (mod.part === 3) net += 1;
      const label = mod.part === 1 ? `Bài ${lesson.videos[0]}` : mod.part === 2 ? `Mở rộng ${extra}` : `Networking ${net}`;
      return { slug: lesson.slug, label };
    }),
  );
  const lastOfModule = new Map(CURRICULUM.map((mod) => [mod.slug, mod.lessons.at(-1)?.slug]));
  const taughtOk = (where, what, slug) => {
    if (slug && !slugs.has(slug)) errors.push(`${where}: "${what}" ghi taught "${slug}" không có trong lộ trình`);
  };

  const ids = new Set();
  for (const term of GLOSSARY) {
    if (ids.has(term.id)) errors.push(`src/content/glossary.ts: trùng id "${term.id}"`);
    ids.add(term.id);
    for (const slug of term.taught ?? []) taughtOk("src/content/glossary.ts", term.id, slug);
  }

  const names = new Set();
  for (const command of COMMANDS) {
    if (names.has(command.name)) errors.push(`src/content/commands.ts: trùng lệnh "${command.name}"`);
    names.add(command.name);
    taughtOk("src/content/commands.ts", command.name, command.taught);
  }
  const options = new Set();
  for (const option of COMMAND_OPTIONS) {
    const id = `${option.cmd} ${option.opt}`;
    if (options.has(id)) errors.push(`src/content/commands.ts: trùng tuỳ chọn "${id}"`);
    options.add(id);
    taughtOk("src/content/commands.ts", id, option.taught);
  }


  // Link "[Bài 14](/bai/...)", "[MR15](/bai/...)" hay "[NW3](/bai/...)" phải trỏ đúng bài mang số đó.
  const shortLabel = new Map(order.map((lesson) => [lesson.slug, lesson.label.replace(/^Mở rộng /, "MR").replace(/^Networking /, "NW")]));
  const checkLabels = (content, where) => {
    for (const m of content.matchAll(/\[(Bài \d+|MR\d+|NW\d+)\]\(\/bai\/([a-z0-9-]+)\)/g)) {
      const want = shortLabel.get(m[2]);
      if (want && want !== m[1]) errors.push(`${where}: link "${m[1]}" trỏ tới /bai/${m[2]}, nhưng bài đó là ${want}`);
    }
  };
  checkLabels(readFileSync(path.join(root, "content/on-tap.md"), "utf8"), "content/on-tap.md");
  if (existsSync(onTapNetwork)) checkLabels(readFileSync(onTapNetwork, "utf8"), "content/on-tap-network.md");

  const { quickTrySection, quickTryLines, checkExplanation } = await import("../src/lib/quick-try-parse.ts");
  for (const file of quickTryFiles) {
    const where = `content/on-tap/${file}`;
    const content = readFileSync(path.join(quickTryDir, file), "utf8");
    checkLabels(content, where);
    const summary = path.join(reviewDir, file);
    const section = existsSync(summary) ? quickTrySection(readFileSync(summary, "utf8")) : null;
    if (!section) {
      errors.push(`${where}: trang tóm tắt content/review/${file} không có mục "## Thử nhanh"`);
      continue;
    }
    for (const problem of checkExplanation(quickTryLines(section), content)) {
      errors.push(`${where}: ${problem} (khối Thử nhanh ở content/review/${file})`);
    }
  }

  const dictionary = { commands: COMMANDS, options: COMMAND_OPTIONS, operators: OPERATORS, ignore: NOT_COMMANDS };
  for (const page of pages) {
    const after = page.module ? lastOfModule.get(page.module) : undefined;
    const { missing } = addCommandNotes(page.content, page.slug, dictionary, order, after);
    for (const id of new Set(missing)) {
      errors.push(`${page.where}: chưa giải thích "${id}". Giải thích ngay trong bài, hoặc thêm vào src/content/commands.ts`);
    }
  }
} catch (err) {
  console.warn(`Bỏ qua kiểm tra thuật ngữ và từ điển lệnh (cần Node 22.18 trở lên): ${err.message}`);
}

if (errors.length) {
  console.error(errors.join("\n"));
  process.exit(1);
}
console.log(`Nội dung hợp lệ (${slugs.size} bài trong lộ trình, ${reviewFiles.length} trang tóm tắt chặng).`);
