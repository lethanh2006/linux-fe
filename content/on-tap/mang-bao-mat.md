## 1. `ip -br a`

Xem mỗi card mạng đang bật hay tắt, có địa chỉ IP gì. Giải thích kỹ ở [Thử nhanh chặng 7](/on-tap/mang).

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng | [Bài 33](/bai/cau-hinh-mang) |
| `-br` | In gọn, mỗi card một dòng (**br**ief) | [Bài 33](/bai/cau-hinh-mang) |
| `a` | Viết tắt của `address`: địa chỉ IP | [Bài 33](/bai/cau-hinh-mang), [MR23](/bai/mang-can-ban) |

**Kết quả có dạng:**

```minhhoa
lo     UNKNOWN   127.0.0.1/8 ::1/128
ens3   UP        10.0.2.15/24 ...
│      │         └─ địa chỉ IP / độ dài mạng
│      └─ UP đang bật, DOWN đang tắt
└─ tên card
```

`/24` là **CIDR**: 24 bit đầu là phần mạng, nên các máy cùng mạng chung ba số đầu `10.0.2.x` ([MR23](/bai/mang-can-ban)).

```nho
ip -br a → card nào bật, IP là gì
```

## 2. `ip route`

Xem đường đi của gói tin; dòng `default via` là gateway.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng | [Bài 33](/bai/cau-hinh-mang) |
| `route` | Xem bảng định tuyến | [Bài 33](/bai/cau-hinh-mang), [MR23](/bai/mang-can-ban) |

**Kết quả** (ví dụ, dòng đầu):

```text
default via 10.0.2.2 dev ens3 proto dhcp src 10.0.2.15 metric 100
```

`default via 10.0.2.2`: mọi gói tin đi ra ngoài mạng nội bộ (ví dụ ra Internet) đều gửi qua gateway `10.0.2.2`. Không có dòng `default` thì máy không ra được Internet.

```nho
ip route → dòng default via X: X là gateway
```

## 3. `ping -c 2 127.0.0.1`

Gửi 2 gói tin thử tới chính máy này.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ping` | Gửi gói tin ICMP "echo request" tới một máy, chờ "echo reply" | [MR24](/bai/kiem-tra-mang) |
| `-c` | Gửi đúng số gói ghi ngay sau rồi dừng (**c**ount) | [MR24](/bai/kiem-tra-mang) |
| `2` | Gửi 2 gói | [MR24](/bai/kiem-tra-mang) |
| `127.0.0.1` | Địa chỉ loopback: chính máy này, đi qua card `lo` | [Bài 33](/bai/cau-hinh-mang), [MR23](/bai/mang-can-ban) |

**Kết quả:**

```text
PING 127.0.0.1 (127.0.0.1) 56(84) bytes of data.
64 bytes from 127.0.0.1: icmp_seq=1 ttl=64 time=0.014 ms
64 bytes from 127.0.0.1: icmp_seq=2 ttl=64 time=0.041 ms

