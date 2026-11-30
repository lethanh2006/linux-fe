import "server-only";
import { takeSseData } from "@/lib/sse";

/**
 * Gọi Gemini API (REST, bản v1beta) và nhận câu trả lời từng phần qua Server-Sent Events.
 * Tài liệu: https://ai.google.dev/api/generate-content
 */

export type GeminiPart = {
  text?: string;
  /** Phần suy nghĩ của mô hình (chỉ có khi bật includeThoughts); không hiện cho người hỏi. */
  thought?: boolean;
  /** Chữ ký suy nghĩ đi kèm lời gọi công cụ: phải gửi trả nguyên vẹn ở lượt sau. */
  thoughtSignature?: string;
  functionCall?: { id?: string; name: string; args?: Record<string, unknown> };
  functionResponse?: { id?: string; name: string; response: Record<string, unknown> };
};

export type GeminiContent = { role: "user" | "model"; parts: GeminiPart[] };

export type GeminiChunk = {
  candidates?: { content?: { parts?: GeminiPart[] }; finishReason?: string }[];
  error?: { code?: number; message?: string };
};

export class GeminiError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const BASE = "https://generativelanguage.googleapis.com/v1beta/models";

/**
 * Mô hình quá tải có khi giữ kết nối mấy phút mà không trả lời. Chờ câu trả lời đầu tiên tối đa
 * FIRST_REPLY_MS, giữa hai phần liên tiếp tối đa SILENCE_MS; quá thì coi như lỗi 504 (để chuyển mô hình).
 */
const FIRST_REPLY_MS = 10_000;
const SILENCE_MS = 30_000;

export async function* streamGenerate(
  model: string,
  body: Record<string, unknown>,
  apiKey: string,
  signal?: AbortSignal,
): AsyncGenerator<GeminiChunk> {
  const controller = new AbortController();
  const stop = () => controller.abort();
  signal?.addEventListener("abort", stop, { once: true });
  let timedOut = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const wait = (ms: number) => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, ms);
  };

  try {
    wait(FIRST_REPLY_MS);
    const response = await fetch(`${BASE}/${encodeURIComponent(model)}:streamGenerateContent?alt=sse`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
      body: JSON.stringify(body),
      signal: controller.signal,
    });
    wait(SILENCE_MS);
    if (!response.ok || !response.body) {
      const raw = await response.text().catch(() => "");
      let message = raw.slice(0, 300) || response.statusText;
      try {
        message = (JSON.parse(raw) as GeminiChunk).error?.message ?? message;
      } catch {
        // Không phải JSON: giữ nguyên chữ.
      }
      throw new GeminiError(response.status, message);
    }
    const reader = response.body.getReader();
    const decoder = new TextDecoder();
    let buffer = "";
    for (;;) {
      const { value, done } = await reader.read();
      wait(SILENCE_MS);
      buffer += decoder.decode(value, { stream: !done });
      const { data, rest } = takeSseData(done ? `${buffer}\n\n` : buffer);
      buffer = rest;
      for (const item of data) {
        const chunk = JSON.parse(item) as GeminiChunk;
        if (chunk.error) throw new GeminiError(chunk.error.code ?? 500, chunk.error.message ?? "Gemini báo lỗi");
        yield chunk;
      }
      if (done) return;
    }
  } catch (error) {
    if (timedOut) throw new GeminiError(504, `${model} không trả lời kịp`);
    throw error;
  } finally {
    clearTimeout(timer);
    signal?.removeEventListener("abort", stop);
  }
}
