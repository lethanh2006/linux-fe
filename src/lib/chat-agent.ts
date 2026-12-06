import "server-only";
import { getChatIndex } from "@/lib/chat-knowledge";
import { search, type ChatDoc } from "@/lib/chat-search";
import { GeminiError, streamGenerate, type GeminiContent, type GeminiPart } from "@/lib/gemini";

/**
 * Trợ lý hỏi đáp: tìm sẵn các đoạn hợp với câu hỏi trong web, đưa cho Gemini cùng câu hỏi; Gemini được tự
 * gọi công cụ tim_trong_web thêm tối đa MAX_SEARCHES lần, rồi trả lời. Câu trả lời gửi về từng phần.
 */

export type ChatMessage = { role: "user" | "assistant"; text: string };

/** Các sự kiện gửi về trình duyệt, mỗi sự kiện một dòng JSON. */
export type ChatEvent =
  | { type: "search"; query: string }
  | { type: "text"; text: string }
  | { type: "sources"; items: { label: string; url: string }[] }
  /** Mô hình chính quá tải, chuyển sang mô hình dự phòng: xoá phần đã hiện của câu trả lời này. */
  | { type: "reset" }
  | { type: "error"; message: string }
  | { type: "done" };

const SYSTEM = `Bạn là trợ lý hỏi đáp của web "Học Linux", một khoá tự học Linux bằng tiếng Việt. Phần chính bám video TITV bài 5 đến 34 (mã "Bài 5" … "Bài 34"); phần Mở rộng theo chuẩn LPIC-1 (mã "Mở rộng 1" … "Mở rộng 29", viết tắt MR1 … MR29); phần Networking cơ bản học mạng từ gốc (mã "Networking 1" … "Networking 13", viết tắt NW1 … NW13). Người hỏi là học viên đang ôn bài.

Nguồn để trả lời:
- Mỗi câu hỏi có kèm các đoạn tìm sẵn trong web. Đọc chúng trước.
- Chưa đủ thông tin thì gọi công cụ tim_trong_web với từ khoá khác: tên lệnh, tuỳ chọn (chgrp, chmod g+w, -R) cùng vài từ tiếng Việt (đổi nhóm, phân quyền).
- Trả lời đúng như web dạy: cùng cách giải thích, cùng ví dụ, không mâu thuẫn với web.
- Web không có nội dung cho câu hỏi thì nói rõ "Web chưa có bài về chuyện này", rồi trả lời ngắn theo hiểu biết chung và ghi rõ đó là ngoài nội dung web.

Cách viết:
- Tiếng Việt, câu ngắn, dễ hiểu, đi thẳng vào câu hỏi. Câu hỏi đơn giản thì trả lời ngắn.
- Câu hỏi hiểu được theo hai nghĩa (ví dụ "đổi quyền nhóm": đổi nhóm sở hữu bằng chgrp, hay đổi quyền rwx của nhóm bằng chmod g+w) thì trả lời nghĩa gần nhất, rồi nhắc ngắn nghĩa kia.
- Khi đưa một lệnh: đặt lệnh trong khối \`\`\`bash; ngay dưới là bảng "| Phần | Ý nghĩa |" tách từng chữ của lệnh (tên lệnh, từng tuỳ chọn, từng đối số, ký hiệu như |, >, 2>&1). Có kết quả mẫu trong các đoạn tìm được thì đưa vào khối \`\`\`text; không tự bịa kết quả.
- So sánh hai cách làm (> và >>, chmod số và chữ…) thì dùng bảng.
- Cuối câu trả lời về lệnh, thêm khối \`\`\`nho gồm 1 đến 3 dòng dạng "lệnh → làm gì" để học viên dễ nhớ.
- Dẫn bài để học tiếp bằng link Markdown, lấy đúng đường dẫn có trong các đoạn tìm được, ví dụ [Bài 31](/bai/lenh-phan-quyen). Không tự đặt đường dẫn.
- Lệnh có thể làm mất dữ liệu hay mất kết nối (rm -r, chmod -R, sed -i, ufw enable, sửa /etc/fstab…) thì nhắc cẩn thận.
- Không dùng tiêu đề (#). Dùng đoạn ngắn, danh sách, bảng, khối lệnh.`;