--- 127.0.0.1 ping statistics ---
2 packets transmitted, 2 received, 0% packet loss, time 1014ms
rtt min/avg/max/mdev = 0.014/0.027/0.041/0.013 ms
```

**Đọc kết quả** ([MR24](/bai/kiem-tra-mang)):

| Thấy gì | Nghĩa |
|---|---|
| `icmp_seq=1`, `icmp_seq=2` | Số thứ tự gói |
| `ttl=64` | Số bước gói tin còn được đi qua các router |
| `time=0.014 ms` | Thời gian đi và về. Mạng nội bộ vài ms, ra nước ngoài vài chục tới vài trăm ms |
| `0% packet loss` | Không mất gói nào. Mất gói nhiều là mạng chập chờn |
| `rtt min/avg/max` | Thời gian nhanh nhất, trung bình, chậm nhất |

**Lưu ý:** `ping` một máy không trả lời chưa chắc máy đó tắt: nhiều máy chủ chặn ICMP bằng tường lửa ([MR24](/bai/kiem-tra-mang)).

```nho
ping -c N máy → máy kia có trả lời không, nhanh hay chậm, mất gói không
```

## 4. `ss -tuln`

Xem máy đang mở (lắng nghe) những cổng nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ss` | Xem các kết nối, cổng đang mở (**s**ocket **s**tatistics) | [MR24](/bai/kiem-tra-mang) |
| `-tuln` | Bốn tuỳ chọn viết gộp: `-t`, `-u`, `-l`, `-n` | [MR24](/bai/kiem-tra-mang) |
| `-t` | Kết nối TCP (web, SSH dùng TCP) | [MR24](/bai/kiem-tra-mang) |
| `-u` | Kết nối UDP (DNS dùng UDP) | [MR24](/bai/kiem-tra-mang) |
| `-l` | Chỉ các socket đang **lắng nghe** (listening): chờ máy khác kết nối tới | [MR24](/bai/kiem-tra-mang) |
| `-n` | In số cổng (`22`) thay vì tên dịch vụ (`ssh`), chạy nhanh hơn (**n**umeric) | [MR24](/bai/kiem-tra-mang) |

**Kết quả có dạng** (ví dụ trên máy thử có SSH):

```minhhoa
Netid State  Local Address:Port
udp   UNCONN    127.0.0.53%lo:53
tcp   LISTEN          0.0.0.0:22
tcp   LISTEN    127.0.0.53%lo:53
tcp   LISTEN             [::]:22
```

**Đọc cột `Local Address:Port`** ([MR24](/bai/kiem-tra-mang)):

| Thấy | Nghĩa |
|---|---|
| `0.0.0.0:22` | Cổng 22 (SSH) mở cho **mọi** card mạng: máy khác kết nối tới được |
| `[::]:22` | Như trên, cho IPv6 |
| `127.0.0.53%lo:53` | Cổng 53 (DNS) chỉ mở trên card nội bộ `lo`: chỉ chính máy này dùng được |

**Thêm `-p`** (`sudo ss -tulpn`) để biết chương trình nào đang giữ cổng đó, ví dụ `sshd` ([MR24](/bai/kiem-tra-mang)). Cổng nào mở mà bạn không biết là của ai thì cần kiểm tra: đó có thể là lỗ hổng.

```nho
ss -tuln → cổng nào đang mở; 0.0.0.0 là mở ra ngoài, 127.0.0.x là chỉ trong máy
```

## 5. `curl -sI http://example.com | head -1`

Hỏi nhanh một trang web có sống không, chỉ xem dòng trạng thái.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `curl` | Gửi yêu cầu HTTP, như trình duyệt chạy trong terminal | [MR24](/bai/kiem-tra-mang) |
| `-sI` | Hai tuỳ chọn viết gộp: `-s` và `-I` | [MR24](/bai/kiem-tra-mang) |
| `-s` | Im lặng: không in thanh tiến trình (**s**ilent) | [MR24](/bai/kiem-tra-mang) |
| `-I` | Chỉ lấy phần đầu (header) của câu trả lời, không lấy nội dung trang | [MR24](/bai/kiem-tra-mang) |
| `http://example.com` | Địa chỉ trang web cần hỏi. `example.com` là tên miền dành riêng để làm ví dụ | [MR23](/bai/mang-can-ban), [MR24](/bai/kiem-tra-mang) |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-1` | Chỉ dòng đầu: dòng trạng thái | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
HTTP/1.1 200 OK
```

```minhhoa
HTTP/1.1     200      OK
└─ giao thức └─ mã    └─ chữ đi kèm mã
```

**Mã trạng thái hay gặp** ([MR24](/bai/kiem-tra-mang)):

| Mã | Nghĩa |
|---|---|
| `200` | Thành công |
| `301`, `302` | Chuyển sang địa chỉ khác |
| `403` | Bị từ chối, thường do quyền file |
| `404` | Không có trang đó |
| `500`, `502` | Lỗi phía máy chủ |

Không có `| head -1` thì thấy cả các dòng header khác, như `Content-Type`, `Date`.

