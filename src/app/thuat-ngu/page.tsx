import type { Metadata } from "next";
import { Markdown } from "@/components/markdown";
import { GLOSSARY, GLOSSARY_GROUPS } from "@/content/glossary";
import { extractHeadings, lessonOrder } from "@/lib/content";
import { nbsp } from "@/lib/glossary";

export const metadata: Metadata = {
  title: "Thuật ngữ",
  description: "Giải thích bằng lời thường các thuật ngữ Linux dùng trong khoá học: kernel, shell, tiến trình, systemd, unit, phân vùng, DNS, cổng… kèm bài học kỹ từng khái niệm.",
};

function cell(text: string) {
  return text.replace(/\|/g, "\\|");
}

/** Dựng nội dung trang: mỗi nhóm một bảng, mỗi thuật ngữ có neo #id để các bài link tới. */
function glossaryMarkdown() {
  const order = lessonOrder();
  const label = new Map(order.map((lesson) => [lesson.slug, lesson.label]));
  const parts: string[] = [];
  for (const group of GLOSSARY_GROUPS) {
    parts.push(`## ${group}`, "", "| Thuật ngữ | Nghĩa | Học ở |", "|---|---|---|");
    for (const term of GLOSSARY.filter((t) => t.group === group)) {
      const where = (term.taught ?? [])
        .filter((slug) => label.has(slug))
        .map((slug) => `[${nbsp(label.get(slug) ?? slug)}](/bai/${slug})`)
        .join(", ");
      const fallback = group === GLOSSARY_GROUPS[9] ? "[Ôn tập](/on-tap)" : "";
      parts.push(`| <span id="${term.id}"></span>**${cell(term.term)}** | ${cell(term.def)} | ${where || fallback} |`);
    }
    parts.push("");
  }
  return parts.join("\n");
}

export default function GlossaryPage() {
  const body = glossaryMarkdown();
  const headings = extractHeadings(body);

  return (
    <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav aria-label="Các nhóm thuật ngữ" className="sticky top-20 text-sm">
          <p className="font-semibold">Các nhóm</p>
          <ul className="mt-2 flex flex-col gap-1 border-l border-border">
            {headings.map((heading) => (
              <li key={heading.id}>
                <a href={`#${heading.id}`} className="-ml-px block border-l border-transparent py-0.5 pl-3 text-muted hover:border-primary hover:text-foreground">
                  {heading.text}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </aside>

      <main className="min-w-0">
        <header className="border-b border-border pb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Thuật ngữ</h1>
          <p className="mt-3 text-muted">
            {GLOSSARY.length} khái niệm dùng trong khoá học, giải thích bằng lời thường, kèm bài học kỹ từng khái niệm. Trong bài học, lần đầu gặp một thuật ngữ thì chữ đó là link về đây hoặc về bài đã học; rê chuột lên để xem nghĩa ngắn.
          </p>
        </header>
        <Markdown source={body} />
      </main>
    </div>
  );
}
