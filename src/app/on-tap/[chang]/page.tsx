import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Markdown } from "@/components/markdown";
import { OnTapTabs } from "@/components/on-tap-tabs";
import { lessonOrder } from "@/lib/content";
import { buildConcepts } from "@/lib/glossary";
import { getQuickTry, getQuickTryModules } from "@/lib/quick-try";
import { lessonRange } from "@/lib/review";

export function generateStaticParams() {
  return getQuickTryModules().map((mod) => ({ chang: mod.slug }));
}

export async function generateMetadata({ params }: PageProps<"/on-tap/[chang]">): Promise<Metadata> {
  const { chang } = await params;
  const page = getQuickTry(chang);
  if (!page) return {};
  return {
    title: `Thử nhanh chặng ${page.mod.index + 1}. ${page.mod.title}`,
    description: `Khối lệnh thử nhanh của chặng ${page.mod.title}: mỗi lệnh tách ra từng chữ, kèm link tới bài đã dạy chữ đó.`,
  };
}

export default async function QuickTryPage({ params }: PageProps<"/on-tap/[chang]">) {
  const { chang } = await params;
  const page = getQuickTry(chang);
  if (!page) notFound();
  const { mod, modules, body, headings, prev, next } = page;
  const { inline } = buildConcepts(null, body, lessonOrder());

  return (
    <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[15rem_minmax(0,1fr)] xl:grid-cols-[15rem_minmax(0,1fr)_14rem]">
      <aside className="hidden lg:block">
        <nav aria-label="Thử nhanh từng chặng" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto">
          <Link href="/on-tap" className="text-xs font-semibold tracking-wide text-primary uppercase hover:underline">
            Ôn tập
          </Link>
          <p className="mt-3 px-2 text-sm font-semibold">Thử nhanh từng chặng</p>
          <ul className="mt-1 flex flex-col gap-0.5 text-sm">
            {modules.map((item) => {
              const current = item.slug === mod.slug;
              return (
                <li key={item.slug}>
                  <Link
                    href={`/on-tap/${item.slug}`}
                    aria-current={current ? "page" : undefined}
                    className={`flex gap-2 rounded-md px-2 py-1.5 transition-colors ${
                      current ? "bg-primary-soft font-medium text-primary" : "text-muted hover:bg-subtle hover:text-foreground"
                    }`}
                  >
                    <span className="font-mono">{item.index + 1}.</span>
                    <span>{item.title}</span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>

      <main className="min-w-0">
        <OnTapTabs active="quick-try" quickTryHref={`/on-tap/${modules[0].slug}`} />
        <nav aria-label="Chọn chặng" className="-mt-2 mb-6 flex gap-1.5 overflow-x-auto pb-1 lg:hidden">
          {modules.map((item) => (
            <Link
              key={item.slug}
              href={`/on-tap/${item.slug}`}
              title={item.title}
              aria-current={item.slug === mod.slug ? "page" : undefined}
              className={`shrink-0 rounded-md border px-2.5 py-1 text-sm ${
                item.slug === mod.slug ? "border-primary bg-primary-soft font-medium text-primary" : "border-border text-muted"
              }`}
            >
              Chặng {item.index + 1}
            </Link>
          ))}
        </nav>

        <article>
          <header className="border-b border-border pb-6">
            <p className="text-sm text-muted">
              <Link href="/on-tap" className="hover:text-primary hover:underline">Ôn tập</Link>
              {` · ${lessonRange(mod)}`}
            </p>
            <h1 className="mt-1 text-2xl font-bold tracking-tight text-balance sm:text-3xl">
              Thử nhanh chặng {mod.index + 1}. {mod.title}
            </h1>
            <p className="mt-3 text-muted">
              Khối lệnh chép nguyên từ cuối{" "}
              <Link href={`/tom-tat/${mod.slug}`} className="text-primary hover:underline">trang tóm tắt chặng {mod.index + 1}</Link>.
              Bên dưới, mỗi lệnh được tách ra từng chữ. Cột <strong>Học ở</strong> dẫn về bài đã dạy chữ đó; ô trống là thứ
              được giải thích ngay tại chỗ.
            </p>
          </header>
          <Markdown source={body} links={inline} />
        </article>

        <nav aria-label="Chặng trước, chặng sau" className="mt-8 grid grid-cols-1 gap-3 border-t border-border pt-6 sm:grid-cols-2">
          {prev ? (
            <Link href={`/on-tap/${prev.slug}`} className="panel flex items-center gap-3 p-4 transition-colors hover:border-border-strong">
              <ArrowLeft className="size-4 shrink-0 text-muted" aria-hidden />
              <span className="min-w-0">
                <span className="block text-xs text-muted">Chặng trước</span>
                <span className="block truncate font-medium">{prev.index + 1}. {prev.title}</span>
              </span>
            </Link>
          ) : (
            <span />
          )}
          {next && (
            <Link href={`/on-tap/${next.slug}`} className="panel flex items-center justify-end gap-3 p-4 text-right transition-colors hover:border-border-strong">
              <span className="min-w-0">
                <span className="block text-xs text-muted">Chặng sau</span>
                <span className="block truncate font-medium">{next.index + 1}. {next.title}</span>
              </span>
              <ArrowRight className="size-4 shrink-0 text-muted" aria-hidden />
            </Link>
          )}
        </nav>
      </main>

      <aside className="hidden xl:block">
        <nav aria-label="Các lệnh trong trang" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto text-sm">
          <p className="font-semibold">Trong trang này</p>
          <ul className="mt-2 flex flex-col gap-1 border-l border-border">
            {headings.map((heading) => {
              const numbered = /^(\d+)\. (.+)$/.exec(heading.text);
              return (
                <li key={heading.id}>
                  <a
                    href={`#${heading.id}`}
                    title={heading.text}
                    className="-ml-px block border-l border-transparent py-0.5 pl-3 text-muted hover:border-primary hover:text-foreground"
                  >
                    {numbered ? (
                      <span className="flex gap-1.5">
                        <span className="shrink-0 tabular-nums">{numbered[1]}.</span>
                        <span className="line-clamp-2 font-mono text-xs leading-5 [overflow-wrap:anywhere]">{numbered[2]}</span>
                      </span>
                    ) : (
                      heading.text
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      </aside>
    </div>
  );
}
