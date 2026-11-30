## 1. `sleep 300 &`

Chạy một tiến trình ngồi chờ 300 giây (5 phút) ở chế độ nền, để có cái mà xem và dừng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sleep` | Lệnh đứng chờ một số giây rồi thoát, không làm gì khác. Hay dùng để thử | [MR15](/bai/tien-trinh) |
| `300` | Số giây chờ: 300 giây là 5 phút | [MR15](/bai/tien-trinh) |
| `&` | Chạy ở **nền**: trả lại dấu nhắc ngay, không phải đợi lệnh xong | [MR15](/bai/tien-trinh) |

**Kết quả** (số trên máy bạn sẽ khác):

```text
[1] 191
```

```minhhoa
[1]   191
│     └─ PID: số hiệu của tiến trình, hệ thống dùng để gọi nó
└─ số job: số thứ tự lệnh chạy nền trong terminal này
```

**Có và không có `&`:** gõ `sleep 300` không có `&` thì terminal đứng im 5 phút, không gõ được lệnh khác (bấm `Ctrl+C` để dừng). Có `&` thì vẫn gõ tiếp được trong khi `sleep` chạy ở nền.

```nho
lệnh & → chạy nền, gõ tiếp được ngay; [1] là số job, số sau là PID
```

## 2. `jobs -l`

Xem các lệnh đang chạy nền của terminal này.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `jobs` | Liệt kê các job (lệnh chạy nền) của shell hiện tại | [MR15](/bai/tien-trinh) |
| `-l` | Kèm cả PID (**l**ong) | [MR15](/bai/tien-trinh) |

**Kết quả** (ví dụ):

```text
[1]+   133 Running                 sleep 300 &
```

| Phần | Nghĩa |
|---|---|
| `[1]` | Job số 1 |
| `+` | Job gần nhất; lệnh `fg`, `bg` không ghi số sẽ làm với job này |
| `133` | PID |
| `Running` | Đang chạy. Bị tạm dừng bằng `Ctrl+Z` thì là `Stopped` |
| `sleep 300 &` | Lệnh đã gõ |

**Lưu ý:** `jobs` chỉ thấy job của **terminal đang gõ**. Mở terminal khác thì `jobs` trống; muốn thấy mọi tiến trình của máy thì dùng `ps`, `pgrep` ([MR15](/bai/tien-trinh)).

```nho
jobs -l → các lệnh chạy nền của terminal này, kèm PID
```

## 3. `pgrep -a sleep`

Tìm các tiến trình tên `sleep` trên cả máy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `pgrep` | Tìm tiến trình theo tên, in PID (**p**rocess **grep**) | [MR15](/bai/tien-trinh) |
| `-a` | In kèm cả dòng lệnh đầy đủ, không chỉ PID (**a**ll) | [MR15](/bai/tien-trinh) |
| `sleep` | Tên tiến trình cần tìm | [MR15](/bai/tien-trinh) |

**Kết quả:**

```text
133 sleep 300
```

**Bỏ `-a`** thì chỉ in PID: `133`. `-a` giúp phân biệt khi có nhiều tiến trình cùng tên, ví dụ `sleep 300` với `sleep 301`.

**`jobs` khác `pgrep`:**

| Lệnh | Thấy gì | Dừng bằng |
|---|---|---|
| `jobs` | Job của terminal này, đánh số 1, 2, 3… | `kill %1` |
| `pgrep` | Tiến trình của cả máy, theo PID | `kill PID` |

```nho
pgrep -a tên → PID và dòng lệnh của các tiến trình tên đó
```

## 4. `kill %1`

Dừng job số 1 (lệnh `sleep 300`).

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `kill` | Gửi tín hiệu cho tiến trình. Mặc định gửi SIGTERM: lịch sự yêu cầu dừng, cho tiến trình dọn dẹp trước khi thoát | [MR15](/bai/tien-trinh) |
| `%1` | Job số 1 của terminal này. `%` đứng trước là số job; không có `%` thì là PID | [MR15](/bai/tien-trinh) |

**Kết quả:** lệnh không in gì ngay. Lần gõ lệnh tiếp theo, bash báo job đã kết thúc:

```text
[1]+  Terminated              sleep 300
```

`pgrep -a sleep` lúc này không in gì: không còn tiến trình `sleep` nào.

**`kill %1` và `kill 133` cùng dừng một tiến trình:** một cách gọi theo số job, một cách gọi theo PID. Tiến trình không chịu dừng thì dùng `kill -9 PID` (SIGKILL: buộc chết ngay, không kịp dọn dẹp) ([MR15](/bai/tien-trinh)).

```nho
kill %1   → dừng job số 1
kill PID  → dừng tiến trình theo PID
kill -9   → buộc chết ngay, dùng khi kill thường không được
```

## 5. `ps -eo pid,user,%mem,cmd --sort=-%mem | head -5`

Tìm 4 tiến trình tốn RAM nhất máy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ps` | Xem các tiến trình đang chạy (**p**rocess **s**tatus) | [MR15](/bai/tien-trinh) |
| `-eo` | Hai tuỳ chọn viết gộp: `-e` và `-o` | [MR15](/bai/tien-trinh) |
| `-e` | Mọi tiến trình của cả máy (**e**very) | [MR15](/bai/tien-trinh) |
| `-o` | Chỉ in các cột ghi ngay sau (**o**utput) | [MR15](/bai/tien-trinh) |
| `pid,user,%mem,cmd` | Các cột cần in, ngăn bằng dấu phẩy, không có dấu cách: số tiến trình, tài khoản chạy nó, phần trăm RAM, lệnh đầy đủ | [MR15](/bai/tien-trinh) |
| `--sort=-%mem` | Sắp theo cột `%mem`; dấu `-` là giảm dần, lớn nhất lên đầu | [MR15](/bai/tien-trinh) |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-5` | 5 dòng đầu: 1 dòng tiêu đề và 4 tiến trình tốn RAM nhất | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ trên máy thử rất ít tiến trình; máy có giao diện sẽ thấy trình duyệt, giao diện đồ hoạ đứng đầu):

```text
    PID USER     %MEM CMD
     59 root      0.1 /usr/bin/python3 /usr/bin/networkd-dispatcher --run-startup-triggers
     21 root      0.0 /usr/lib/systemd/systemd-journald
     45 systemd+  0.0 /usr/lib/systemd/systemd-resolved
      1 root      0.0 /sbin/init
