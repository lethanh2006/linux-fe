## 1. `date`

Xem ngày giờ hiện tại của máy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `date` | Lệnh in ngày giờ hiện tại. Không có tuỳ chọn thì in đủ thứ, ngày, giờ, múi giờ, năm | [Bài 22](/bai/ngay-gio-he-thong) |

**Kết quả** (ví dụ, chạy lúc 19:52 ngày 27/11/2026):

```text
Fri Nov 27 19:52:41 +07 2026
```

**Đọc kết quả:**

```minhhoa
Fri   Nov   27    19:52:41    +07                        2026
│     │     │     │           └─ múi giờ: UTC + 7 tiếng   └─ năm
│     │     │     └─ giờ:phút:giây
│     │     └─ ngày
│     └─ tháng (November: tháng 11)
└─ thứ (Friday: thứ Sáu)
```

`+07` là giờ Việt Nam: sớm hơn giờ quốc tế UTC 7 tiếng.

```nho
date → bây giờ là mấy giờ, ngày nào?
```

## 2. `date +%d/%m/%Y`

In ngày theo kiểu Việt Nam: ngày/tháng/năm.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `date` | In ngày giờ | [Bài 22](/bai/ngay-gio-he-thong) |
| `+%d/%m/%Y` | Định dạng tự chọn. Phải bắt đầu bằng dấu `+`; chữ có `%` đứng trước được thay bằng giá trị, chữ khác in nguyên | [Bài 22](/bai/ngay-gio-he-thong) |
| `%d` | Ngày, 2 chữ số (01–31) | [Bài 22](/bai/ngay-gio-he-thong) |
| `%m` | Tháng, 2 chữ số (01–12) | [Bài 22](/bai/ngay-gio-he-thong) |
| `%Y` | Năm, 4 chữ số | [Bài 22](/bai/ngay-gio-he-thong) |
| `/` | Ký tự thường, in nguyên | |

**Kết quả** (ví dụ):

```text
27/11/2026
```

**Vì sao:**

```minhhoa
+   %d   /   %m   /   %Y
    27   /   11   /   2026
```

**Các mã hay dùng** ([Bài 22](/bai/ngay-gio-he-thong)):

| Mã | Nghĩa | Ví dụ |
|---|---|---|
| `%Y` | Năm 4 chữ số | `2026` |
| `%m` | Tháng | `11` |
| `%d` | Ngày | `27` |
| `%H`, `%M`, `%S` | Giờ (00–23), phút, giây | `19`, `52`, `41` |
| `%A` | Tên thứ | `Friday` |
| `%F` | Viết tắt của `%Y-%m-%d` | `2026-11-27` |

**Lưu ý:** thiếu dấu `+` thì `date` tưởng đây là một ngày cần đọc và báo lỗi:

```text
date: invalid date ‘%d/%m/%Y’
```

```nho
date +%d/%m/%Y → in ngày theo mẫu tự chọn; mẫu luôn bắt đầu bằng +
```

## 3. `date -d "next monday" +%A`

Hỏi thứ Hai tới là thứ mấy, chỉ in tên thứ.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `date` | In ngày giờ | [Bài 22](/bai/ngay-gio-he-thong) |
| `-d` | Tính một ngày khác thay vì hôm nay (**d**ate) | [Bài 22](/bai/ngay-gio-he-thong) |
| `"next monday"` | Ngày cần tính: thứ Hai tới, viết bằng tiếng Anh. Để trong nháy vì có dấu cách | [Bài 7](/bai/terminal-va-cu-phap), [Bài 22](/bai/ngay-gio-he-thong) |
| `+%A` | Chỉ in tên thứ | [Bài 22](/bai/ngay-gio-he-thong) |

**Kết quả:**

```text
Monday
```

Lệnh này chỉ **tính** rồi in, đồng hồ của máy không đổi. Đổi `+%A` thành `+%d/%m/%Y` để biết thứ Hai tới là ngày bao nhiêu.

**`-d` hiểu nhiều cách viết tiếng Anh** ([Bài 22](/bai/ngay-gio-he-thong)): `tomorrow` (ngày mai), `yesterday` (hôm qua), `3 days ago` (3 ngày trước), `next week` (tuần sau), hoặc một ngày cụ thể như `2026-12-31`. Hay dùng để đặt tên file sao lưu theo ngày hôm qua, tính hạn chót.

```nho
date -d "chuỗi ngày" → tính ngày khác, không đổi giờ máy
```

## 4. `timedatectl`

Xem giờ, múi giờ và trạng thái tự đồng bộ giờ.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `timedatectl` | Xem và chỉnh giờ, múi giờ, đồng bộ giờ qua mạng. Không kèm gì thì chỉ xem | [Bài 22](/bai/ngay-gio-he-thong) |

