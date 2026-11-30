/**
 * Đọc luồng Server-Sent Events (Gemini trả lời từng phần theo kiểu này): các sự kiện ngăn nhau bởi một
 * dòng trống, nội dung nằm sau "data:". Trả về phần dữ liệu của các sự kiện đã nhận đủ, và phần dở dang
 * còn lại để ghép với lần nhận sau.
 */
export function takeSseData(buffer: string): { data: string[]; rest: string } {
  const events = buffer.replace(/\r\n/g, "\n").split("\n\n");
  const rest = events.pop() ?? "";
  const data = events
    .map((event) =>
      event
        .split("\n")
        .filter((line) => line.startsWith("data:"))
        .map((line) => line.slice(5).replace(/^ /, ""))
        .join("\n"),
    )
    .filter((item) => item.length > 0);
  return { data, rest };
}
