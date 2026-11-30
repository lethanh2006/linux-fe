## 1. `systemctl is-active nginx shop-api shop-backup.timer cron`

Hỏi một lượt bốn thứ của dự án có đang chạy không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemctl` | Điều khiển systemd, chương trình quản lý dịch vụ | [MR16](/bai/systemd-dich-vu) |
| `is-active` | In `active` nếu unit đang chạy; hỏi nhiều unit thì mỗi unit một dòng, theo đúng thứ tự | [MR16](/bai/systemd-dich-vu) |
| `nginx` | Máy chủ web: nhận request từ trình duyệt, trả trang web, chuyển `/api/` vào API | [MR29](/bai/du-an-may-chu-web) |
| `shop-api` | Dịch vụ API của dự án, tự viết unit file cho nó | [MR16](/bai/systemd-dich-vu), [MR29](/bai/du-an-may-chu-web) |
| `shop-backup.timer` | Timer hẹn giờ sao lưu hằng ngày. Ghi rõ đuôi `.timer` vì đây không phải `.service` | [MR18](/bai/lap-lich-cong-viec), [MR29](/bai/du-an-may-chu-web) |
| `cron` | Dịch vụ chạy việc theo lịch, dùng cho việc tự kiểm tra và khôi phục API | [MR18](/bai/lap-lich-cong-viec) |

**Kết quả:**

```text
active
active
active
active
```

Bốn dòng `active` theo đúng thứ tự: nginx, shop-api, shop-backup.timer, cron. Chạy lệnh này **sau khi khởi động lại máy** để chắc cả bốn tự bật (đã `enable`). Dòng nào ra `inactive` hay `failed` thì xem `systemctl status tên` và `journalctl -u tên` (chặng 10).

**Dự án gồm những gì** ([MR29](/bai/du-an-may-chu-web)):

```minhhoa
Trình duyệt ──80/443──► [ufw] ──► nginx ──┬── /      → /var/www/shop
                                          └── /api/  → 127.0.0.1:3000
                                                       (shop-api)
```

```nho
systemctl is-active a b c → mỗi dịch vụ một dòng: active là đang chạy
```

## 2. `sudo ufw status | head -1`

Hỏi tường lửa có đang bật không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root; xem tường lửa cần quyền quản trị | [Bài 8](/bai/sudo-va-root) |
| `ufw` | Tường lửa đơn giản của Ubuntu (**u**ncomplicated **f**ire**w**all) | [MR27](/bai/bao-mat-may-chu) |
| `status` | Xem tường lửa bật hay tắt, và các luật | [MR27](/bai/bao-mat-may-chu) |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-1` | Chỉ dòng đầu: trạng thái | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
Status: active
```

Bỏ `| head -1` thì thấy cả các luật, ví dụ `OpenSSH ALLOW Anywhere` (cho SSH vào) và `Nginx Full ALLOW Anywhere` (cho cổng 80, 443 vào). Không có luật cho cổng 3000: người ngoài không vào thẳng được API ([MR27](/bai/bao-mat-may-chu), [MR29](/bai/du-an-may-chu-web)).

**Cẩn thận:** bật tường lửa trên máy chủ thuê mà chưa mở SSH là tự khoá mình ở ngoài. Luôn `sudo ufw allow OpenSSH` trước khi `enable` ([MR27](/bai/bao-mat-may-chu)).

```nho
sudo ufw status → tường lửa bật chưa (Status: active), mở những gì
```

## 3. `curl -s localhost/api/health`

Gọi thử API qua nginx, xem nó trả lời "khoẻ" không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `curl` | Gửi yêu cầu HTTP, như trình duyệt chạy trong terminal | [MR24](/bai/kiem-tra-mang) |
| `-s` | Im lặng: không in thanh tiến trình (**s**ilent) | [MR24](/bai/kiem-tra-mang) |
| `localhost/api/health` | Địa chỉ cần gọi: máy này (`localhost`), cổng 80 mặc định, đường dẫn `/api/health`. Không ghi `http://` thì `curl` tự hiểu là HTTP | [MR29](/bai/du-an-may-chu-web) |

**Kết quả:**

```text
{"status": "ok", "host": "lab"}
```

**Request đi qua đâu:**

```minhhoa
curl
  │  gọi localhost, cổng 80
  ▼
nginx       thấy đường dẫn bắt đầu bằng /api/
  │  chuyển tiếp vào 127.0.0.1:3000 (reverse proxy)
  ▼
shop-api    trả về {"status": "ok", ...}
  │  nginx đưa câu trả lời ngược lại cho curl
  ▼
màn hình
```

Kết quả là JSON: `"status": "ok"` là API sống, `"host"` là tên máy chạy API (máy làm dự án tên `lab`). Nhận `502` thay vì JSON nghĩa là nginx chạy nhưng API phía sau chết ([MR29](/bai/du-an-may-chu-web)).

```nho
curl -s localhost/api/health → API có sống không, đi qua nginx
```

## 4. `curl -s -o /dev/null -w "trang chủ: %{http_code}\n" localhost/`

