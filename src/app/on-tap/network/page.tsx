import type { Metadata } from "next";
import { readFileSync } from "node:fs";
import path from "node:path";
import { Markdown } from "@/components/markdown";
import { OnTapTabs } from "@/components/on-tap-tabs";
import { explainCommands, extractHeadings, lessonOrder } from "@/lib/content";
import { buildConcepts } from "@/lib/glossary";
import { getQuickTryModules } from "@/lib/quick-try";

export const metadata: Metadata = {
  title: "Ôn tập Network",
  description: "Trả lời các câu hỏi về mạng trong note, theo đúng thứ tự: router, ISP, chia nhỏ gói tin, switch, MAC, card mạng, OSI và TCP/IP từng tầng, IPv4 và IPv6, subnet, SSH, HTTP, HTTPS, TCP, UDP, bắt tay ba bước, DHCP, ARP, TLS, NAT, chứng chỉ.",
};

export default function OnTapNetworkPage() {
  const source = readFileSync(path.join(process.cwd(), "content", "on-tap-network.md"), "utf8");
  const body = explainCommands(source);
  const headings = extractHeadings(body);
  const { inline } = buildConcepts(null, source, lessonOrder());
  const firstQuickTry = getQuickTryModules()[0];

  return (
    <div className="mx-auto grid w-full max-w-7xl flex-1 gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <aside className="hidden lg:block">
        <nav aria-label="Các câu hỏi về mạng" className="sticky top-20 max-h-[calc(100vh-6rem)] overflow-y-auto text-sm">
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
        <OnTapTabs active="network" quickTryHref={firstQuickTry ? `/on-tap/${firstQuickTry.slug}` : null} />
        <header className="border-b border-border pb-6">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">Ôn tập Network</h1>
          <p className="mt-3 text-muted">
            Trả lời các câu hỏi về mạng trong note, theo đúng thứ tự của note: đường đi từ laptop tới máy chủ Google (router, ISP), chia nhỏ gói tin, switch, MAC, card mạng, mô hình OSI và TCP/IP từng tầng, IPv4 và IPv6, subnet, SSH, HTTP, HTTPS, TCP, UDP, bắt tay ba bước, rồi DHCP, ARP, TLS, NAT, chứng chỉ. Mỗi câu dẫn về bài Networking đã dạy kỹ.
          </p>
        </header>
        <Markdown source={body} links={inline} />
      </main>
    </div>
  );
}
