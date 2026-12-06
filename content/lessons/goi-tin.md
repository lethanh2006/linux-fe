---
summary: Gói tin (packet) là gì; phần đầu (header) và phần dữ liệu (payload); MTU giới hạn cỡ gói ra sao; vì sao dữ liệu phải chia nhỏ và chia nhỏ giúp mạng nhanh, bền hơn ở chỗ nào. Đo thật một file 10 MB được chia thành bao nhiêu gói bằng ip -s link và tcpdump.
minutes: 35
commands: [ip link, ip -s link, tcpdump, ping -s]
quiz:
  - q: "Một gói tin gồm hai phần chính nào?"
    options: ["Tên file và đuôi file", "Header (thông tin điều khiển: địa chỉ nguồn, đích…) và payload (dữ liệu thật)", "MAC và DNS", "Cổng và mật khẩu"]
    answer: 1
    explain: "Header giống phần ghi trên phong bì (gửi từ đâu, tới đâu, thuộc kết nối nào, số thứ tự). Payload là phần dữ liệu cần chuyển."
  - q: "Card mạng có `mtu 1500`. Điều đó nghĩa là gì?"
    options: ["Tốc độ tối đa 1500 Mbit/s", "Mỗi gói IP đi qua card dài tối đa 1500 byte", "Tối đa 1500 kết nối", "Card dùng cổng 1500"]
    answer: 1
    explain: "MTU (Maximum Transmission Unit) là cỡ lớn nhất của một gói IP đi qua card, tính cả header IP. Ethernet và Wi-Fi thường là 1500 byte."
  - q: "Gói TCP trong bài chở được 1448 byte dữ liệu, trong khi MTU là 1500. 52 byte còn lại dùng vào đâu?"
    options: ["Bị mất", "Header IP (20 byte) và header TCP (32 byte)", "Mã hoá", "Địa chỉ MAC"]
    answer: 1
    explain: "1500 = 20 (header IP) + 32 (header TCP: 20 byte cơ bản cộng 12 byte tuỳ chọn ghi giờ) + 1448 (dữ liệu)."
  - q: "Ý nào KHÔNG phải lý do chia dữ liệu thành gói nhỏ?"
    options: ["Mất một gói thì chỉ gửi lại gói đó", "Nhiều máy dùng chung đường truyền, các gói xen kẽ nhau", "Tín hiệu điện chạy trong dây nhanh hơn", "Router nhận gói nào chuyển tiếp gói đó ngay, các chặng làm việc cùng lúc"]
    answer: 2
    explain: "Tốc độ tín hiệu trong dây không đổi. Chia nhỏ làm mạng chia sẻ được đường truyền, sửa lỗi rẻ hơn và cho các chặng làm việc song song."
  - q: "Tải file 10 MB qua mạng có MTU 1500, máy nhận nhận được khoảng bao nhiêu gói?"
    options: ["1 gói", "Khoảng 70 gói", "Khoảng 7.200 gói", "Khoảng 10 triệu gói"]
    answer: 2
    explain: "10.485.760 byte chia cho 1448 byte mỗi gói được khoảng 7.242 gói dữ liệu. Đo thật trong bài: 7.245 gói nhận về."
---

Bài [NW1](/bai/lan-wan-internet) nói dữ liệu đi từ laptop tới máy chủ qua nhiều chặng. Nhưng dữ liệu không đi thành một khối liền: nó được **chia nhỏ và đóng gói**. Bài này xem một gói tin trông thế nào, vì sao phải chia, và đo thật một file 10 MB thành bao nhiêu gói.

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet): máy A `192.168.1.10` tải file từ máy chủ web `203.0.113.80` nằm sau router.

## Gói tin là gì

**Gói tin** (packet) là một phần nhỏ của dữ liệu, được gắn thêm thông tin điều khiển để mạng biết đưa nó đi đâu.

Giống chuyển nhà bằng thùng carton: đồ đạc (dữ liệu) chia vào nhiều thùng, ngoài mỗi thùng dán nhãn ghi gửi từ đâu, tới đâu, thùng số mấy. Tới nơi, người nhận xếp các thùng theo số và mở ra.

