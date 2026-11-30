"use client";

import Link from "next/link";
import type { ReactElement, ReactNode } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { CodeBlock } from "./code-block";

type CodeProps = { className?: string; children?: ReactNode };

/**
 * Hiện câu trả lời của trợ lý: Markdown + bảng GFM, khối lệnh giống trang bài học (```bash, ```text,
 * ```nho). Không bật HTML thô. Link trong web đi bằng next/link để không tải lại trang.
 */
export function ChatMarkdown({ text }: { text: string }) {
  return (
    <div className="chat-body">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          pre({ children }) {
            const code = children as ReactElement<CodeProps>;
            const lang = /language-(\w+)/.exec(code.props.className ?? "")?.[1] ?? "text";
            return <CodeBlock code={String(code.props.children ?? "")} lang={lang} />;
          },
          table({ children }) {
            return (
              <div className="table-wrap">
                <table>{children}</table>
              </div>
            );
          },
          a({ href, children }) {
            if (href?.startsWith("/")) return <Link href={href}>{children}</Link>;
            return (
              <a href={href} target="_blank" rel="noreferrer">
                {children}
              </a>
            );
          },
        }}
      >
        {text}
      </ReactMarkdown>
    </div>
  );
}
