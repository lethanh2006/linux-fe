## 1. `ls /sys/class/net`

Liệt kê các card mạng của máy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `/sys/class/net` | Thư mục do kernel tạo ra, mỗi card mạng là một mục bên trong | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả** (ví dụ trên máy thử có hai card có dây):

```text
ens3  ens4  lo
```

**Đọc tên card** ([Bài 33](/bai/cau-hinh-mang)):

| Bắt đầu bằng | Loại | Ví dụ |
|---|---|---|
| `en` | Card có dây (**E**the**rn**et) | `ens3`, `enp0s3`, `eno1` |
| `wl` | Card không dây (Wi-Fi, **W**ireless **L**AN) | `wlp2s0` |
| `lo` | Card ảo nội bộ (loopback), IP `127.0.0.1`: máy tự nói chuyện với chính nó | `lo` |

Máy nào cũng có `lo`. Máy xách tay thường có thêm một card `wl...`.

```nho
/sys/class/net → máy có những card mạng nào
en... có dây, wl... Wi-Fi, lo nội bộ
```

## 2. `ip -br a`

Xem mỗi card mạng đang bật hay tắt, có địa chỉ IP gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng: card mạng, địa chỉ IP, đường đi | [Bài 33](/bai/cau-hinh-mang) |
| `-br` | In gọn, mỗi card một dòng (**br**ief) | [Bài 33](/bai/cau-hinh-mang) |
| `a` | Viết tắt của `address`: xem địa chỉ IP của các card | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả có dạng:**

```minhhoa
lo     UNKNOWN   127.0.0.1/8 ::1/128
ens3   UP        10.0.2.15/24 ...
│      │         └─ các địa chỉ IP của card: IPv4 trước, IPv6 sau
│      └─ trạng thái: UP đang bật, DOWN đang tắt; lo luôn ghi UNKNOWN
└─ tên card
```

**Đọc `10.0.2.15/24`:** `10.0.2.15` là địa chỉ IP của máy trên mạng đó; `/24` nghĩa là các máy cùng mạng có chung ba số đầu `10.0.2` ([Bài 34](/bai/cau-hinh-dia-chi-ip), [MR23](/bai/mang-can-ban)).

**Bỏ `-br`** thì `ip a` in rất dài: mỗi card nhiều dòng, kèm địa chỉ phần cứng (MAC) và thời hạn của IP. `-br` đủ dùng khi chỉ cần biết IP.

```nho
ip -br a → card nào đang bật, IP là gì
```

## 3. `ip route`

Xem bảng đường đi: gói tin gửi tới đâu thì đi qua ngả nào, gateway là gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng | [Bài 33](/bai/cau-hinh-mang) |
| `route` | Xem bảng định tuyến (đường đi của gói tin) | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả** (ví dụ trên máy thử):

```text
default via 10.0.2.2 dev ens3 proto dhcp src 10.0.2.15 metric 100
10.0.2.0/24 dev ens3 proto kernel scope link src 10.0.2.15 metric 100
10.0.2.2 dev ens3 proto dhcp scope link src 10.0.2.15 metric 100
10.0.2.3 dev ens3 proto dhcp scope link src 10.0.2.15 metric 100
```

**Đọc dòng quan trọng nhất** ([Bài 33](/bai/cau-hinh-mang)):

```minhhoa
default via 10.0.2.2 dev ens3 ...
│       │   │        └─ đi ra bằng card ens3
│       │   └─ gateway: "cửa ngõ" ra Internet, thường là modem, router
│       └─ qua
└─ mọi nơi không nằm trong các dòng khác (ví dụ Internet)
```

Dòng `10.0.2.0/24 dev ens3` nghĩa là các máy cùng mạng `10.0.2.x` nói chuyện thẳng qua `ens3`, không cần gateway. `proto dhcp` là thông tin này do máy chủ DHCP tự cấp ([MR23](/bai/mang-can-ban)).

Máy không vào được Internet mà vẫn có IP: kiểm tra dòng `default via` có không, và `ping` thử IP gateway ([MR24](/bai/kiem-tra-mang)).