```

**Đọc các cột:**

| Cột | Nghĩa |
|---|---|
| `PID` | Số tiến trình. PID 1 luôn là chương trình khởi động đầu tiên (systemd, gọi qua `/sbin/init`) |
| `USER` | Tài khoản chạy tiến trình. `systemd+` là tên dài bị cắt bớt |
| `%MEM` | Phần trăm RAM đang dùng |
| `CMD` | Lệnh đầy đủ đã chạy tiến trình |

**Vì sao `head -5` chứ không phải `-4`:** dòng đầu là tiêu đề cột, nên 5 dòng = tiêu đề + 4 tiến trình.

```nho
ps -eo cột,cột --sort=-%mem | head → tiến trình tốn RAM nhất
```

## 6. `systemctl status cron --no-pager | head -5`

Xem dịch vụ `cron` (dịch vụ chạy việc theo lịch hẹn) có đang chạy không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemctl` | Lệnh gửi yêu cầu cho systemd, chương trình quản lý dịch vụ: bật, tắt, xem trạng thái | [MR16](/bai/systemd-dich-vu) |
| `status` | Xem trạng thái: đang chạy không, PID, vài dòng log cuối | [MR16](/bai/systemd-dich-vu) |
| `cron` | Tên dịch vụ (unit `cron.service`; được viết tắt, bỏ `.service`) | [MR16](/bai/systemd-dich-vu), [MR18](/bai/lap-lich-cong-viec) |
| `--no-pager` | In thẳng ra màn hình, không mở trình xem từng trang (`less`) | [MR17](/bai/nhat-ky-he-thong) |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-5` | 5 dòng đầu: phần quan trọng nhất | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ):

```text
● cron.service - Regular background program processing daemon
     Loaded: loaded (/usr/lib/systemd/system/cron.service; enabled; preset: enabled)
     Active: active (running) since Mon 2026-11-30 14:48:52 UTC; 15s ago
       Docs: man:cron(8)
   Main PID: 56 (cron)