**Kết quả** (ví dụ):

```text
               Local time: Fri 2026-11-27 19:52:41 +07
           Universal time: Fri 2026-11-27 12:52:41 UTC
                 RTC time: Fri 2026-11-27 12:52:41
                Time zone: Asia/Ho_Chi_Minh (+07, +0700)
System clock synchronized: yes
              NTP service: active
          RTC in local TZ: no
```

**Đọc từng dòng** ([Bài 22](/bai/ngay-gio-he-thong)):

| Dòng | Nghĩa |
|---|---|
| `Local time` | Giờ địa phương theo múi giờ của máy |
| `Universal time` | Giờ UTC (giờ quốc tế). Giờ Việt Nam = UTC + 7, nên 19:52 ở trên ứng với 12:52 UTC |
| `RTC time` | Giờ của đồng hồ phần cứng trên bo mạch chủ, chạy cả khi tắt máy |
| `Time zone` | Múi giờ đang đặt: `Asia/Ho_Chi_Minh` |
| `System clock synchronized: yes` | Đồng hồ đã khớp với máy chủ giờ trên mạng |
| `NTP service: active` | Đang bật tự đồng bộ giờ qua mạng (NTP) |
| `RTC in local TZ: no` | Đồng hồ phần cứng giữ giờ UTC, chuẩn trên Linux |

Giờ sai làm hỏng nhiều thứ: log ghi sai giờ, lịch chạy việc chạy nhầm giờ, trang web HTTPS báo lỗi chứng chỉ. Thấy giờ sai thì kiểm tra `Time zone` và `NTP service` đầu tiên.

```nho
timedatectl → múi giờ gì? giờ có tự đồng bộ qua mạng không?
```

## 5. `uname -a`

In mọi thông tin về kernel và máy trên một dòng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `uname` | In thông tin hệ thống (**u**nix **name**) | [Bài 5](/bai/cau-truc-he-dieu-hanh), [Bài 25](/bai/thong-tin-he-thong) |
| `-a` | In tất cả (**a**ll) | [Bài 25](/bai/thong-tin-he-thong) |

**Kết quả** (ví dụ):

```text
Linux ubuntu 6.8.0-147-generic #147-Ubuntu SMP PREEMPT_DYNAMIC Thu Sep 24 11:33:16 UTC 2026 x86_64 x86_64 x86_64 GNU/Linux
```

**Đọc các phần chính** ([Bài 25](/bai/thong-tin-he-thong)):

| Phần | Nghĩa |
|---|---|
| `Linux` | Tên kernel, giống `uname` không có tuỳ chọn |
| `ubuntu` | Tên máy (hostname) |
| `6.8.0-147-generic` | Phiên bản kernel, giống `uname -r` |
| `#147-Ubuntu SMP ... 2026` | Bản dựng kernel và ngày dựng |
| `x86_64` | Kiến trúc CPU: x86 64-bit. Máy ARM in `aarch64` |
| `GNU/Linux` | Hệ điều hành |

```nho
uname -a → toàn bộ thông tin kernel trên một dòng
uname -r → chỉ phiên bản kernel
```

## 6. `free -h`

Xem RAM: tổng bao nhiêu, đang dùng bao nhiêu, còn dùng được bao nhiêu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `free` | Xem RAM đã dùng, còn trống | [Bài 25](/bai/thong-tin-he-thong) |
| `-h` | Đơn vị dễ đọc (**h**uman): `Gi`, `Mi`, `Ki` thay vì số KB dài | [Bài 25](/bai/thong-tin-he-thong) |

**Kết quả** (ví dụ, máy 2 GB RAM):

```text
               total        used        free      shared  buff/cache   available
Mem:           1.9Gi       313Mi       1.4Gi       980Ki       369Mi       1.6Gi
Swap:             0B          0B          0B
```

**Đọc các cột** ([Bài 25](/bai/thong-tin-he-thong)):

| Cột | Nghĩa |
|---|---|
| `total` | Tổng RAM |
| `used` | Chương trình đang dùng |
| `free` | Hoàn toàn trống |
| `buff/cache` | Linux mượn RAM trống làm bộ đệm đọc ổ đĩa cho nhanh; trả lại ngay khi chương trình cần |
| `available` | RAM **thật sự dùng được** cho chương trình mới. Nhìn cột này |
| `Swap` | Vùng trên ổ đĩa dùng tạm khi hết RAM. Máy này không có swap nên toàn số 0 |

**Lưu ý:** `free` nhỏ chưa chắc là thiếu RAM, vì Linux luôn tận dụng RAM trống làm bộ đệm (`buff/cache`). Cột `available` mới cho biết còn bao nhiêu RAM để chạy thêm chương trình.