```nho
ip route → dòng "default via X": X là gateway, cửa ra Internet
```

## 4. `cat /etc/hosts`

Xem file tự đặt tên máy, tên miền trỏ về IP.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | In nội dung file | [Bài 12](/bai/xem-noi-dung-file) |
| `/etc/hosts` | File ghi tên nào ứng với IP nào. Máy tra file này **trước**, không có mới hỏi DNS | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả** (ví dụ):

```text
127.0.0.1 localhost
# The following lines are desirable for IPv6 capable hosts
::1 ip6-localhost ip6-loopback
fe00::0 ip6-localnet
ff00::0 ip6-mcastprefix
ff02::1 ip6-allnodes
ff02::2 ip6-allrouters
ff02::3 ip6-allhosts
```

**Đọc một dòng:**

```minhhoa
127.0.0.1    localhost
└─ IP        └─ tên. Gõ "localhost" ở đâu thì máy hiểu là 127.0.0.1
```

Dòng bắt đầu bằng `#` là ghi chú, máy bỏ qua. Các dòng có `::` là địa chỉ IPv6. Máy để bàn thường có thêm dòng `127.0.1.1 tên-máy`.

```nho
/etc/hosts → tự đặt tên → IP; máy tra file này trước khi hỏi DNS
```

## 5. `grep -v "^#" /etc/resolv.conf`

Xem máy hỏi DNS ở đâu, bỏ các dòng ghi chú cho gọn.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep` | In các dòng có chứa mẫu | [Bài 14](/bai/lenh-grep) |
| `-v` | Đảo lại: in các dòng **không** khớp (in**v**ert) | [Bài 14](/bai/lenh-grep) |
| `"^#"` | Mẫu: dòng bắt đầu bằng `#`. `^` là đầu dòng; `#` là dấu mở đầu ghi chú | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `/etc/resolv.conf` | File ghi máy chủ DNS mà máy hỏi khi cần đổi tên miền ra IP | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả** (ví dụ trên Ubuntu):

```text
nameserver 127.0.0.53
options edns0 trust-ad
search .
```

**Vì sao dùng `-v "^#"`:** file này có nhiều dòng ghi chú bắt đầu bằng `#`. `-v` bỏ các dòng đó, chỉ còn các dòng thật sự có tác dụng.

**Đọc kết quả** ([Bài 33](/bai/cau-hinh-mang)):

| Dòng | Nghĩa |
|---|---|
| `nameserver 127.0.0.53` | Máy chủ DNS để hỏi. `127.0.0.53` là một dịch vụ trên chính máy (`systemd-resolved`), nhận câu hỏi rồi chuyển tới máy chủ DNS thật |
| `options`, `search` | Tuỳ chỉnh cách hỏi; ít khi phải đụng tới |

Xem máy chủ DNS thật của từng card bằng `resolvectl dns` ([Bài 33](/bai/cau-hinh-mang)).

```nho
/etc/resolv.conf → máy hỏi DNS ở đâu (dòng nameserver)
grep -v "^#"     → bỏ các dòng ghi chú
```

## 6. `echo "127.0.0.1 web.thu" | sudo tee -a /etc/hosts`

Thêm một dòng vào `/etc/hosts` để tên `web.thu` trỏ về chính máy này.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"127.0.0.1 web.thu"` | Dòng cần thêm: IP `127.0.0.1`, cách một dấu cách, rồi tên `web.thu` | [Bài 33](/bai/cau-hinh-mang) |
| `\|` | Đưa dòng chữ sang cho `tee` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `sudo` | Chạy `tee` bằng quyền root, vì `/etc/hosts` là file của root | [Bài 8](/bai/sudo-va-root) |
| `tee` | Nhận dữ liệu, vừa in ra màn hình vừa ghi vào file | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `-a` | Ghi thêm xuống cuối file (**a**ppend), không xoá nội dung cũ | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `/etc/hosts` | File cần thêm dòng | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả:** `tee` in lại dòng vừa ghi:

```text
127.0.0.1 web.thu
```

**Vì sao không viết `sudo echo ... >> /etc/hosts`:** dấu `>>` do shell của bạn (tài khoản thường) mở file, chứ không phải `echo`. `sudo` chỉ cho `echo` quyền root, nên shell vẫn bị từ chối:

```text
bash: /etc/hosts: Permission denied
```

Với `| sudo tee -a`, chính `tee` (đang chạy bằng root) mở và ghi file, nên ghi được ([Bài 8](/bai/sudo-va-root), [Bài 13](/bai/chuyen-huong-va-pipe)).

```minhhoa
echo "127.0.0.1 web.thu"
   │  dòng chữ
   ▼  (đi qua dấu |)