```

**Đọc từng dòng** ([MR16](/bai/systemd-dich-vu)):

| Dòng | Nghĩa |
|---|---|
| `● cron.service - ...` | Tên unit và mô tả. Chấm tròn xanh là đang chạy, đỏ là lỗi |
| `Loaded: ... enabled` | Đã đọc được unit file; `enabled` là tự bật khi khởi động máy |
| `Active: active (running) since ...` | **Đang chạy**, từ lúc nào. Lỗi thì ghi `failed` |
| `Docs` | Tài liệu: `man cron` |
| `Main PID: 56 (cron)` | PID của tiến trình chính |

Dòng cần nhìn nhất là `Active`.

```nho
systemctl status tên → dịch vụ chạy không (Active), có tự bật không (enabled)
```

## 7. `systemctl is-enabled cron`

Hỏi gọn: dịch vụ `cron` có tự bật khi khởi động máy không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemctl` | Điều khiển systemd | [MR16](/bai/systemd-dich-vu) |
| `is-enabled` | In `enabled` nếu dịch vụ tự bật khi khởi động máy, `disabled` nếu không | [MR16](/bai/systemd-dich-vu) |
| `cron` | Tên dịch vụ | [MR16](/bai/systemd-dich-vu) |

**Kết quả:**

```text
enabled
```

**`is-enabled` khác `is-active`** ([MR16](/bai/systemd-dich-vu)):

| Lệnh | Hỏi | Đổi bằng |
|---|---|---|
| `systemctl is-enabled cron` | Có tự bật **lúc khởi động máy** không? | `enable`, `disable` |
| `systemctl is-active cron` | **Bây giờ** có đang chạy không? | `start`, `stop` |

Một dịch vụ có thể `enabled` mà đang không chạy (bị ai đó `stop`), hoặc đang chạy mà `disabled` (khởi động lại máy là tắt).

```nho
is-enabled → lúc khởi động có tự bật không
is-active  → bây giờ có đang chạy không
```

## 8. `systemctl --failed`

Liệt kê các dịch vụ đang bị lỗi.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemctl` | Điều khiển systemd | [MR16](/bai/systemd-dich-vu) |
| `--failed` | Chỉ liệt kê các unit ở trạng thái lỗi (`failed`) | [MR16](/bai/systemd-dich-vu) |

**Kết quả** khi không có lỗi:

```text
  UNIT LOAD ACTIVE SUB DESCRIPTION