Gọi trang chủ, bỏ nội dung đi, chỉ in mã trạng thái.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `curl` | Gửi yêu cầu HTTP | [MR24](/bai/kiem-tra-mang) |
| `-s` | Im lặng | [MR24](/bai/kiem-tra-mang) |
| `-o` | Ghi nội dung trả về vào file ghi ngay sau (**o**utput), thay vì in ra màn hình | [MR24](/bai/kiem-tra-mang) |
| `/dev/null` | "Thùng rác": ghi gì vào cũng mất. Ở đây là vứt nội dung trang đi | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `-w` | Gọi xong thì in thêm thông tin theo mẫu ghi ngay sau (**w**rite-out) | [MR24](/bai/kiem-tra-mang) |
| `"trang chủ: %{http_code}\n"` | Mẫu: chữ `trang chủ: `, rồi mã trạng thái, rồi xuống dòng | [MR24](/bai/kiem-tra-mang) |
| `%{http_code}` | Chỗ `curl` điền mã trạng thái HTTP của lần gọi | [MR24](/bai/kiem-tra-mang) |
| `\n` | Xuống dòng | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `localhost/` | Trang chủ của máy này | [MR29](/bai/du-an-may-chu-web) |

**Kết quả:**

```text
trang chủ: 200
```

**Vì sao vứt nội dung đi:** chỉ cần biết trang có trả lời đúng không (`200`), không cần đọc cả trang HTML. Cách này hay dùng trong script tự kiểm tra: mã khác `200` là báo lỗi.

```minhhoa
curl ... localhost/
   ├── nội dung trang ──► -o /dev/null ──► mất
   └── mã trạng thái 200
          ──► -w "trang chủ: %{http_code}\n"
          ──► in ra: trang chủ: 200
```

Câu 1 trong [Câu hỏi trong note](/on-tap) giải thích đúng lệnh này, kèm bảng các mã hay gặp.

```nho
curl -s -o /dev/null -w "%{http_code}\n" url → chỉ in mã trạng thái
```

## 5. `sudo ss -tlnp`

Xem các cổng TCP đang mở, kèm chương trình nào giữ cổng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root, để thấy được cả chương trình của tài khoản khác | [Bài 8](/bai/sudo-va-root) |
| `ss` | Xem các kết nối, cổng đang mở (**s**ocket **s**tatistics) | [MR24](/bai/kiem-tra-mang) |
| `-tlnp` | Bốn tuỳ chọn viết gộp: `-t`, `-l`, `-n`, `-p` | [MR24](/bai/kiem-tra-mang) |
| `-t` | Chỉ TCP | [MR24](/bai/kiem-tra-mang) |
| `-l` | Chỉ cổng đang lắng nghe (**l**istening) | [MR24](/bai/kiem-tra-mang) |
| `-n` | In số cổng, không đổi ra tên (**n**umeric) | [MR24](/bai/kiem-tra-mang) |
| `-p` | Kèm chương trình đang giữ cổng (**p**rocess). Cần `sudo` | [MR24](/bai/kiem-tra-mang) |

**Kết quả** (rút gọn):

```text
LISTEN 0      5          127.0.0.1:3000      0.0.0.0:*    users:(("python3",pid=...
LISTEN 0      511          0.0.0.0:80        0.0.0.0:*    users:(("nginx",pid=...
LISTEN 0      4096         0.0.0.0:22        0.0.0.0:*    users:(("sshd",pid=...
```

**Đọc kết quả:**

| Dòng | Nghĩa |
|---|---|
| `127.0.0.1:3000 ... python3` | API (viết bằng Python) chỉ nghe trên `127.0.0.1`: chỉ nginx trên cùng máy gọi được |
| `0.0.0.0:80 ... nginx` | nginx nghe cổng 80 trên mọi card: ai cũng vào được trang web |
| `0.0.0.0:22 ... sshd` | SSH nghe cổng 22: để quản trị máy từ xa |

**Vì sao API nghe `127.0.0.1` chứ không phải `0.0.0.0`:** người ngoài phải đi qua nginx (cửa duy nhất mở ra ngoài), không vào thẳng được API. Vì vậy cũng không cần mở cổng 3000 trên tường lửa ([MR29](/bai/du-an-may-chu-web)).

```nho
sudo ss -tlnp → cổng nào mở, chương trình nào giữ
127.0.0.1:cổng → chỉ trong máy; 0.0.0.0:cổng → mở ra ngoài
```

## Tóm tắt chặng

Năm lệnh này là bài **nghiệm thu**: làm xong dự án, khởi động lại máy, chạy cả khối. Đạt hết là máy chủ đã dựng đúng:

| Lệnh | Kiểm tra gì | Đạt khi |
|---|---|---|
| `systemctl is-active ...` | Các dịch vụ tự chạy sau khi khởi động lại | Bốn dòng `active` |
| `sudo ufw status \| head -1` | Tường lửa bật | `Status: active` |
| `curl -s localhost/api/health` | API sống, đi qua nginx | JSON có `"status": "ok"` |
| `curl ... -w "%{http_code}"` | Trang chủ trả lời | `200` |
| `sudo ss -tlnp` | Đúng cổng mở, API không lộ ra ngoài | API ở `127.0.0.1:3000`, nginx ở `:80` |

Danh sách nghiệm thu đầy đủ (SSH bằng khoá, API chạy bằng tài khoản riêng…) ở cuối [MR29](/bai/du-an-may-chu-web).

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng rất nhiều | `systemctl is-active`, `curl -s -o /dev/null -w "%{http_code}"`, `sudo ss -tlnp` | Ba cách kiểm tra nhanh nhất một máy chủ web: dịch vụ chạy không, web trả lời không, cổng mở đúng không |
| Học kỹ | `ufw status`, `ufw allow` | Bật tường lửa là việc bắt buộc khi đưa máy chủ ra Internet |
| Hiểu ý tưởng | nginx đứng trước, API nghe `127.0.0.1` | Cách bố trí chuẩn của hầu hết máy chủ web |