sudo tee -a /etc/hosts
   ├──> ghi thêm vào cuối /etc/hosts
   └──> in ra màn hình
```

**Quên `-a`** thì `tee` ghi đè: cả file `/etc/hosts` chỉ còn đúng một dòng này, mất dòng `localhost`.

```nho
| sudo tee -a file → ghi thêm vào file của root
sudo echo ... >> file → không được: >> chạy bằng quyền của bạn
```

## 7. `ping -c 1 web.thu`

Thử gọi tên `web.thu`, xem có máy nào trả lời không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ping` | Gửi gói tin thử tới một máy, chờ máy đó trả lời | [Bài 33](/bai/cau-hinh-mang), [MR24](/bai/kiem-tra-mang) |
| `-c` | Gửi đúng số gói ghi ngay sau rồi dừng (**c**ount). Không có `-c` thì `ping` chạy mãi tới khi bấm `Ctrl+C` | [MR24](/bai/kiem-tra-mang) |
| `1` | Gửi 1 gói | [MR24](/bai/kiem-tra-mang) |
| `web.thu` | Tên vừa thêm vào `/etc/hosts` | [Bài 33](/bai/cau-hinh-mang) |

**Kết quả:**

```text
PING web.thu (127.0.0.1) 56(84) bytes of data.
64 bytes from localhost (127.0.0.1): icmp_seq=1 ttl=64 time=0.029 ms

--- web.thu ping statistics ---
1 packets transmitted, 1 received, 0% packet loss, time 0ms
rtt min/avg/max/mdev = 0.029/0.029/0.029/0.000 ms
```

**Đọc kết quả:**

| Thấy gì | Nghĩa |
|---|---|
| `PING web.thu (127.0.0.1)` | Máy đổi tên `web.thu` ra IP `127.0.0.1`, nhờ dòng vừa thêm vào `/etc/hosts` |
| `64 bytes from ... time=0.029 ms` | Có trả lời, mất 0,029 mili giây (rất nhanh, vì là chính máy này) |
| `1 packets transmitted, 1 received, 0% packet loss` | Gửi 1, nhận 1, không mất gói nào |

Không có dòng ở lệnh 6 thì `ping` không đổi được tên ra IP, vì `web.thu` không phải tên miền thật trên Internet:

```text
ping: web.thu: Name or service not known
```

```nho
ping -c N máy → gửi N gói thử; 0% packet loss là thông
```

## 8. `sudo sed -i '/web.thu/d' /etc/hosts`

Xoá dòng `web.thu` vừa thêm, trả `/etc/hosts` về như cũ. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root, vì sửa file của root | [Bài 8](/bai/sudo-va-root) |
| `sed` | Sửa chữ hàng loạt theo mẫu: thay thế, xoá dòng | [Bài 33](/bai/cau-hinh-mang), [MR19](/bai/loc-van-ban) |
| `-i` | Sửa thẳng vào file (**i**n-place). Không có `-i` thì `sed` chỉ in kết quả ra màn hình, file giữ nguyên | [Bài 33](/bai/cau-hinh-mang), [MR19](/bai/loc-van-ban) |
| `'/web.thu/d'` | Lệnh cho `sed`: dòng nào có chữ `web.thu` thì xoá | [Bài 33](/bai/cau-hinh-mang), [MR19](/bai/loc-van-ban) |
| `/web.thu/` | Mẫu tìm, đặt giữa hai dấu `/` | [MR19](/bai/loc-van-ban) |
| `d` | Xoá dòng khớp (**d**elete) | [MR19](/bai/loc-van-ban) |
| `/etc/hosts` | File cần sửa | [Bài 33](/bai/cau-hinh-mang) |

