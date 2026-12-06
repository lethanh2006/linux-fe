import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { PARTS } from "@/content/curriculum";
import { getSummaryModules, lessonRange } from "@/lib/review";

export const metadata: Metadata = {
  title: "Tóm tắt từng chặng",
  description: "Tóm tắt ý chính và lệnh cần nhớ của từng chặng, cả khoá chính (video TITV bài 5–34) lẫn phần mở rộng, kèm lệnh để tự chạy thử.",
};

export default function SummariesPage() {
  const modules = getSummaryModules();
  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Tóm tắt từng chặng</h1>
      <p className="mt-2 text-muted">
        Học xong một chặng thì mở tóm tắt của chặng đó: đọc lại ý chính, bảng lệnh của từng bài, rồi chép khối lệnh cuối trang vào terminal để chạy thử.
      </p>
      {([1, 2, 3] as const).map((part) => {
        const list = modules.filter((mod) => mod.part === part);
        if (list.length === 0) return null;
        return (
          <section key={part} aria-labelledby={`tom-tat-phan-${part}`} className="mt-10">
            <h2 id={`tom-tat-phan-${part}`} className="text-lg font-semibold">{PARTS[part].title}</h2>
            <ol className="mt-3 flex flex-col gap-3">
              {list.map((mod) => (
                <li key={mod.slug}>
                  <Link href={`/tom-tat/${mod.slug}`} className="panel group flex items-center gap-4 p-5 transition-colors hover:border-border-strong">
                    <span className="w-20 shrink-0 font-mono text-sm whitespace-nowrap text-muted">Chặng {mod.index + 1}</span>
                    <span className="min-w-0 flex-1">
                      <span className="block font-semibold group-hover:text-primary">{mod.title}</span>
                      <span className="mt-0.5 block text-sm text-muted">
                        {lessonRange(mod)}: {mod.lessons.map((lesson) => shortTitle(lesson.title)).join(", ")}
                      </span>
                    </span>
                    <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
                  </Link>
                </li>
              ))}
            </ol>
          </section>
        );
      })}
    </main>
  );
}

/** Tên ngắn của bài: phần trước dấu hai chấm, trừ khi phần đó quá ngắn để hiểu (như "Dự án", "Biết qua"). */
function shortTitle(title: string) {
  const head = title.split(":")[0];
  return head.trim().split(/\s+/).length <= 2 ? title : head;
}