```nho
free -h → còn bao nhiêu RAM? nhìn cột available
```

## 7. `df -h /`

Xem ổ chứa thư mục gốc `/` còn trống bao nhiêu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `df` | Xem dung lượng các ổ đang gắn: tổng, đã dùng, còn trống (**d**isk **f**ree) | [Bài 25](/bai/thong-tin-he-thong) |
| `-h` | Đơn vị dễ đọc: `G`, `M`, `K` (**h**uman) | [Bài 25](/bai/thong-tin-he-thong) |
| `/` | Chỉ xem ổ chứa thư mục gốc. Không ghi thì `df` liệt kê mọi ổ | [Bài 6](/bai/cay-thu-muc) |

**Kết quả** (ví dụ):

```text
Filesystem      Size  Used Avail Use% Mounted on
/dev/vda1        11G  1.7G  9.0G  16% /
```

**Đọc các cột** ([Bài 25](/bai/thong-tin-he-thong)):

| Cột | Nghĩa |
|---|---|
| `Filesystem` | Phân vùng chứa dữ liệu, ở đây là `/dev/vda1` |
| `Size`, `Used`, `Avail` | Tổng, đã dùng, còn trống |
| `Use%` | Phần trăm đã dùng. Gần 100% là phải dọn |
| `Mounted on` | Phân vùng này gắn vào thư mục nào trong cây thư mục |

Ổ đầy 100% thì chương trình không ghi được file, dịch vụ có thể ngừng chạy. Đây là lệnh đầu tiên cần chạy khi máy chủ báo lỗi lạ.

```nho
df -h → ổ đĩa còn trống bao nhiêu? nhìn cột Use%
```

## 8. `du -sh ~`

Xem thư mục nhà của bạn chiếm bao nhiêu chỗ.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `du` | Xem file, thư mục chiếm bao nhiêu chỗ trên đĩa (**d**isk **u**sage) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-sh` | Hai tuỳ chọn viết gộp: `-s` và `-h` | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-s` | Chỉ in một con số tổng (**s**ummary) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-h` | Đơn vị dễ đọc (**h**uman) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~` | Thư mục nhà | [Bài 9](/bai/pwd-va-cd) |

**Kết quả** (ví dụ, tài khoản mới chỉ có các thư mục thực hành):

```text
76K	/home/hocvien
```

**Xem thư mục con nào nặng:** dùng `*` để `du` tính riêng từng thư mục ([Bài 11](/bai/ky-tu-dai-dien)):

```bash
du -sh ~/thuchanh/*
```

```text
12K	/home/hocvien/thuchanh/tomtat2
12K	/home/hocvien/thuchanh/tomtat3
32K	/home/hocvien/thuchanh/tomtat4
```

**`df` khác `du`:**

| Lệnh | Trả lời câu hỏi |
|---|---|
| `df -h` | Cả **ổ đĩa** còn trống bao nhiêu? |
| `du -sh thư-mục` | Một **thư mục** chiếm bao nhiêu? |

Khi ổ đầy: chạy `df -h` để biết ổ nào đầy, rồi `du -sh` từng thư mục để tìm ra thứ chiếm chỗ.

```nho
df → cả ổ còn trống bao nhiêu
du → một thư mục nặng bao nhiêu
```

## 9. `systemctl get-default`