```nho
curl -sI url → web có sống không; nhìn mã trạng thái (200 là tốt)
```

## 6. `getent hosts localhost`

Hỏi máy: tên `localhost` ứng với địa chỉ IP nào, tra đúng như các chương trình vẫn tra.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `getent` | Tra thông tin hệ thống (tài khoản, nhóm, tên máy) theo đúng cách các chương trình tra | [Bài 26](/bai/quan-tri-nguoi-dung), [MR25](/bai/dns-phia-may-khach) |
| `hosts` | Loại cần tra: tên máy, tên miền ra IP. Tra `/etc/hosts` trước, rồi tới DNS | [MR25](/bai/dns-phia-may-khach) |
| `localhost` | Tên cần tra | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả** (với file `/etc/hosts` mặc định của Ubuntu):

```text
127.0.0.1       localhost
```

Kết quả lấy từ dòng `127.0.0.1 localhost` trong `/etc/hosts` (xem lại ở chặng 7). Một số máy ghi `localhost` cả ở dòng IPv6 thì có thể ra `::1`: đó là địa chỉ loopback của IPv6, giống `127.0.0.1` của IPv4.

**`getent hosts` hay `dig`:** `dig`, `host`, `nslookup` chỉ hỏi máy chủ DNS, bỏ qua `/etc/hosts`. `getent hosts` tra giống hệt cách trình duyệt và các chương trình khác tra, nên dùng để kiểm tra "máy này thật sự hiểu tên đó là IP nào" ([MR25](/bai/dns-phia-may-khach)).

```nho
getent hosts tên → tên này ra IP nào, tính cả /etc/hosts
```

## 7. `who`

Xem ai đang đăng nhập vào máy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `who` | Liệt kê các tài khoản đang đăng nhập, từ terminal nào, lúc nào, từ đâu | [MR26](/bai/kiem-tra-bao-mat) |

**Kết quả có dạng** (ví dụ một người đăng nhập qua SSH):

```minhhoa
hocvien  pts/0  2026-11-27 16:24 (10.0.2.2)
│        │      │                └─ đăng nhập từ máy có IP này
│        │      └─ lúc đăng nhập
│        └─ terminal; pts là terminal qua mạng hoặc cửa sổ terminal
└─ tài khoản
```

Máy chủ chỉ có mình bạn mà thấy tài khoản lạ, hoặc IP lạ, là dấu hiệu cần kiểm tra ngay ([MR26](/bai/kiem-tra-bao-mat)). Lệnh `w` in thêm mỗi người đang chạy lệnh gì.

```nho
who → ai đang đăng nhập, từ đâu
```

## 8. `last -n 3`

Xem 3 lần đăng nhập, khởi động gần nhất.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `last` | Lịch sử đăng nhập thành công và các lần khởi động lại, đọc từ `/var/log/wtmp` | [MR26](/bai/kiem-tra-bao-mat) |
| `-n` | Chỉ in số dòng gần nhất ghi ngay sau (**n**umber) | [MR26](/bai/kiem-tra-bao-mat) |
| `3` | 3 dòng | [MR26](/bai/kiem-tra-bao-mat) |

**Kết quả** (ví dụ trên máy thử):

```text
hocvien  pts/0        10.0.2.2         Fri Nov 27 15:47 - 15:47  (00:00)
reboot   system boot  6.8.0-147-generi Fri Nov 27 15:46   still running
reboot   system boot  6.8.0-147-generi Fri Nov 27 15:38 - 15:46  (00:07)

wtmp begins Fri Nov 27 15:38:59 2026
```

| Dòng | Nghĩa |
|---|---|
| `hocvien pts/0 10.0.2.2 ... (00:00)` | `hocvien` đăng nhập từ `10.0.2.2`, ở lại chưa tới 1 phút |
| `reboot system boot ... still running` | Lần khởi động máy, đang chạy tới giờ |
| `wtmp begins ...` | Lịch sử được ghi từ lúc này |

