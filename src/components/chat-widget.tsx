"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { Bot, KeyRound, LoaderCircle, MessageCircle, Search, SendHorizontal, Square, Trash2, X } from "lucide-react";
import { ChatMarkdown } from "./chat-markdown";

/**
 * Khung chat hỏi đáp ở góc dưới phải mọi trang. Gửi câu hỏi tới /tro-ly/hoi, nhận câu trả lời từng phần
 * (mỗi dòng một sự kiện JSON). Mã truy cập và lịch sử trò chuyện lưu trong localStorage của trình duyệt.
 */

type Source = { label: string; url: string };

type Message = {
  role: "user" | "assistant";
  text: string;
  /** Các lần trợ lý tự tìm thêm trong web. */
  searches?: string[];
  sources?: Source[];
  error?: string;
  stopped?: boolean;
};

type ChatEvent =
  | { type: "search"; query: string }
  | { type: "text"; text: string }
  | { type: "sources"; items: Source[] }
  | { type: "reset" }
  | { type: "error"; message: string }
  | { type: "done" };

const ENDPOINT = "/tro-ly/hoi";
const CODE_KEY = "hoc-linux:tro-ly:ma";
const HISTORY_KEY = "hoc-linux:tro-ly:lich-su";

const SUGGESTIONS = [
  "Đổi nhóm sở hữu của một file thế nào?",
  "Khác nhau giữa > và >> là gì?",
  "Xem máy đang mở những cổng nào?",
  "Giải thích từng chữ của tar -czvf",
];