**Đọc lệnh của `sed`:**

```minhhoa
/web.thu/    d
└─ dòng nào có "web.thu"   └─ thì xoá đi
```

**Thử không có `-i`** trên một file nháp để thấy khác biệt:

```bash
printf 'a\nweb.thu b\nc\n' > f.txt
sed '/web.thu/d' f.txt
cat f.txt
```

```text
a
c
a
web.thu b
c
```

Hai dòng đầu là `sed` in ra (đã bỏ dòng `web.thu`); ba dòng sau là `cat`: file vẫn nguyên. Thêm `-i` thì `sed` sửa thẳng vào file.

**Cẩn thận:** `sed -i` sửa ngay, không hỏi lại. Với file quan trọng như `/etc/hosts`, chạy thử không có `-i` trước để xem kết quả.

```nho
sed '/mẫu/d' file    → in file, bỏ các dòng có mẫu (file không đổi)
sed -i '/mẫu/d' file → xoá thật các dòng đó trong file
```

## 9. `ls /etc/netplan`

Xem các file cấu hình mạng lâu dài của Ubuntu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `/etc/netplan` | Thư mục chứa các file cấu hình mạng dạng YAML của Ubuntu. Đặt IP cố định, DNS lâu dài là sửa ở đây | [Bài 34](/bai/cau-hinh-dia-chi-ip) |

**Kết quả** (ví dụ trên máy chủ):

```text
50-cloud-init.yaml
```

Ubuntu Desktop thường có file tên khác, ví dụ `01-network-manager-all.yaml` ([Bài 34](/bai/cau-hinh-dia-chi-ip)). Sửa file xong phải chạy `sudo netplan apply` mới có tác dụng.

**Tạm thời khác lâu dài** ([Bài 34](/bai/cau-hinh-dia-chi-ip)):

| Cách | Ví dụ | Còn sau khi khởi động lại? |
|---|---|---|
| Lệnh `ip addr add ...` | Đặt IP thử | Không, mất ngay |
| File trong `/etc/netplan` + `netplan apply` | Đặt IP cố định | Có |

**Khi thử:** đừng tắt card mạng hay đổi IP của card đang dùng, nhất là khi đang điều khiển máy từ xa qua mạng: mất kết nối là không vào lại được.

```nho
/etc/netplan → cấu hình mạng lâu dài của Ubuntu (file YAML)
```

## Tóm tắt chặng

| Lệnh, file | Làm gì |
|---|---|
| `ls /sys/class/net` | Máy có những card mạng nào |
| `ip -br a` | Card nào bật, IP gì |
| `ip route` | Đường đi, gateway (dòng `default via`) |
| `/etc/hosts` | Tự đặt tên trỏ về IP, tra trước DNS |
| `/etc/resolv.conf` | Máy chủ DNS (dòng `nameserver`) |
| `ping -c N` | Thử máy kia có trả lời không |
| `\| sudo tee -a file` | Ghi thêm vào file của root |
| `sed -i '/mẫu/d' file` | Xoá các dòng có mẫu |
| `/etc/netplan` | Cấu hình mạng lâu dài |

**Thứ tự kiểm tra khi mất mạng:**

```minhhoa
ip -br a            có IP chưa?
   ↓
ip route            có dòng default via (gateway) chưa?
   ↓
ping gateway        gateway có trả lời không?
   ↓
ping 8.8.8.8        ra được Internet không?
   ↓
ping tên miền       DNS có đổi được tên ra IP không?
```

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng nhiều | `ip -br a`, `ip route`, `ping -c` | Kiểm tra máy có mạng không, IP là gì: việc đầu tiên khi cài máy chủ hay khi mất kết nối |
| Học kỹ | `/etc/hosts`, `\| sudo tee -a` | Đặt tên thử cho web, ghi file của root mà không mở trình soạn thảo |
| Biết là đủ | `/sys/class/net`, `/etc/resolv.conf`, `/etc/netplan`, `sed -i` | Biết chúng nằm đâu, làm gì; `sed` học kỹ ở [MR19](/bai/loc-van-ban) |