0 loaded units listed.
```

`0 loaded units listed.` là tốt: không có dịch vụ nào lỗi. Khi có lỗi, mỗi dịch vụ lỗi một dòng có chấm `●`, ví dụ `● hong.service loaded failed failed ...` ([MR16](/bai/systemd-dich-vu)). Tiếp theo xem vì sao lỗi bằng `systemctl status tên` và `journalctl -u tên`.

```nho
systemctl --failed → dịch vụ nào đang lỗi; 0 units là tốt
```

## 9. `sudo journalctl -u cron -n 5 --no-pager`

Đọc 5 dòng nhật ký (log) cuối cùng của dịch vụ `cron`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root, để đọc được nhật ký hệ thống đầy đủ | [Bài 8](/bai/sudo-va-root) |
| `journalctl` | Đọc nhật ký hệ thống do systemd thu thập (journal) | [MR17](/bai/nhat-ky-he-thong) |
| `-u` | Chỉ lấy nhật ký của một unit (**u**nit) ghi ngay sau | [MR17](/bai/nhat-ky-he-thong) |
| `cron` | Unit cần xem | [MR17](/bai/nhat-ky-he-thong) |
| `-n` | Chỉ in số dòng cuối ghi ngay sau (**n**umber) | [MR17](/bai/nhat-ky-he-thong) |
| `5` | 5 dòng | [MR17](/bai/nhat-ky-he-thong) |
| `--no-pager` | In thẳng ra màn hình, không mở `less` | [MR17](/bai/nhat-ky-he-thong) |

**Kết quả** (ví dụ, vừa khởi động máy thử):

```text
Nov 30 14:48:52 9786924001e3 systemd[1]: Started cron.service - Regular background program processing daemon.
Nov 30 14:48:52 9786924001e3 (cron)[56]: cron.service: Referenced but unset environment variable evaluates to an empty string: EXTRA_OPTS
Nov 30 14:48:52 9786924001e3 cron[56]: (CRON) INFO (pidfile fd = 3)
Nov 30 14:48:52 9786924001e3 cron[56]: (CRON) INFO (Running @reboot jobs)
```

**Đọc một dòng:**

```minhhoa
Nov 30 14:48:52  9786924001e3  cron[56]:  (CRON) INFO (pidfile fd = 3)
│                │              │          └─ nội dung
│                │              └─ chương trình ghi dòng này [PID]
│                └─ tên máy (máy thử có tên lạ như vậy)
└─ ngày giờ
```

Chỉ có 4 dòng vì dịch vụ vừa chạy, nhật ký chưa có gì nhiều. Dòng `Referenced but unset environment variable` chỉ là cảnh báo nhỏ của gói cron, không phải lỗi.

**Đổi tuỳ chọn:** `-f` thay cho `-n 5` thì đứng chờ và in dòng mới liên tục (bấm `Ctrl+C` để thoát), giống `tail -f` ([MR17](/bai/nhat-ky-he-thong)).

```nho
journalctl -u dịch-vụ -n N → N dòng log cuối của một dịch vụ
journalctl -u dịch-vụ -f   → theo dõi log mới liên tục
```

## 10. `crontab -l`

Xem các việc bạn đã hẹn giờ chạy bằng cron.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `crontab` | Xem, sửa bảng hẹn giờ (crontab) của tài khoản đang dùng | [MR18](/bai/lap-lich-cong-viec) |
| `-l` | Chỉ in ra, không sửa (**l**ist). `crontab -e` để sửa | [MR18](/bai/lap-lich-cong-viec) |

**Kết quả** khi chưa hẹn việc nào:

```text
no crontab for hocvien
```

**Khi đã có**, mỗi dòng một việc ([MR18](/bai/lap-lich-cong-viec)):

```minhhoa
30 2 * * * /opt/scripts/backup.sh >> /var/log/backup.log 2>&1
│  │ │ │ │ └─ lệnh cần chạy
│  │ │ │ └─ thứ trong tuần (0–7; 0 và 7 là Chủ nhật)
│  │ │ └─ tháng
│  │ └─ ngày trong tháng
│  └─ giờ (2 giờ sáng)
└─ phút (30)
```

`*` nghĩa là "mọi": dòng trên chạy lúc 2:30 sáng **mỗi ngày**.

```nho
crontab -l → việc đã hẹn; crontab -e → sửa
phút giờ ngày tháng thứ lệnh
```

## 11. `ls /etc/cron.d`

Xem các việc hẹn giờ do phần mềm cài vào (không phải của riêng bạn).

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `/etc/cron.d` | Thư mục chứa các file crontab của hệ thống, thường do các gói phần mềm thêm vào | [MR18](/bai/lap-lich-cong-viec) |

**Kết quả** (ví dụ):

```text
e2scrub_all
```

Máy của bạn có thể có nhiều file hơn, tuỳ phần mềm đã cài. File trong `/etc/cron.d` có thêm một cột **tên tài khoản** chạy lệnh, đứng giữa thời gian và lệnh ([MR18](/bai/lap-lich-cong-viec)).

```nho
crontab -l   → việc hẹn của tôi
/etc/cron.d  → việc hẹn của hệ thống, phần mềm
```

## 12. `systemctl list-timers --no-pager | head -5`

Xem các việc hẹn giờ kiểu systemd (timer): lần chạy tới là khi nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemctl` | Điều khiển systemd | [MR16](/bai/systemd-dich-vu) |
| `list-timers` | Liệt kê các timer: lần chạy tới, lần chạy trước | [MR18](/bai/lap-lich-cong-viec) |
| `--no-pager` | In thẳng ra màn hình | [MR17](/bai/nhat-ky-he-thong) |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-5` | 1 dòng tiêu đề và 4 timer gần nhất | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ):

```text
NEXT                            LEFT LAST PASSED UNIT                         ACTIVATES
Mon 2026-11-30 15:03:51 UTC    14min -         - systemd-tmpfiles-clean.timer systemd-tmpfiles-clean.service
Mon 2026-11-30 18:22:28 UTC 3h 33min -         - apt-daily.timer              apt-daily.service
Mon 2026-11-30 22:54:30 UTC       8h -         - motd-news.timer              motd-news.service
Tue 2026-12-01 00:00:00 UTC       9h -         - dpkg-db-backup.timer         dpkg-db-backup.service
```

| Cột | Nghĩa |
|---|---|
| `NEXT`, `LEFT` | Lần chạy tới lúc nào, còn bao lâu |
| `LAST`, `PASSED` | Lần chạy trước, cách đây bao lâu (`-` là chưa chạy lần nào) |
| `UNIT` | Tên timer |
| `ACTIVATES` | Dịch vụ sẽ được chạy khi tới giờ |

Ví dụ `apt-daily.timer` mỗi ngày chạy `apt-daily.service` để tải danh sách gói mới.

**cron hay timer:** cả hai đều hẹn giờ chạy việc. cron viết một dòng là xong; timer của systemd viết dài hơn nhưng có log trong `journalctl`, và chạy bù được lần bị lỡ khi máy tắt đúng giờ hẹn (đặt `Persistent=true`) ([MR18](/bai/lap-lich-cong-viec)).

```nho
systemctl list-timers → các timer của systemd, lần chạy tới là khi nào
```

## 13. `systemd-analyze calendar "*-*-* 02:30:00"`

Kiểm tra cách viết lịch của timer: lịch "2:30 sáng mỗi ngày" lần tới chạy lúc nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemd-analyze` | Công cụ phân tích của systemd: thời gian khởi động, kiểm tra cách viết lịch… | [Bài 24](/bai/khoi-dong-he-thong), [MR18](/bai/lap-lich-cong-viec) |
| `calendar` | Đọc một biểu thức lịch và tính lần chạy tới | [MR18](/bai/lap-lich-cong-viec) |
| `"*-*-* 02:30:00"` | Lịch: năm-tháng-ngày giờ:phút:giây. `*` là "mọi", nên là 02:30:00 mọi ngày. Để trong nháy vì có dấu cách và dấu `*` | [MR18](/bai/lap-lich-cong-viec) |

