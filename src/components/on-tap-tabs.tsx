import Link from "next/link";
import type { ReactNode } from "react";

/**
 * Các phần của Ôn tập: câu hỏi trong note, khối Thử nhanh của từng chặng giải thích từng chữ,
 * và câu hỏi về mạng (Network) trả lời theo phần Networking cơ bản.
 */
export function OnTapTabs({ active, quickTryHref }: { active: "questions" | "quick-try" | "network"; quickTryHref: string | null }) {
  return (
    <nav aria-label="Các phần của Ôn tập" className="mb-6 flex gap-1 overflow-x-auto border-b border-border text-sm">
      <Tab href="/on-tap" current={active === "questions"}>
        Câu hỏi trong note
      </Tab>
      {quickTryHref && (
        <Tab href={quickTryHref} current={active === "quick-try"}>
          Thử nhanh từng chặng
        </Tab>
      )}
      <Tab href="/on-tap/network" current={active === "network"}>
        Network
      </Tab>
    </nav>
  );
}

function Tab({ href, current, children }: { href: string; current: boolean; children: ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={current ? "page" : undefined}
      className={`-mb-px shrink-0 border-b-2 px-3 py-2 font-medium transition-colors ${
        current ? "border-primary text-primary" : "border-transparent text-muted hover:text-foreground"
      }`}
    >
      {children}
    </Link>
  );
}