Đăng nhập **thất bại** (sai mật khẩu, có thể là người dò mật khẩu) xem bằng `sudo lastb` ([MR26](/bai/kiem-tra-bao-mat)).

```nho
last  → ai đã đăng nhập, máy khởi động lúc nào
lastb → các lần đăng nhập thất bại
```

## 9. `sudo -l | tail -2`

Xem tài khoản của mình được dùng `sudo` để chạy những lệnh gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy lệnh bằng quyền root | [Bài 8](/bai/sudo-va-root) |
| `-l` | Không chạy gì, chỉ liệt kê những lệnh bạn được phép chạy bằng `sudo` (**l**ist) | [Bài 8](/bai/sudo-va-root) |
| `\|` | Đưa kết quả sang `tail` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `tail` | Lấy các dòng cuối | [Bài 12](/bai/xem-noi-dung-file) |
| `-2` | 2 dòng cuối: phần quan trọng nhất | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ):

```text
User hocvien may run the following commands on ubuntu:
    (ALL : ALL) ALL
```

**Đọc `(ALL : ALL) ALL`** ([Bài 8](/bai/sudo-va-root), [MR26](/bai/kiem-tra-bao-mat)):

```minhhoa
(ALL   :   ALL)    ALL
 │         │       └─ được chạy mọi lệnh
 │         └─ với quyền của mọi nhóm
 └─ với quyền của mọi tài khoản (kể cả root)
```

Nghĩa là tài khoản này có toàn quyền quản trị. Trên máy chủ, cần biết ai có dòng này: họ làm được mọi thứ.

```nho
sudo -l → tôi được dùng sudo chạy những gì; (ALL : ALL) ALL là toàn quyền
```

## 10. `find /usr/bin -perm -4000 -type f`

Tìm các chương trình có quyền đặc biệt SUID trong `/usr/bin`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `find` | Tìm file theo tên, loại, quyền… | [Bài 16](/bai/lenh-find) |
| `/usr/bin` | Thư mục bắt đầu tìm: nơi chứa phần lớn các lệnh | [Bài 6](/bai/cay-thu-muc) |
| `-perm` | Tìm theo quyền | [Bài 16](/bai/lenh-find), [MR20](/bai/quyen-dac-biet) |
| `-4000` | Quyền SUID (số `4` ở chữ số đặc biệt đứng đầu). Dấu `-` là "có **ít nhất** các bit này", các quyền khác là gì cũng được | [MR20](/bai/quyen-dac-biet) |
| `-type` | Tìm theo loại | [Bài 16](/bai/lenh-find) |
| `f` | File thường, bỏ qua thư mục và link | [Bài 16](/bai/lenh-find) |

**Kết quả** (ví dụ trên máy thử):

```text
/usr/bin/passwd
/usr/bin/umount
/usr/bin/mount
/usr/bin/gpasswd
/usr/bin/chsh
/usr/bin/newgrp
/usr/bin/su
/usr/bin/chfn
/usr/bin/at
/usr/bin/sudo
```

**Vì sao cần kiểm tra:** chương trình SUID của root chạy với quyền root dù ai gọi nó ([MR20](/bai/quyen-dac-biet)). Các tên trên là chương trình hệ thống quen thuộc. Thấy một file SUID lạ (nhất là trong `/tmp` hay thư mục nhà) là dấu hiệu máy có thể đã bị cài cửa sau ([MR26](/bai/kiem-tra-bao-mat)).

**Số trong `-perm`:** chữ số đặc biệt đứng trước ba chữ số quyền thường: `4` là SUID, `2` là SGID, `1` là sticky ([MR20](/bai/quyen-dac-biet)). `-perm -4000` là "có SUID".

```nho
find nơi -perm -4000 -type f → các file có SUID; thấy file lạ là đáng ngờ
```

## 11. `ssh-keygen -t ed25519 -f ~/thu_key -N "" -C "khoa thu"`