| Phần | Giống | Chứa gì |
|---|---|---|
| **Header** (phần đầu) | Nhãn dán ngoài thùng | Địa chỉ IP nguồn và đích, cổng nguồn và đích, số thứ tự, giao thức, TTL… |
| **Payload** (phần dữ liệu) | Đồ trong thùng | Một đoạn dữ liệu thật: một khúc file, một phần trang web |

Máy nhận dùng số thứ tự trong header để ghép các gói lại đúng thứ tự thành dữ liệu ban đầu.

## MTU: gói tin to tối đa bao nhiêu

Mỗi loại đường truyền chỉ chở được gói tin tới một cỡ nhất định. Cỡ lớn nhất của một gói IP đi qua card mạng gọi là **MTU** (Maximum Transmission Unit).

```bash
ip link show eth0
```

| Phần | Ý nghĩa |
|---|---|
| `ip link` | Xem các card mạng ([Bài 33](/bai/cau-hinh-mang)) |
| `show eth0` | Chỉ xem card `eth0` |

```text
5: eth0@if6: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP mode DEFAULT group default qlen 1000
    link/ether 52:50:65:7f:5f:cc brd ff:ff:ff:ff:ff:ff link-netnsid 0
```

`mtu 1500`: mỗi gói IP đi qua card này dài tối đa **1500 byte**, tính cả header. Đây là con số thường gặp của mạng dây (Ethernet) và Wi-Fi. Các phần khác của dòng này học ở [NW4](/bai/thiet-bi-mang).

## Xem tận mắt các gói tin: tcpdump

`tcpdump` bắt và in ra từng gói tin đi qua card mạng. Cài bằng `sudo apt install tcpdump`. Cần `sudo` vì nó đọc được mọi dữ liệu đi qua card.

Máy A đang tải một file lớn từ máy chủ web; bắt 3 gói dữ liệu đầu tiên:

```bash
sudo tcpdump -i eth0 -n -c 3 "src host 203.0.113.80 and greater 1000"
```

| Phần | Ý nghĩa |
|---|---|
| `sudo` | Chạy bằng quyền root ([Bài 8](/bai/sudo-va-root)) |
| `tcpdump` | Bắt gói tin đi qua card mạng và in ra mỗi gói một dòng |
| `-i eth0` | Bắt trên card `eth0` (**i**nterface) |
| `-n` | In địa chỉ và cổng dạng số, không đi tra tên |
| `-c 3` | Bắt đủ 3 gói thì dừng (**c**ount) |
| `"src host 203.0.113.80 and greater 1000"` | Bộ lọc: chỉ lấy gói **gửi từ** (`src host`) máy chủ web **và** (`and`) dài hơn 1000 byte (`greater 1000`), tức các gói chở dữ liệu |

```text
15:18:43.294451 IP 203.0.113.80.80 > 192.168.1.10.37266: Flags [.], seq 106300134:106301582, ack 4236018918, win 64, options [nop,nop,TS val 3855573876 ecr 3395970533], length 1448: HTTP: HTTP/1.1 200 OK
15:18:43.294489 IP 203.0.113.80.80 > 192.168.1.10.37266: Flags [.], seq 1448:2896, ack 1, win 64, options [nop,nop,TS val 3855573876 ecr 3395970533], length 1448: HTTP
15:18:43.294496 IP 203.0.113.80.80 > 192.168.1.10.37266: Flags [.], seq 2896:4344, ack 1, win 64, options [nop,nop,TS val 3855573876 ecr 3395970533], length 1448: HTTP
3 packets captured
```

Mỗi dòng là một gói. Các phần của **header** đọc được ngay trên dòng:

| Phần trên dòng | Thuộc | Nghĩa |
|---|---|---|
| `15:18:43.294451` | | Giờ bắt được gói |
| `IP` | Header IP | Gói IPv4 |
| `203.0.113.80.80` | Header IP và TCP | Nguồn: địa chỉ `203.0.113.80`, cổng `80` (cổng của máy chủ web, [NW10](/bai/port-tcp-udp)) |
| `> 192.168.1.10.37266` | Header IP và TCP | Đích: máy A, cổng `37266` của chương trình tải file |
| `seq 1448:2896` | Header TCP | Số thứ tự: gói này chở byte thứ 1448 tới 2896 của dữ liệu. Nhờ số này máy nhận ghép đúng thứ tự |
| `length 1448` | | **Payload**: gói chở 1448 byte dữ liệu |