Xem máy khởi động vào chế độ nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemctl` | Lệnh điều khiển systemd, chương trình chạy đầu tiên khi máy khởi động và quản lý các dịch vụ | [Bài 24](/bai/khoi-dong-he-thong), [MR16](/bai/systemd-dich-vu) |
| `get-default` | Xem chế độ khởi động mặc định (target) | [Bài 24](/bai/khoi-dong-he-thong) |

**Kết quả:**

```text
graphical.target
```

**Hai chế độ cần nhớ** ([Bài 24](/bai/khoi-dong-he-thong)):

| Target | Nghĩa | Run level cũ |
|---|---|---|
| `multi-user.target` | Đủ dịch vụ, mạng, nhiều người dùng, **chỉ dòng lệnh**. Máy chủ dùng chế độ này | 3 |
| `graphical.target` | Như trên, **cộng giao diện đồ hoạ**. Máy để bàn dùng chế độ này | 5 |

Đổi chế độ mặc định bằng `sudo systemctl set-default multi-user.target`; có tác dụng từ lần khởi động sau ([Bài 24](/bai/khoi-dong-he-thong)).

```nho
systemctl get-default → máy khởi động vào chế độ nào (target)?
```

## 10. `runlevel`

Xem run level: cách gọi chế độ chạy kiểu cũ, bằng con số.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `runlevel` | In hai số: run level trước đó và run level hiện tại | [Bài 24](/bai/khoi-dong-he-thong) |

**Kết quả:**

```text
N 5
```

**Đọc kết quả:**

```minhhoa
N    5
│    └─ hiện tại: 5, chế độ đồ hoạ (graphical.target)
└─ trước đó: N là "không có", từ lúc khởi động chưa đổi lần nào
```

**Các run level** ([Bài 24](/bai/khoi-dong-he-thong)):

| Số | Nghĩa | Target tương ứng |
|---|---|---|
| 0 | Tắt máy | `poweroff.target` |
| 1 | Chế độ cứu hộ, chỉ root | `rescue.target` |
| 3 | Dòng lệnh, nhiều người dùng | `multi-user.target` |
| 5 | Giao diện đồ hoạ | `graphical.target` |
| 6 | Khởi động lại | `reboot.target` |

```nho
runlevel → N 5: trước đó chưa đổi, đang ở chế độ đồ hoạ
```

## 11. `sudo shutdown -r +30 "Thu hen gio"`

Hẹn 30 phút nữa khởi động lại máy, kèm lời nhắn cho người đang dùng. Lệnh chỉ **hẹn**, máy chưa khởi động lại ngay.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy lệnh phía sau bằng quyền root. Tắt, khởi động lại máy là việc của người quản trị | [Bài 8](/bai/sudo-va-root) |
| `shutdown` | Tắt máy, khởi động lại, hoặc hẹn giờ làm việc đó | [Bài 23](/bai/tat-va-khoi-dong-lai) |
| `-r` | Khởi động lại (**r**eboot) thay vì tắt | [Bài 23](/bai/tat-va-khoi-dong-lai) |
| `+30` | Sau 30 phút nữa | [Bài 23](/bai/tat-va-khoi-dong-lai) |
| `"Thu hen gio"` | Lời nhắn hiện lên terminal của mọi người đang đăng nhập, để họ kịp lưu việc | [Bài 23](/bai/tat-va-khoi-dong-lai) |

**Kết quả** (ví dụ):

```text
Reboot scheduled for Mon 2026-11-30 15:02:23 UTC, use 'shutdown -c' to cancel.
```

Máy báo giờ sẽ khởi động lại và nhắc cách huỷ: `shutdown -c`.

**Cách ghi thời gian** ([Bài 23](/bai/tat-va-khoi-dong-lai)):

| Viết | Nghĩa |
|---|---|
| `now` | Ngay bây giờ |
| `+30` | Sau 30 phút |
| `18:00` | Đúng 18 giờ |

**Thay `-r` bằng `-h`** thì tắt hẳn máy (**h**alt) thay vì khởi động lại.

```nho
shutdown -r +30 → 30 phút nữa khởi động lại
shutdown -h now → tắt máy ngay
```

## 12. `sudo shutdown -c`

Huỷ lịch hẹn ở lệnh 11. Phải chạy ngay sau lệnh 11, không thì máy sẽ khởi động lại thật.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root | [Bài 8](/bai/sudo-va-root) |
| `shutdown` | Tắt, khởi động lại, hẹn giờ | [Bài 23](/bai/tat-va-khoi-dong-lai) |
| `-c` | Huỷ lịch tắt hoặc khởi động lại đang chờ (**c**ancel) | [Bài 23](/bai/tat-va-khoi-dong-lai) |

Lịch hẹn bị huỷ, máy không khởi động lại nữa.

```nho
shutdown -c → huỷ lịch tắt, khởi động lại đang chờ
```

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `date`, `date +%d/%m/%Y` | Xem ngày giờ, in theo mẫu |
| `date -d "next monday"` | Tính một ngày khác |
| `timedatectl` | Múi giờ, đồng bộ giờ |
| `uname -a` | Thông tin kernel, tên máy, kiến trúc |
| `free -h` | RAM, nhìn cột `available` |
| `df -h` | Ổ đĩa còn trống, nhìn cột `Use%` |
| `du -sh thư-mục` | Thư mục nặng bao nhiêu |
| `systemctl get-default`, `runlevel` | Chế độ khởi động |
| `sudo shutdown -r +30`, `sudo shutdown -c` | Hẹn khởi động lại, huỷ lịch |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng nhiều | `df -h`, `du -sh`, `free -h` | Máy chủ chậm hay lỗi lạ, việc đầu tiên là xem ổ đĩa và RAM |
| Học kỹ | `date`, `timedatectl` | Kiểm tra giờ khi đọc log, khi hẹn giờ chạy việc |
| Biết là đủ | `uname -a`, `runlevel`, `systemctl get-default` | Thỉnh thoảng mới cần xem |
| Biết, nhưng cẩn thận | `shutdown` | Chạy nhầm trên máy chủ thật là mọi người mất kết nối |