Tạo một cặp khoá SSH để thử: khoá bí mật và khoá công khai.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ssh-keygen` | Tạo cặp khoá SSH | [MR28](/bai/ssh-va-ma-hoa) |
| `-t` | Loại khoá, ghi ngay sau (**t**ype) | [MR28](/bai/ssh-va-ma-hoa) |
| `ed25519` | Thuật toán Ed25519: ngắn, nhanh, an toàn. Nên dùng loại này | [MR28](/bai/ssh-va-ma-hoa) |
| `-f` | Tên file lưu khoá bí mật, ghi ngay sau (**f**ile). Khoá công khai cùng tên, thêm đuôi `.pub` | [MR28](/bai/ssh-va-ma-hoa) |
| `~/thu_key` | Lưu vào thư mục nhà, tên `thu_key`. Khoá thật thường để mặc định trong `~/.ssh/` | [MR28](/bai/ssh-va-ma-hoa) |
| `-N` | Mật khẩu bảo vệ khoá (passphrase), ghi ngay sau | [MR28](/bai/ssh-va-ma-hoa) |
| `""` | Chuỗi rỗng: không đặt mật khẩu. Chỉ để thử; khoá thật nên có mật khẩu | [MR28](/bai/ssh-va-ma-hoa) |
| `-C` | Ghi chú gắn vào khoá, để nhận ra khoá của ai (**c**omment) | [MR28](/bai/ssh-va-ma-hoa) |
| `"khoa thu"` | Nội dung ghi chú | [MR28](/bai/ssh-va-ma-hoa) |

**Kết quả** (dấu vân tay và hình vẽ mỗi lần một khác):

```text
Generating public/private ed25519 key pair.
Your identification has been saved in /home/hocvien/thu_key
Your public key has been saved in /home/hocvien/thu_key.pub
The key fingerprint is:
SHA256:58naXSDCYgCal3p/sr+Gi7afWyJHfwAOMq6I3mkfkRk khoa thu
The key's randomart image is:
+--[ED25519 256]--+
|  .              |
| o o             |
|= + oE           |
|.= o o+.         |
|... o++ S o .    |
|+. o o.o = o .   |
|+ . =o+ . +   .  |
|. o=oBo. o . .   |
| o+=B*o.. . .    |
+----[SHA256]-----+
```

| Thấy | Nghĩa |
|---|---|
| `identification has been saved in .../thu_key` | Khoá **bí mật**: giữ kín, không gửi cho ai |
| `public key has been saved in .../thu_key.pub` | Khoá **công khai**: chép lên máy chủ để đăng nhập không cần mật khẩu |
| `SHA256:...` | Dấu vân tay: chuỗi ngắn để nhận ra khoá |
| Hình vẽ trong khung | Cách khác để nhìn dấu vân tay bằng mắt; không cần đọc |

**Ví như ổ khoá và chìa:** khoá công khai là ổ khoá, gắn lên máy chủ bao nhiêu cũng được; khoá bí mật là chìa duy nhất, ai có nó là mở được ([MR28](/bai/ssh-va-ma-hoa)).

```nho
ssh-keygen -t ed25519 → tạo cặp khoá: file bí mật và file .pub công khai
```

## 12. `ssh-keygen -lf ~/thu_key.pub`

Xem dấu vân tay của khoá công khai.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ssh-keygen` | Công cụ khoá SSH | [MR28](/bai/ssh-va-ma-hoa) |
| `-lf` | Hai tuỳ chọn viết gộp: `-l` và `-f` | [MR28](/bai/ssh-va-ma-hoa) |
| `-l` | In dấu vân tay (fingerprint) của khoá (**l**ist) | [MR28](/bai/ssh-va-ma-hoa) |
| `-f` | File khoá ghi ngay sau | [MR28](/bai/ssh-va-ma-hoa) |
| `~/thu_key.pub` | Khoá công khai vừa tạo | [MR28](/bai/ssh-va-ma-hoa) |

**Kết quả** (dấu vân tay của bạn sẽ khác):

```text
256 SHA256:58naXSDCYgCal3p/sr+Gi7afWyJHfwAOMq6I3mkfkRk khoa thu (ED25519)
```