Các chữ `Flags`, `ack`, `win`, `options` là thông tin điều khiển của TCP, học ở [NW10](/bai/port-tcp-udp).

### 1500 byte được dùng thế nào

Gói chở 1448 byte dữ liệu, còn MTU là 1500. Phần chênh lệch là header:

```minhhoa
├──────────────── 1500 byte (MTU) ────────────────┤
┌──────────┬──────────────┬─────────────────────────┐
│ IP: 20   │ TCP: 32      │ Dữ liệu: 1448           │
└──────────┴──────────────┴─────────────────────────┘
   header      header            payload
```

| Phần | Byte | Chứa gì |
|---|---|---|
| Header IP | 20 | Địa chỉ IP nguồn, đích, TTL, giao thức |
| Header TCP | 32 | Cổng nguồn, đích, số thứ tự… (20 byte cơ bản, cộng 12 byte tuỳ chọn ghi giờ `TS val`) |
| Payload | 1448 | Dữ liệu của file |

Khi đi trên dây, card mạng còn gắn thêm 14 byte header Ethernet (chứa địa chỉ MAC, [NW4](/bai/thiet-bi-mang)) nên mỗi khung dài 1514 byte. Mỗi lớp header thuộc một tầng của mô hình mạng ([NW5](/bai/mo-hinh-osi-tcp-ip)).

## Đo thật: file 10 MB thành bao nhiêu gói

`ip -s link` in thêm bộ đếm số gói và số byte mà card đã nhận, đã gửi. Xem bộ đếm trước, tải file 10 MB, rồi xem lại:

```bash
ip -s link show eth0
curl -s -o /dev/null -w "Tải về %{size_download} byte\n" http://203.0.113.80/file10mb.bin
ip -s link show eth0
```

| Phần | Ý nghĩa |
|---|---|
| `-s` | Kèm số liệu thống kê (**s**tatistics): số gói, số byte, số lỗi |
| `curl` | Tải một địa chỉ web ([MR24](/bai/kiem-tra-mang)) |
| `-s` của curl | Không in thanh tiến trình |
| `-o /dev/null` | Tải xong thì bỏ đi, không lưu file |
| `-w "Tải về %{size_download} byte\n"` | Tải xong in số byte đã tải (`%{size_download}`) |

```text
5: eth0@if6: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP mode DEFAULT group default qlen 1000
    link/ether 52:50:65:7f:5f:cc brd ff:ff:ff:ff:ff:ff link-netnsid 0
    RX:  bytes packets errors dropped  missed   mcast
      10987140    7407      0       0       0       0
    TX:  bytes packets errors dropped carrier collsns
        223881    3226      0       0       0       0
Tải về 10485760 byte
5: eth0@if6: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP mode DEFAULT group default qlen 1000
    link/ether 52:50:65:7f:5f:cc brd ff:ff:ff:ff:ff:ff link-netnsid 0
    RX:  bytes packets errors dropped  missed   mcast
      21951348   14652      0       0       0       0
    TX:  bytes packets errors dropped carrier collsns
        256976    3726      0       0       0       0
```

| Phần kết quả | Nghĩa |
|---|---|
| `RX` | Nhận vào (receive) |
| `TX` | Gửi đi (transmit) |
| `bytes`, `packets` | Tổng số byte, số gói từ lúc card bật |
| `errors`, `dropped` | Số gói lỗi, bị bỏ. Ở đây đều 0 |

Tính hiệu số trước và sau:

| | Trước | Sau | Trong lúc tải |
|---|---|---|---|
| Gói nhận (RX packets) | 7.407 | 14.652 | **7.245 gói** |
| Byte nhận (RX bytes) | 10.987.140 | 21.951.348 | 10.964.208 byte |
| Gói gửi (TX packets) | 3.226 | 3.726 | 500 gói |

Đọc kết quả:

