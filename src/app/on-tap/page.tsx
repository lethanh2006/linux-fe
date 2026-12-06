import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import { Markdown } from "@/components/markdown";
import { OnTapTabs } from "@/components/on-tap-tabs";
import { explainCommands, extractHeadings, lessonOrder } from "@/lib/content";
import { buildConcepts } from "@/lib/glossary";
import { getQuickTryModules } from "@/lib/quick-try";

export const metadata: Metadata = {
  title: "Ôn tập",
  description: "Trả lời các câu hỏi ôn tập: lệnh của bài lab Nginx, Nginx chạy trên Linux thế nào, Docker, Kubernetes, systemd, đường dẫn và phân quyền, khởi động máy, shell, script, cây thư mục, hosts và DNS, thiết bị trong /dev, swap và filesystem.",
};

export default function OnTapPage() {
  const source = readFileSync(path.join(process.cwd(), "content", "on-tap.md"), "utf8");
  const body = explainCommands(source);
  const headings = extractHeadings(body);
  const { inline } = buildConcepts(null, source, lessonOrder());
  const firstQuickTry = getQuickTryModules()[0];

  return (
    <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav aria-label="Các câu hỏi" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto text-sm">
          <p className="font-semibold">Các câu hỏi</p>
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
        <OnTapTabs active="questions" quickTryHref={firstQuickTry ? `/on-tap/${firstQuickTry.slug}` : null} />
        <header className="border-b border-border pb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Ôn tập</h1>
          <p className="mt-3 text-muted">
            Trả lời các câu hỏi trong note: lệnh của bài lab Nginx, Nginx chạy trên Linux thế nào và khác Docker ra sao, Docker Compose, node và Pod trong Kubernetes, systemd, đổi đường dẫn và phân quyền (câu 1–15); máy khởi động thế nào, kernel và shell, chạy script, các thư mục /etc (hosts và DNS), /dev (thiết bị thật hay ảo), /tmp, /usr/local, swap (chạy thử khi hết RAM, nên đặt cỡ bao nhiêu), loại file và filesystem (câu 16–29).
          </p>
        </header>
        <Markdown source={body} links={inline} />
      </main>
    </div>
  );
}