function load<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [code, setCode] = useState<string>(() => load(CODE_KEY, ""));
  const [messages, setMessages] = useState<Message[]>(() => load<Message[]>(HISTORY_KEY, []));
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [codeInput, setCodeInput] = useState("");
  const [codeError, setCodeError] = useState("");
  const abortRef = useRef<AbortController | null>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    if (!busy) window.localStorage.setItem(HISTORY_KEY, JSON.stringify(messages.slice(-30)));
  }, [messages, busy]);

  useEffect(() => {
    const list = listRef.current;
    if (list) list.scrollTop = list.scrollHeight;
  }, [messages, open]);

  useEffect(() => {
    if (open) inputRef.current?.focus();
  }, [open, code]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const patchLast = (change: (message: Message) => Message) =>
    setMessages((list) => {
      const copy = list.slice();
      copy[copy.length - 1] = change(copy[copy.length - 1]);
      return copy;
    });

  function apply(event: ChatEvent) {
    if (event.type === "text") patchLast((m) => ({ ...m, text: m.text + event.text }));
    else if (event.type === "search") patchLast((m) => ({ ...m, searches: [...(m.searches ?? []), event.query] }));
    else if (event.type === "sources") patchLast((m) => ({ ...m, sources: event.items }));
    else if (event.type === "reset") patchLast((m) => ({ ...m, text: "", searches: [] }));
    else if (event.type === "error") patchLast((m) => ({ ...m, error: event.message }));
  }

  async function ask(question: string) {
    const text = question.trim();
    if (!text || busy) return;
    const history = [...messages.filter((m) => m.text && !m.error), { role: "user" as const, text }]
      .slice(-10)
      .map(({ role, text }) => ({ role, text }));
    setMessages((list) => [...list, { role: "user", text }, { role: "assistant", text: "", searches: [] }]);
    setInput("");
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const response = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-ma-truy-cap": code },
        body: JSON.stringify({ messages: history }),
        signal: controller.signal,
      });
      if (response.status === 401) {
        window.localStorage.removeItem(CODE_KEY);
        setCode("");
        patchLast((m) => ({ ...m, error: "Mã truy cập không đúng. Nhập lại mã rồi hỏi lại." }));
        return;
      }
      if (!response.ok || !response.body) {
        const data = (await response.json().catch(() => null)) as { error?: string } | null;
        throw new Error(data?.error ?? `Máy chủ báo lỗi ${response.status}.`);
      }
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        buffer += decoder.decode(value, { stream: !done });
        const lines = buffer.split("\n");
        buffer = lines.pop() ?? "";
        for (const line of lines) if (line.trim()) apply(JSON.parse(line) as ChatEvent);
        if (done) break;
      }
    } catch (error) {
      if (controller.signal.aborted) patchLast((m) => ({ ...m, stopped: true }));
      else patchLast((m) => ({ ...m, error: error instanceof Error ? error.message : "Có lỗi khi hỏi." }));
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }

  async function unlock(event: FormEvent) {
    event.preventDefault();
    const value = codeInput.trim();
    if (!value) return;
    setCodeError("");
    const response = await fetch(ENDPOINT, { headers: { "x-ma-truy-cap": value } }).catch(() => null);
    if (response?.status === 204) {
      window.localStorage.setItem(CODE_KEY, value);
      setCode(value);
      setCodeInput("");
    } else if (response?.status === 401) setCodeError("Mã không đúng.");
    else setCodeError("Trợ lý chưa sẵn sàng trên máy chủ. Thử lại sau.");
  }

  function onKeyDown(event: ReactKeyboardEvent<HTMLTextAreaElement>) {
    // Đang gõ dấu tiếng Việt (bộ gõ đang ghép chữ) thì Enter chưa phải là gửi.
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      void ask(input);
    }
  }

  function clear() {
    abortRef.current?.abort();
    setMessages([]);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Mở trợ lý hỏi đáp"
        title="Hỏi trợ lý"
        className="fixed right-4 bottom-4 z-50 flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-colors hover:bg-primary-hover sm:right-6 sm:bottom-6"
      >
        <MessageCircle className="size-6" aria-hidden />
      </button>
    );
  }

  const last = messages[messages.length - 1];

  return (
    <section
      role="dialog"
      aria-label="Trợ lý hỏi đáp"
      className="fixed inset-x-2 top-16 bottom-2 z-50 flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-2xl sm:inset-x-auto sm:top-auto sm:right-6 sm:bottom-6 sm:h-[min(40rem,calc(100dvh-7rem))] sm:w-[27rem]"
    >
      <header className="flex items-center gap-2 border-b border-border px-4 py-3">
        <Bot className="size-5 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold">Trợ lý Học Linux</p>
          <p className="truncate text-xs text-muted">Trả lời theo nội dung các bài trên web</p>
        </div>
        {code && messages.length > 0 && (
          <button type="button" onClick={clear} aria-label="Xoá cuộc trò chuyện" title="Xoá cuộc trò chuyện" className="rounded-md p-1.5 text-muted hover:bg-subtle hover:text-foreground">
            <Trash2 className="size-4" aria-hidden />
          </button>
        )}
        <button type="button" onClick={() => setOpen(false)} aria-label="Đóng trợ lý" title="Đóng (Esc)" className="rounded-md p-1.5 text-muted hover:bg-subtle hover:text-foreground">
          <X className="size-4" aria-hidden />
        </button>
      </header>

      {!code ? (
        <form onSubmit={unlock} className="flex flex-1 flex-col justify-center gap-3 px-5">
          <KeyRound className="size-8 text-primary" aria-hidden />
          <p className="text-sm">Trợ lý chỉ dành cho chủ web. Nhập mã truy cập một lần, trình duyệt này sẽ nhớ.</p>
          <input
            type="password"
            value={codeInput}
            onChange={(event) => setCodeInput(event.target.value)}
            placeholder="Mã truy cập"
            autoComplete="current-password"
            className="rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none focus:border-primary"
          />
          {codeError && <p className="text-sm text-danger">{codeError}</p>}
          <button type="submit" className="rounded-lg bg-primary px-3 py-2 text-sm font-medium text-primary-foreground hover:bg-primary-hover">
            Mở khoá
          </button>
        </form>
      ) : (
        <>
          <div ref={listRef} className="flex-1 space-y-4 overflow-y-auto px-4 py-4">
            {messages.length === 0 && (
              <div className="space-y-3 text-sm">
                <p>
                  Hỏi gì về Linux cũng được, ví dụ một lệnh, một tuỳ chọn, hay hai lệnh khác nhau thế nào. Trợ lý tìm trong các bài của
                  web rồi trả lời, kèm link bài để học tiếp.
                </p>
                <div className="flex flex-col gap-1.5">
                  {SUGGESTIONS.map((suggestion) => (
                    <button
                      key={suggestion}
                      type="button"
                      onClick={() => void ask(suggestion)}
                      className="rounded-lg border border-border px-3 py-2 text-left text-muted transition-colors hover:border-primary hover:text-foreground"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((message, i) =>
              message.role === "user" ? (
                <p key={i} className="ml-auto w-fit max-w-[85%] rounded-2xl rounded-br-md bg-primary px-3 py-2 text-sm whitespace-pre-wrap text-primary-foreground">
                  {message.text}
                </p>
              ) : (
                <div key={i} className="space-y-2">
                  {message.searches?.map((query, j) => (
                    <p key={j} className="flex items-center gap-1.5 text-xs text-muted">
                      <Search className="size-3.5 shrink-0" aria-hidden />
                      Đã tìm trong web: “{query}”
                    </p>
                  ))}
                  {message.text ? (
                    <ChatMarkdown text={message.text} />
                  ) : busy && message === last && !message.error ? (
                    <p className="flex items-center gap-2 text-sm text-muted">
                      <LoaderCircle className="size-4 animate-spin" aria-hidden />
                      Đang tìm trong web…
                    </p>
                  ) : null}
                  {message.error && <p className="rounded-lg bg-danger-soft px-3 py-2 text-sm text-danger">{message.error}</p>}
                  {message.stopped && <p className="text-xs text-muted">(Đã dừng)</p>}
                  {message.sources && message.sources.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {message.sources.map((source) => (
                        <Link
                          key={source.url}
                          href={source.url}
                          className="max-w-full truncate rounded-full border border-border px-2.5 py-0.5 text-xs text-muted transition-colors hover:border-primary hover:text-primary"
                        >
                          {source.label}
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              ),
            )}
          </div>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              void ask(input);
            }}
            className="border-t border-border p-3"
          >
            <div className="flex items-end gap-2">
              <textarea
                ref={inputRef}
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={onKeyDown}
                rows={1}
                maxLength={1500}
                placeholder="Hỏi về một lệnh, một khái niệm…"
                aria-label="Câu hỏi"
                className="max-h-32 min-h-10 flex-1 resize-none rounded-lg border border-border bg-background px-3 py-2 text-sm outline-none [field-sizing:content] focus:border-primary"
              />
              {busy ? (
                <button type="button" onClick={() => abortRef.current?.abort()} aria-label="Dừng trả lời" title="Dừng" className="flex size-10 shrink-0 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground">
                  <Square className="size-4" aria-hidden />
                </button>
              ) : (
                <button type="submit" disabled={!input.trim()} aria-label="Gửi câu hỏi" title="Gửi (Enter)" className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground hover:bg-primary-hover disabled:opacity-40">
                  <SendHorizontal className="size-4" aria-hidden />
                </button>
              )}
            </div>
            <p className="mt-1.5 text-[11px] text-muted">Enter để gửi, Shift+Enter để xuống dòng. Trả lời do AI viết, có thể sai: kiểm tra lại trong bài.</p>
          </form>
        </>
      )}
    </section>
  );
}