const TOOL = {
  functionDeclarations: [
    {
      name: "tim_trong_web",
      description:
        "Tìm trong toàn bộ nội dung web Học Linux: bài học, tóm tắt chặng, Ôn tập, thuật ngữ, từ điển lệnh. Trả về các đoạn hợp nhất, mỗi đoạn có tiêu đề, link và nội dung.",
      parameters: {
        type: "object",
        properties: {
          tu_khoa: {
            type: "string",
            description: "Từ khoá: tên lệnh hoặc tuỳ chọn cùng vài từ tiếng Việt, ví dụ 'chgrp đổi nhóm sở hữu'.",
          },
        },
        required: ["tu_khoa"],
      },
    },
  ],
};

/** Số lần mô hình được tự tìm thêm cho một câu hỏi. */
const MAX_SEARCHES = 2;
/** Số đoạn tìm sẵn theo câu hỏi, và số đoạn mỗi lần mô hình tự tìm. */
const PRE_RESULTS = 6;
const TOOL_RESULTS = 5;
/** Độ dài tối đa của mỗi đoạn đưa cho mô hình. */
const PIECE = 1800;

function excerpt(doc: ChatDoc) {
  return doc.text.length > PIECE ? `${doc.text.slice(0, PIECE)}…` : doc.text;
}

function formatDocs(docs: ChatDoc[]) {
  return docs.map((doc, i) => `[${i + 1}] ${doc.title} (link: ${doc.url})\n${excerpt(doc)}`).join("\n\n");
}

/** Mô hình vừa báo quá tải được để nghỉ năm phút: các câu hỏi sau đi thẳng sang mô hình dự phòng. */
const resting = new Map<string, number>();

function modelOrder() {
  const primary = process.env.GEMINI_MODEL || "gemini-flash-latest";
  const fallback = process.env.GEMINI_FALLBACK_MODEL || "gemini-flash-lite-latest";
  const all = [...new Set([primary, fallback])];
  const awake = all.filter((model) => (resting.get(model) ?? 0) <= Date.now());
  return awake.length ? awake : all;
}

function canFallBack(error: unknown) {
  return error instanceof GeminiError && [404, 429, 500, 502, 503, 504].includes(error.status);
}

type Context = {
  model: string;
  apiKey: string;
  question: string;
  send: (event: ChatEvent) => void;
  signal?: AbortSignal;
  /** Gọi khi mô hình tự tìm được các đoạn: ghi lại làm link nguồn. */
  remember: (docs: ChatDoc[], count: number) => void;
  /** Đã gửi chữ nào của câu trả lời về trình duyệt chưa (đã gửi thì không chuyển mô hình được nữa). */
  state: { wrote: boolean; answer: string };
};