**Kết quả** (ví dụ):

```text
Normalized form: *-*-* 02:30:00
    Next elapse: Tue 2026-12-01 02:30:00 UTC
       From now: 11h left
```

| Dòng | Nghĩa |
|---|---|
| `Normalized form` | Lịch viết lại theo dạng chuẩn. Ra được dòng này là viết đúng cú pháp |
| `Next elapse` | Lần chạy tới |
| `From now` | Còn bao lâu |

**Cách viết lịch của timer** ([MR18](/bai/lap-lich-cong-viec)):

```minhhoa
*-*-*      02:30:00
│ │ │      └─ giờ:phút:giây
│ │ └─ ngày
│ └─ tháng
└─ năm         (* là mọi năm, mọi tháng, mọi ngày)
```

Chạy lệnh này trước khi viết lịch vào file timer, để chắc lịch đúng ý. Viết tắt như `daily` (mỗi ngày lúc 0 giờ) cũng được.

```nho
systemd-analyze calendar "lịch" → lịch này lần tới chạy lúc nào
```

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `lệnh &`, `jobs -l`, `kill %1` | Chạy nền, xem job, dừng job |
| `pgrep -a tên`, `kill PID` | Tìm tiến trình theo tên, dừng theo PID |
| `ps -eo ... --sort=-%mem \| head` | Tiến trình tốn RAM nhất |
| `systemctl status tên` | Dịch vụ chạy không, có tự bật không |
| `systemctl is-enabled`, `is-active` | Lúc khởi động có bật không; bây giờ có chạy không |
| `systemctl --failed` | Dịch vụ nào lỗi |
| `journalctl -u tên -n N` | Log của một dịch vụ |
| `crontab -l`, `crontab -e`, `/etc/cron.d` | Việc hẹn giờ bằng cron |
| `systemctl list-timers`, `systemd-analyze calendar` | Việc hẹn giờ bằng timer, thử cách viết lịch |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng rất nhiều | `systemctl status`, `start`, `stop`, `restart`, `enable`; `journalctl -u ... -n`, `-f` | Cài và chạy dịch vụ (web, database) là việc chính trên máy chủ; dịch vụ lỗi thì đọc log |
| Học kỹ | `ps`, `pgrep`, `kill`, `crontab -l`, `crontab -e` | Tìm và dừng chương trình bị treo; hẹn giờ sao lưu |
| Biết là đủ | `jobs`, `&`, `systemctl list-timers`, `systemd-analyze calendar`, `/etc/cron.d` | Dùng khi cần; nhớ mỗi lệnh trả lời câu hỏi gì |