- File 10 MB = **10.485.760 byte**. Chia cho 1448 byte mỗi gói được khoảng **7.242 gói**. Đo thật nhận **7.245 gói**: vài gói thêm là gói bắt tay mở và đóng kết nối, gói chở phần đầu câu trả lời HTTP.
- Byte nhận (10.964.208) nhiều hơn cỡ file (10.485.760) gần 480 nghìn byte. Đó là header: mỗi gói tốn thêm 66 byte (14 Ethernet + 20 IP + 32 TCP).
- Máy A chỉ gửi đi 500 gói. Đó là gói **xác nhận** "tôi đã nhận tới byte thứ N" của TCP. Một gói xác nhận báo nhận cho nhiều gói cùng lúc, nên không cần trả lời từng gói ([NW10](/bai/port-tcp-udp)).

## Vì sao phải chia nhỏ

Chia nhỏ **không** làm tín hiệu chạy trong dây nhanh hơn. Nhưng nó làm cả mạng chạy nhanh và bền hơn:

| Lý do | Giải thích | Nếu gửi cả khối 10 MB liền |
|---|---|---|
| Đường truyền có giới hạn cỡ (MTU) | Card và đường truyền chỉ nhận gói tới 1500 byte | Không gửi được |
| Mất thì chỉ gửi lại phần mất | Nhiễu sóng làm hỏng một gói 1448 byte thì chỉ gửi lại gói đó | Hỏng 1 bit cũng phải gửi lại cả 10 MB |
| Nhiều người dùng chung đường | Gói của nhiều máy, nhiều ứng dụng xen kẽ nhau trên cùng đường truyền | Một người tải file lớn thì mọi người khác phải chờ |
| Các chặng làm việc cùng lúc | Router nhận xong gói nào là chuyển tiếp gói đó ngay, trong khi gói sau đang tới | Mỗi router phải nhận đủ cả khối rồi mới chuyển tiếp |
| Các gói có thể đi đường khác nhau | Một đường tắc thì các gói sau đi đường khác | Cả khối phải chờ |

Ví dụ tính tay cho lý do "các chặng làm việc cùng lúc". File 10 MB đi qua 3 đoạn đường, mỗi đoạn tốc độ 100 Mbit/s (bỏ qua mọi thời gian khác):

| Cách gửi | Thời gian |
|---|---|
| Cả khối | Mỗi đoạn mất 80 Mbit ÷ 100 Mbit/s = 0,8 giây, và đoạn sau phải chờ đoạn trước xong. Tổng **khoảng 2,4 giây** |
| Chia gói | Khi gói thứ hai đang đi đoạn 1 thì gói thứ nhất đã đi đoạn 2. Ba đoạn chạy song song. Tổng **khoảng 0,8 giây**, chỉ cộng thêm chút thời gian của gói cuối |

Cái giá phải trả là header: mỗi gói tốn thêm khoảng 66 byte, tức khoảng 4,5% như phép đo ở trên.

### Gói quá to thì bị chia tiếp

Nếu một gói IP to hơn MTU, máy gửi chia nó thành nhiều mảnh (gọi là **phân mảnh**, fragment). Thử ping với 3000 byte dữ liệu:

```bash
sudo tcpdump -i eth0 -n -v -c 3 "icmp and src host 192.168.1.10"
ping -c 1 -s 3000 203.0.113.80
```

| Phần | Ý nghĩa |
|---|---|
| `-s 3000` | Mỗi gói ping chở 3000 byte dữ liệu (**s**ize), thay vì 56 như mặc định |
| `-v` | Với tcpdump: in chi tiết hơn (**v**erbose), có cả các trường của header IP |
| `icmp and src host 192.168.1.10` | Chỉ bắt gói ping (giao thức ICMP) do máy A gửi đi |

Chạy `tcpdump` ở một cửa sổ terminal, nó đứng chờ gói tin; rồi chạy `ping` ở cửa sổ khác. Kết quả của `tcpdump`:

```text
15:18:45.438874 IP (tos 0x0, ttl 64, id 15078, offset 0, flags [+], proto ICMP (1), length 1500)
    192.168.1.10 > 203.0.113.80: ICMP echo request, id 869, seq 1, length 1480
15:18:45.438906 IP (tos 0x0, ttl 64, id 15078, offset 1480, flags [+], proto ICMP (1), length 1500)
    192.168.1.10 > 203.0.113.80: ip-proto-1
15:18:45.438910 IP (tos 0x0, ttl 64, id 15078, offset 2960, flags [none], proto ICMP (1), length 68)
    192.168.1.10 > 203.0.113.80: ip-proto-1
```