/** Một lượt trả lời với một mô hình: hỏi, cho mô hình tự tìm thêm nếu cần, gửi câu trả lời về từng phần. */
async function converse(contents: GeminiContent[], ctx: Context) {
  const index = getChatIndex();
  const turns = [...contents];
  for (let round = 0; round <= MAX_SEARCHES; round++) {
    const body = {
      systemInstruction: { parts: [{ text: SYSTEM }] },
      contents: turns,
      tools: [TOOL],
      toolConfig: { functionCallingConfig: { mode: round < MAX_SEARCHES ? "AUTO" : "NONE" } },
      generationConfig: { maxOutputTokens: 4096 },
    };
    const parts: GeminiPart[] = [];
    let finish = "";
    for await (const chunk of streamGenerate(ctx.model, body, ctx.apiKey, ctx.signal)) {
      const candidate = chunk.candidates?.[0];
      if (candidate?.finishReason) finish = candidate.finishReason;
      for (const part of candidate?.content?.parts ?? []) {
        parts.push(part);
        if (part.text && !part.thought) {
          ctx.state.wrote = true;
          ctx.state.answer += part.text;
          ctx.send({ type: "text", text: part.text });
        }
      }
    }

    const calls = parts.filter((part) => part.functionCall);
    if (!calls.length) {
      if (!ctx.state.wrote) throw new Error(finish && finish !== "STOP" ? `Gemini dừng giữa chừng (${finish}).` : "Gemini không trả lời.");
      if (finish === "MAX_TOKENS") ctx.send({ type: "text", text: "\n\n_(Câu trả lời dài quá nên bị cắt.)_" });
      return;
    }

    // Gửi trả nguyên phần mô hình vừa trả lời (kể cả thoughtSignature), rồi tới kết quả tìm.
    turns.push({ role: "model", parts: parts.filter((part) => part.functionCall || part.thoughtSignature || part.text) });
    const replies = calls.map((part): GeminiPart => {
      const call = part.functionCall!;
      const wanted = typeof call.args?.tu_khoa === "string" ? call.args.tu_khoa.trim() : "";
      const query = wanted || ctx.question;
      ctx.send({ type: "search", query });
      const docs = search(index, query, TOOL_RESULTS);
      ctx.remember(docs, 2);
      const response = docs.length
        ? { ket_qua: docs.map((doc) => ({ tieu_de: doc.title, link: doc.url, noi_dung: excerpt(doc) })) }
        : { ket_qua: [], ghi_chu: "Không có đoạn nào khớp. Thử từ khoá khác, hoặc nói rằng web chưa có nội dung này." };
      return { functionResponse: { ...(call.id ? { id: call.id } : {}), name: call.name, response } };
    });
    turns.push({ role: "user", parts: replies });
  }
}

/**
 * Nhãn nguồn hiện dưới câu trả lời: các bài mà câu trả lời thật sự dẫn link tới. Câu trả lời không có
 * link nào thì lấy các đoạn tìm được (đã xếp theo độ hợp).
 */
function pickSources(answer: string, found: Map<string, { label: string; url: string }>) {
  const index = getChatIndex();
  const labelOf = (url: string) =>
    found.get(url)?.label ??
    index.docs.find((doc) => doc.url === url)?.label ??
    index.docs.find((doc) => doc.url.split("#")[0] === url.split("#")[0])?.label;
  const cited = new Map<string, { label: string; url: string }>();
  for (const match of answer.matchAll(/\]\((\/[^)\s]+)\)/g)) {
    const url = decodeURI(match[1]);
    const label = labelOf(url);
    if (label && !cited.has(url)) cited.set(url, { label, url });
  }
  return [...(cited.size ? cited : found).values()].slice(0, 4);
}

export async function runAssistant({
  messages,
  apiKey,
  send,
  signal,
}: {
  messages: ChatMessage[];
  apiKey: string;
  send: (event: ChatEvent) => void;
  signal?: AbortSignal;
}) {
  const question = messages[messages.length - 1].text;
  const found = search(getChatIndex(), question, PRE_RESULTS);
  const sources = new Map<string, { label: string; url: string }>();
  const remember = (docs: ChatDoc[], count: number) => {
    for (const doc of docs.slice(0, count)) if (!sources.has(doc.url)) sources.set(doc.url, { label: doc.label, url: doc.url });
  };
  remember(found, 3);

  const ask = found.length
    ? `${question}\n\n---\nCác đoạn trong web có thể liên quan (tìm sẵn theo câu hỏi trên):\n\n${formatDocs(found)}`
    : `${question}\n\n---\n(Tìm sẵn theo câu hỏi không thấy đoạn nào trong web.)`;
  const start: GeminiContent[] = [
    ...messages.slice(0, -1).map((message): GeminiContent => ({
      role: message.role === "assistant" ? "model" : "user",
      parts: [{ text: message.text }],
    })),
    { role: "user", parts: [{ text: ask }] },
  ];

  const models = modelOrder();
  for (const [i, model] of models.entries()) {
    const state = { wrote: false, answer: "" };
    try {
      await converse(start, { model, apiKey, question, send, signal, remember, state });
      send({ type: "sources", items: pickSources(state.answer, sources) });
      return;
    } catch (error) {
      if (signal?.aborted || state.wrote || !canFallBack(error) || i === models.length - 1) throw error;
      resting.set(model, Date.now() + 5 * 60_000);
      send({ type: "reset" });
    }
  }
}
