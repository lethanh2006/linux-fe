import { createHash, timingSafeEqual } from "node:crypto";
import { runAssistant, type ChatEvent, type ChatMessage } from "@/lib/chat-agent";
import { GeminiError } from "@/lib/gemini";

/**
 * Trợ lý hỏi đáp (khung chat góc dưới phải).
 * - GET: chỉ kiểm tra mã truy cập (204 nếu đúng).
 * - POST { messages }: trả lời câu hỏi cuối, gửi về từng phần, mỗi dòng một sự kiện JSON (ChatEvent).
 *
 * Cần biến môi trường GEMINI_API_KEY và CHAT_PASSCODE; GEMINI_MODEL, GEMINI_FALLBACK_MODEL để đổi mô hình.
 */

export const maxDuration = 60;

const MAX_MESSAGES = 10;
const MAX_QUESTION = 1500;
const MAX_TEXT = 6000;

function sameSecret(given: string, expected: string) {
  const a = createHash("sha256").update(given).digest();
  const b = createHash("sha256").update(expected).digest();
  return timingSafeEqual(a, b);
}

function check(request: Request) {
  const passcode = process.env.CHAT_PASSCODE;
  if (!process.env.GEMINI_API_KEY || !passcode) return Response.json({ error: "Trợ lý chưa được cài đặt trên máy chủ." }, { status: 503 });
  if (!sameSecret(request.headers.get("x-ma-truy-cap") ?? "", passcode)) return Response.json({ error: "Mã truy cập không đúng." }, { status: 401 });
  return null;
}

function parseMessages(body: unknown): ChatMessage[] | null {
  const list = (body as { messages?: unknown })?.messages;
  if (!Array.isArray(list) || list.length === 0) return null;
  const messages = list.slice(-MAX_MESSAGES).map((item) => {
    const { role, text } = (item ?? {}) as { role?: unknown; text?: unknown };
    if ((role !== "user" && role !== "assistant") || typeof text !== "string" || !text.trim()) return null;
    return { role, text: text.slice(0, MAX_TEXT) } as ChatMessage;
  });
  if (messages.some((message) => message === null)) return null;
  const valid = messages as ChatMessage[];
  const last = valid[valid.length - 1];
  if (last.role !== "user" || last.text.length > MAX_QUESTION) return null;
  // Gemini cần lượt đầu là của người hỏi, và hai lượt liền nhau không cùng một người: gộp lại.
  while (valid[0]?.role === "assistant") valid.shift();
  const merged: ChatMessage[] = [];
  for (const message of valid) {
    const previous = merged[merged.length - 1];
    if (previous?.role === message.role) previous.text = `${previous.text}\n\n${message.text}`;
    else merged.push({ ...message });
  }
  return merged;
}

function friendly(error: unknown) {
  if (error instanceof GeminiError) {
    if (error.status === 429) return "Đã hết lượt hỏi miễn phí của Gemini trong lúc này. Đợi một lát rồi hỏi lại.";
    if (error.status === 503 || error.status === 500) return "Gemini đang quá tải. Đợi vài giây rồi hỏi lại.";
    if (error.status === 400 || error.status === 403) return `Gemini từ chối yêu cầu: ${error.message}`;
    return `Gemini báo lỗi ${error.status}: ${error.message}`;
  }
  return error instanceof Error ? error.message : "Có lỗi khi trả lời.";
}

export async function GET(request: Request) {
  return check(request) ?? new Response(null, { status: 204 });
}

export async function POST(request: Request) {
  const refused = check(request);
  if (refused) return refused;
  let body: unknown = null;
  try {
    body = await request.json();
  } catch {
    // JSON hỏng: xử lý như câu hỏi không hợp lệ.
  }
  const messages = parseMessages(body);
  if (!messages) return Response.json({ error: "Câu hỏi không hợp lệ (trống hoặc dài quá)." }, { status: 400 });

  const encoder = new TextEncoder();
  const stream = new ReadableStream<Uint8Array>({
    async start(controller) {
      const send = (event: ChatEvent) => {
        try {
          controller.enqueue(encoder.encode(`${JSON.stringify(event)}\n`));
        } catch {
          // Trình duyệt đã ngắt kết nối.
        }
      };
      try {
        await runAssistant({ messages, apiKey: process.env.GEMINI_API_KEY!, send, signal: request.signal });
      } catch (error) {
        if (!request.signal.aborted) send({ type: "error", message: friendly(error) });
      } finally {
        send({ type: "done" });
        try {
          controller.close();
        } catch {
          // Đã đóng.
        }
      }
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store" },
  });
}
