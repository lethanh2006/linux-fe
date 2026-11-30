# Học Linux — Frontend

Giao diện web học Linux (Next.js 16, Tailwind 4, SWR). Backend ở repo [linux-be](https://github.com/lethanh2006/linux-be).

Trình duyệt chỉ gọi `/api/*` trên chính web này. Server Next.js chuyển tiếp sang backend theo biến `API_INTERNAL_URL`, nên không cần cấu hình CORS.

## Chạy ở máy mình

Cần chạy backend trước (xem README của linux-be), rồi:

```bash
cp .env.example .env.local   # API_INTERNAL_URL=http://localhost:4001/api
pnpm install
pnpm dev                      # http://localhost:3001
```

Bài học đọc thẳng từ file, nên không có backend vẫn xem được bài. Backend chỉ cần cho phần lưu tiến độ và điểm kiểm tra.

## Các trang

| Đường dẫn | Nội dung |
|---|---|
| `/` | Lộ trình: phần 1 bám video TITV 5–34 (30 bài), phần 2 mở rộng theo LPIC-1; kèm tiến độ và nút học tiếp |
| `/bai/<slug>` | Một bài: giải thích, bảng tách lệnh, thực hành có đáp án ẩn, câu hỏi kiểm tra, đánh dấu đã học |
| `/tra-cuu` | Tìm lệnh đã được giải thích ở bài nào |
| `/tom-tat`, `/tom-tat/<chặng>` | Tóm tắt từng chặng (cả 13 chặng): ý chính, bảng lệnh của từng bài, khối lệnh để chạy thử |
| `/on-tap` | Trả lời các câu hỏi ôn tập; mỗi lệnh tách từng phần, kèm cột "Học ở" dẫn về bài đã dạy |
| `/on-tap/<chặng>` | Khối "Thử nhanh" của chặng (chép từ trang tóm tắt), mỗi lệnh giải thích từng chữ kèm link bài, kết quả thật, ví dụ, khung "Cần nhớ" (`content/on-tap/<chặng>.md`) |
| `/thuat-ngu` | Bộ thuật ngữ: nghĩa ngắn của từng khái niệm và bài dạy nó |
| `/tien-do` | Mã học viên, khôi phục tiến độ từ máy khác, điểm từng bài |
| `/nguon` | Các nguồn dùng để soạn bài và để học thêm |

## Thêm hoặc sửa bài

- Lộ trình (thứ tự chặng, bài, mục thi LPIC-1, số video TITV) nằm ở `src/content/curriculum.ts`.
- Nội dung bài nằm ở `content/lessons/<slug>.md`. Bài chưa có file thì lộ trình ghi "Đang viết".
- Đầu file là frontmatter YAML: `summary`, `minutes`, `commands` (cho trang tra cứu), `quiz` (mỗi câu có `q`, `options`, `answer` tính từ 0, `explain`).
- Thân bài là Markdown. Quy ước:
  - Khối ` ```bash ` là lệnh (tự có dấu nhắc `$` và nút Chép), khối ` ```text ` là kết quả in ra.
  - Mỗi lệnh có bảng `| Phần | Ý nghĩa |` tách từng phần.
  - Đáp án thực hành bọc trong `<details><summary>Xem đáp án</summary> … </details>`.
- `pnpm check` kiểm tra frontmatter, câu hỏi, link `/bai/...` và khối code chưa đóng. `pnpm build` tự chạy bước này.

## Khái niệm và giải thích lệnh tự động

Hai bộ dữ liệu giúp người học hiểu từng chữ, kể cả khi bài dùng tới thứ học ở bài khác:

| File | Dùng để |
|---|---|
| `src/content/glossary.ts` | Bộ thuật ngữ. Đầu mỗi bài tự có mục "Khái niệm trong bài" (khái niệm mới, khái niệm học ở bài sau, khái niệm đã học); lần đầu một thuật ngữ xuất hiện trong bài được gắn link về bài đã dạy nó. `taught` là các bài dạy khái niệm đó |
| `src/content/commands.ts` | Từ điển lệnh, tuỳ chọn, lệnh con và ký hiệu shell (`\|`, `2>&1`, `$( )`...). Dưới mỗi khối ` ```bash `, chữ nào bài chưa giải thích thì tự có một dòng trong bảng `\| Phần \| Ý nghĩa \|`, kèm link bài đã dạy. Mỗi chữ chỉ giải thích một lần trong bài |

`pnpm check` báo lỗi khi một khối lệnh có chữ chưa được giải thích ở đâu cả: giải thích ngay trong bài (bảng `| Phần | Ý nghĩa |` ngay dưới lệnh), hoặc thêm một dòng vào `src/content/commands.ts`. Logic nằm ở `src/lib/glossary.ts` và `src/lib/command-notes.ts` (có test ở `scripts/command-notes.test.mjs`).

## Lệnh

| Lệnh | Làm gì |
|---|---|
| `pnpm dev` | Chạy chế độ phát triển ở cổng 3001 |
| `pnpm build` | Build bản production |
| `pnpm start` | Chạy bản đã build ở cổng 3001 |
| `pnpm lint` | Kiểm tra code bằng ESLint |
| `pnpm test` | Kiểm tra chuyển đổi tiến độ của slug cũ và bộ giải thích lệnh (Node.js 22.6 trở lên) |
| `pnpm check` | Kiểm tra nội dung bài học, thuật ngữ, từ điển lệnh (phần từ điển cần Node.js 22.18 trở lên) |

## Tóm tắt chặng

Mỗi chặng có thể có một file `content/review/<slug-chặng>.md` (slug lấy trong `src/content/curriculum.ts`). Có file thì trang `/tom-tat/<slug>` được tạo, và link "Tóm tắt chặng" hiện ở lộ trình, ở danh sách bài bên trái và ở cuối bài cuối chặng. `pnpm check` kiểm tra tên file, link bài học, bảng và khối code của các file này.

## Trợ lý hỏi đáp

Khung chat góc dưới phải, chỉ hiện khi có `GEMINI_API_KEY`. Lần đầu phải nhập mã truy cập (`CHAT_PASSCODE`); trình duyệt nhớ mã và lịch sử trò chuyện trong localStorage.

- **Tìm nội dung** (`src/lib/chat-search.ts`, `src/lib/chat-knowledge.ts`): các trang được chia thành từng mục theo tiêu đề ## và ###, gồm bài học, tóm tắt chặng, Ôn tập, thuật ngữ và từ điển lệnh. Tìm theo từ khoá (BM25), bỏ dấu tiếng Việt khi so, có tính cặp hai tiếng liền nhau. Nội dung đọc thẳng từ `content/`, nên bài mới tự có mặt sau mỗi lần deploy.
- **Trả lời** (`src/lib/chat-agent.ts`, `src/app/tro-ly/hoi/route.ts`):
  - Câu hỏi được gửi tới Gemini cùng 6 đoạn tìm sẵn.
  - Gemini được tự gọi công cụ `tim_trong_web` thêm tối đa 2 lần rồi mới trả lời.
  - Câu trả lời gửi về từng phần, mỗi dòng một sự kiện JSON. Gemini được dặn trả lời theo kiểu của web: bảng `| Phần | Ý nghĩa |`, khung `nho`, link bài.
- **Mô hình:** dùng `gemini-flash-latest`. Mô hình này lỗi 503/429 hoặc không trả lời trong 10 giây thì chuyển sang `gemini-flash-lite-latest`, và để mô hình chính nghỉ 5 phút.
- **Gói miễn phí của Gemini:** Google có thể dùng câu hỏi để cải thiện sản phẩm. Đừng dán mật khẩu, khoá bí mật vào chatbot.
- **Test:** `scripts/chat-search.test.mjs`.

## Biến môi trường

| Biến | Ý nghĩa |
|---|---|
| `API_INTERNAL_URL` | URL backend, có `/api` ở cuối. Ở máy mình: `http://localhost:4001/api` |
| `GEMINI_API_KEY` | Khoá Gemini API (aistudio.google.com). Không có thì không hiện khung chat |
| `CHAT_PASSCODE` | Mã truy cập trợ lý |
| `GEMINI_MODEL`, `GEMINI_FALLBACK_MODEL` | Không bắt buộc: đổi mô hình chính và mô hình dự phòng |

## Deploy

Vercel project `linux-fe` → https://linux-fe.vercel.app (push lên `master` là tự deploy).

Biến môi trường trên Vercel: `API_INTERNAL_URL=https://linux-be.vercel.app/api`, `GEMINI_API_KEY`, `CHAT_PASSCODE` (Secret, Production).