| Phần | Nghĩa |
|---|---|
| `id 15078` | Ba mảnh cùng số id: chúng là một gói bị chia ra |
| `offset 0`, `1480`, `2960` | Mảnh này bắt đầu ở byte thứ mấy của gói gốc |
| `flags [+]` | Còn mảnh sau nữa. Mảnh cuối là `[none]` |
| `length 1500`, `1500`, `68` | Mỗi mảnh vừa MTU. Trừ 20 byte header IP, dữ liệu là 1480 + 1480 + 48 = 3008 byte (3000 byte ping cộng 8 byte header ICMP) |

Máy nhận ghép ba mảnh lại rồi mới trả lời. TCP tránh việc phân mảnh này bằng cách tự cắt dữ liệu vừa cỡ (1448 byte) ngay từ đầu.

```nho
gói tin → header (địa chỉ, cổng, số thứ tự) + payload (dữ liệu)
MTU → gói IP to tối đa bao nhiêu byte, thường 1500
ip -s link → đếm số gói, số byte card đã nhận và gửi
tcpdump → xem từng gói tin đi qua card
chia nhỏ → dùng chung đường, sửa lỗi rẻ, các chặng chạy song song
```

## Thực hành

1. Xem MTU các card mạng trên máy bạn bằng `ip link`. Card `lo` có MTU bao nhiêu? Vì sao nó lớn hơn hẳn?

   <details>
   <summary>Xem đáp án</summary>

   Card `lo` thường có `mtu 65536`. Gói gửi qua `lo` không đi ra dây hay sóng nào, chỉ chuyển trong bộ nhớ của máy, nên không bị giới hạn 1500 như Ethernet và Wi-Fi.

   </details>

2. Chạy `ip -s link show` cho card mạng chính, mở một video trên trình duyệt một lúc, rồi chạy lại. Số gói nhận (RX) tăng bao nhiêu?

   <details>
   <summary>Xem đáp án</summary>

   Lấy số `packets` ở dòng RX lần sau trừ lần trước. Xem video vài phút thường nhận hàng chục nghìn gói trở lên. Chia số byte tăng cho số gói tăng sẽ được khoảng 1.400–1.500 byte mỗi gói.

   </details>

3. Một file 1 MB (1.048.576 byte) gửi qua TCP với 1448 byte dữ liệu mỗi gói thì cần ít nhất bao nhiêu gói dữ liệu?

   <details>
   <summary>Xem đáp án</summary>

   1.048.576 ÷ 1448 ≈ 724,2, làm tròn lên **725 gói**.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Gói tin | Một phần nhỏ của dữ liệu, gắn header để mạng biết đưa đi đâu |
| Header / payload | Thông tin điều khiển / dữ liệu thật |
| MTU | Cỡ gói IP tối đa, thường 1500 byte. TCP chở 1448 byte dữ liệu mỗi gói |
| 10 MB | Khoảng 7.200 gói |
| Vì sao chia | Vừa MTU, gửi lại ít, dùng chung đường, các chặng chạy song song |
| `ip -s link show eth0` | Đếm gói và byte đã nhận, đã gửi |
| `sudo tcpdump -i eth0 -n -c 3` | Bắt và xem 3 gói tin |

**Học kỹ:** gói tin gồm header và payload; MTU 1500 byte; bốn lý do phải chia nhỏ; xem gói bằng `tcpdump -i … -n -c …`.

**Biết qua:** con số chính xác của phép đo 10 MB, phân mảnh IP (id, offset, cờ).

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 791](https://www.rfc-editor.org/rfc/rfc791.html): chuẩn IPv4: header 20 byte, phân mảnh (id, offset, cờ).
- [RFC 894](https://www.rfc-editor.org/rfc/rfc894.html): IP trên Ethernet: gói tối đa 1500 byte.
- [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html): chuẩn TCP: header, số thứ tự, MSS.
- [tcpdump(1)](https://www.tcpdump.org/manpages/tcpdump.1.html): tuỳ chọn của `tcpdump`.
- [pcap-filter(7)](https://www.tcpdump.org/manpages/pcap-filter.7.html): cú pháp bộ lọc như `icmp and src host …`.
- [ip-link(8)](https://man7.org/linux/man-pages/man8/ip-link.8.html): `ip -s link`.