```minhhoa
256   SHA256:58na...   khoa thu   (ED25519)
│     │                │          └─ loại khoá
│     │                └─ ghi chú (-C)
│     └─ dấu vân tay
└─ độ dài khoá, tính bằng bit
```

Dùng để so: dấu vân tay ở đây trùng với dòng `The key fingerprint is` ở lệnh 11. Khi SSH vào máy lạ lần đầu, máy hỏi có tin dấu vân tay không; so với dấu vân tay quản trị viên đưa cho bạn ([MR28](/bai/ssh-va-ma-hoa)).

```nho
ssh-keygen -lf file.pub → dấu vân tay của khoá
```

## 13. `ls -l ~/thu_key ~/thu_key.pub`

So quyền của hai file khoá.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-l` | Dạng dài, có cột quyền | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 30](/bai/phan-quyen-file) |
| `~/thu_key` | Khoá bí mật | [MR28](/bai/ssh-va-ma-hoa) |
| `~/thu_key.pub` | Khoá công khai | [MR28](/bai/ssh-va-ma-hoa) |

**Kết quả** (ngày giờ sẽ khác):

```text
-rw------- 1 hocvien hocvien 399 Nov 30 14:52 /home/hocvien/thu_key
-rw-r--r-- 1 hocvien hocvien  90 Nov 30 14:52 /home/hocvien/thu_key.pub
```

| File | Quyền | Vì sao |
|---|---|---|
| `thu_key` | `rw-------` (600) | Khoá bí mật: chỉ chủ đọc, ghi. SSH từ chối dùng khoá bí mật mà người khác đọc được |
| `thu_key.pub` | `rw-r--r--` (644) | Khoá công khai: ai đọc cũng không sao |

`ssh-keygen` tự đặt sẵn hai quyền này. Lỡ đổi quyền khoá bí mật rộng ra thì sửa lại bằng `chmod 600` ([Bài 31](/bai/lenh-phan-quyen)).

## 14. `rm ~/thu_key ~/thu_key.pub`

Xoá cặp khoá thử. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `rm` | Xoá file. Xoá là mất luôn | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~/thu_key` | Khoá bí mật thử | |
| `~/thu_key.pub` | Khoá công khai thử | |

Khoá thật của bạn nằm trong `~/.ssh/` (ví dụ `~/.ssh/id_ed25519`). **Đừng xoá** các file đó: mất khoá bí mật là không đăng nhập được các máy chủ đã gắn khoá công khai.

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `ip -br a`, `ip route` | IP, gateway |
| `ping -c N máy` | Máy kia có trả lời không |
| `ss -tuln` | Cổng nào đang mở |
| `curl -sI url` | Web có sống không (mã trạng thái) |
| `getent hosts tên` | Tên ra IP nào, tính cả `/etc/hosts` |
| `who`, `last`, `lastb` | Ai đang đăng nhập; lịch sử đăng nhập; đăng nhập thất bại |
| `sudo -l` | Mình được sudo những gì |
| `find / -perm -4000 -type f` | File có SUID |
| `ssh-keygen -t ed25519`, `ssh-keygen -lf` | Tạo cặp khoá; xem dấu vân tay |

**Thứ tự kiểm tra một máy chủ web không vào được:**

```minhhoa
ping máy chủ          máy có trả lời không?
   ↓
ss -tuln              trên máy chủ: cổng 80/443 có mở không?
   ↓
curl -sI http://...   web trả mã gì? 200 tốt; 403, 404, 5xx là lỗi web
```

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng rất nhiều | `ping`, `ss -tuln`, `curl -sI`, `ssh-keygen` | Kiểm tra mạng, cổng, web; đăng nhập máy chủ bằng khoá SSH là việc hằng ngày |
| Học kỹ | `who`, `last`, `sudo -l` | Kiểm tra ai đang và đã vào máy, ai có quyền quản trị |
| Biết là đủ | `getent hosts`, `find -perm -4000` | Dùng khi điều tra sự cố tên miền hoặc nghi máy bị xâm nhập |
