---
summary: Vì sao mạng được chia thành tầng; mô hình OSI 7 tầng và mô hình TCP/IP 4 tầng, từng tầng làm gì, ví dụ, thiết bị, đơn vị dữ liệu; vì sao có hai mô hình và ngày nay dùng cái nào vào việc gì; đóng gói dữ liệu qua các tầng; mổ một gói tin HTTP thật bằng tcpdump để thấy header của từng tầng.
minutes: 45
commands: [tcpdump -e -v, ip link, ip addr, ss, curl]
quiz:
  - q: "Mô hình nào là bộ giao thức thật sự chạy trên Internet ngày nay?"
    options: ["OSI", "TCP/IP", "Cả hai chạy song song", "Không cái nào"]
    answer: 1
    explain: "Internet chạy bộ giao thức TCP/IP (IP, TCP, UDP, HTTP, DNS…). OSI là mô hình tham chiếu: dùng để học và để gọi tên các tầng."
  - q: "Switch làm việc chủ yếu ở tầng nào của OSI, dựa vào địa chỉ gì?"
    options: ["Tầng 1, tín hiệu điện", "Tầng 2 (Data Link), địa chỉ MAC", "Tầng 3 (Network), địa chỉ IP", "Tầng 7, tên miền"]
    answer: 1
    explain: "Switch chuyển khung (frame) theo địa chỉ MAC: tầng 2. Router chuyển gói theo địa chỉ IP: tầng 3."
  - q: "Tầng Application của TCP/IP gộp những tầng nào của OSI?"
    options: ["1 và 2", "3 và 4", "5, 6 và 7", "Chỉ tầng 7"]
    answer: 2
    explain: "TCP/IP không tách riêng Session (5) và Presentation (6): ứng dụng tự lo các việc đó (ví dụ TLS mã hoá, HTTP giữ phiên)."
  - q: "Khi dữ liệu đi từ ứng dụng xuống card mạng, mỗi tầng làm gì với nó?"
    options: ["Xoá bớt dữ liệu", "Gắn thêm header của tầng mình vào phía trước (đóng gói)", "Mã hoá toàn bộ", "Không làm gì"]
    answer: 1
    explain: "Đi xuống, mỗi tầng gói phần của tầng trên lại và dán header của mình (đóng gói). Ở máy nhận, đi lên, mỗi tầng bóc header của mình ra."
  - q: "Trong gói tcpdump, phần `192.168.1.10.48804 > 203.0.113.80.80` chứa thông tin của hai tầng nào?"
    options: ["Tầng 1 và 2", "Tầng Network (địa chỉ IP) và Transport (cổng)", "Tầng 6 và 7", "Chỉ tầng 2"]
    answer: 1
    explain: "`192.168.1.10` và `203.0.113.80` là địa chỉ IP (tầng 3). `.48804` và `.80` là số cổng (tầng 4)."
---

Gửi một trang web qua mạng là việc rất phức tạp: biến chữ thành tín hiệu, tìm đường qua nhiều router, chia gói, sửa lỗi, giao đúng chương trình. Người ta chia việc đó thành nhiều **tầng**, mỗi tầng lo một phần. Có **hai mô hình** mô tả các tầng: **OSI** (7 tầng) và **TCP/IP** (4 tầng). Bài này học cả hai, và trả lời câu hỏi vì sao lại có hai.

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet).

## Vì sao phải chia tầng

Ví dụ gửi một lá thư qua công ty:

| Người | Việc | Không cần biết |
|---|---|---|
| Bạn | Viết nội dung thư | Thư đi đường nào |
| Thư ký | Cho vào phong bì, ghi địa chỉ người nhận | Nội dung thư; xe nào chở |
| Bưu điện | Chọn tuyến, chuyển qua các bưu cục | Nội dung thư |
| Xe chở thư | Chở bao thư từ bưu cục này sang bưu cục kia | Ai gửi cho ai |

Mỗi người chỉ làm việc của mình, dùng dịch vụ của người bên dưới và phục vụ người bên trên. Mạng cũng vậy:

| Lợi ích | Ví dụ |
|---|---|
| Mỗi tầng một việc, dễ hiểu, dễ làm | Người viết trình duyệt không cần biết cách phát sóng Wi-Fi |
| Thay một tầng không ảnh hưởng tầng khác | Đổi từ cắm dây sang Wi-Fi, trang web vẫn mở như cũ |
| Hãng khác nhau làm việc được với nhau | Laptop hãng này, router hãng kia, máy chủ hãng khác vẫn nói chuyện được vì cùng theo các tầng |
| Tìm lỗi theo từng tầng | Cáp có cắm không? Có IP chưa? Cổng có mở không? Trang có lỗi không? |

## Mô hình OSI: 7 tầng

**OSI** (Open Systems Interconnection, kết nối các hệ thống mở) là mô hình 7 tầng của tổ chức tiêu chuẩn quốc tế ISO, ban hành thành chuẩn ISO 7498 năm 1984. Tầng 1 ở dưới cùng (gần dây cáp), tầng 7 ở trên cùng (gần người dùng).

| Tầng | Tên | Làm gì | Ví dụ | Đơn vị dữ liệu | Thiết bị |
|---|---|---|---|---|---|
| 7 | **Application** (ứng dụng) | Dịch vụ mạng cho chương trình | HTTP, DNS, SSH, SMTP | Dữ liệu | |
| 6 | **Presentation** (trình bày) | Biểu diễn dữ liệu: mã hoá, nén, bảng mã chữ | TLS mã hoá, UTF-8, JPEG | Dữ liệu | |
| 5 | **Session** (phiên) | Mở, giữ, đóng một phiên làm việc giữa hai bên | Giữ phiên đăng nhập | Dữ liệu | |
| 4 | **Transport** (giao vận) | Chuyển dữ liệu giữa hai **chương trình**: chia đoạn, đánh số, gửi lại khi mất | TCP, UDP, số **cổng** | Segment (TCP), datagram (UDP) | Tường lửa, cân bằng tải tầng 4 |
| 3 | **Network** (mạng) | Đánh địa chỉ và chọn đường giữa **các mạng** | IP, ICMP, địa chỉ **IP** | Packet (gói) | **Router** |
| 2 | **Data Link** (liên kết dữ liệu) | Chuyển dữ liệu trong **một đoạn mạng** (một LAN) | Ethernet, Wi-Fi, địa chỉ **MAC**, ARP | Frame (khung) | **Switch**, card mạng |
| 1 | **Physical** (vật lý) | Biến bit 0 và 1 thành tín hiệu và truyền đi | Cáp đồng, cáp quang, sóng Wi-Fi | Bit | Cáp, hub, bộ phát sóng |

Cách nhớ theo câu hỏi mỗi tầng trả lời:

| Tầng | Trả lời câu hỏi |
|---|---|
| 7 Application | Muốn làm gì? (lấy trang web, đăng nhập SSH) |
| 6 Presentation | Dữ liệu viết theo dạng nào, có mã hoá không? |
| 5 Session | Cuộc nói chuyện này bắt đầu, kết thúc khi nào? |
| 4 Transport | Giao cho **chương trình nào** trên máy đích (cổng nào), có cần đảm bảo đến đủ không? |
| 3 Network | Giao cho **máy nào** (IP nào), đi qua những mạng nào? |
| 2 Data Link | Trong đoạn mạng này, giao cho **card nào** (MAC nào)? |
| 1 Physical | Truyền tín hiệu bằng gì? |

## Mô hình TCP/IP: 4 tầng

**TCP/IP** là mô hình của **bộ giao thức Internet**: chính các giao thức đang chạy trên mạng hằng ngày. Nó gộp các tầng của OSI lại còn 4:

| Tầng TCP/IP | Làm gì | Giao thức | Tương ứng OSI |
|---|---|---|---|
| **Application** (ứng dụng) | Mọi việc của chương trình, kể cả mã hoá, giữ phiên | HTTP, HTTPS, DNS, SSH, DHCP | 5, 6, 7 |
| **Transport** (giao vận) | Giao đúng chương trình (cổng), tin cậy hay không | TCP, UDP | 4 |
| **Internet** | Địa chỉ IP, chọn đường qua các mạng | IP, ICMP | 3 |
| **Link** (còn gọi Network Access, truy cập mạng) | Gửi trong một đoạn mạng, qua dây hoặc sóng | Ethernet, Wi-Fi, ARP | 1, 2 |

```minhhoa
      OSI (7 tầng)               TCP/IP (4 tầng)
 ┌──────────────────┐
 │ 7 Application    │
 ├──────────────────┤       ┌──────────────────┐
 │ 6 Presentation   │  ───> │ Application      │
 ├──────────────────┤       │                  │
 │ 5 Session        │       └──────────────────┘
 ├──────────────────┤       ┌──────────────────┐
 │ 4 Transport      │  ───> │ Transport        │
 ├──────────────────┤       ├──────────────────┤
 │ 3 Network        │  ───> │ Internet         │
 ├──────────────────┤       ├──────────────────┤
 │ 2 Data Link      │  ───> │ Link             │
 │ 1 Physical       │       │ (Network Access) │
 └──────────────────┘       └──────────────────┘
```

Một số sách dùng mô hình **5 tầng**: giống TCP/IP nhưng tách tầng Link thành Data Link và Physical như OSI. Cả ba cách chia đều nói về cùng một thứ.

## Vì sao có hai mô hình

Hai mô hình ra đời từ **hai cách làm ngược nhau**, gần như cùng thời điểm.

| | TCP/IP | OSI |
|---|---|---|
| Ai làm | Các nhà nghiên cứu của mạng ARPANET (mạng do Bộ Quốc phòng Mỹ tài trợ, tiền thân của Internet) | Tổ chức tiêu chuẩn quốc tế ISO, với đại diện nhiều nước và nhiều hãng |
| Cách làm | **Làm giao thức trước**, cho chạy thật, sửa dần; mô hình tầng được mô tả sau | **Vẽ mô hình trước** trên giấy cho mọi loại mạng, rồi mới định ra giao thức theo mô hình |
| Mốc thời gian | Ngày 1/1/1983, ARPANET chuyển hẳn sang TCP/IP. Các tầng được ghi thành văn bản trong RFC 1122 và 1123 (năm 1989) | Chuẩn ISO 7498 ban hành năm 1984; các giao thức OSI ra đời chậm, phức tạp |
| Kết quả | Đã chạy được, miễn phí, có sẵn trong hệ điều hành Unix BSD, nên Internet lớn lên trên TCP/IP | Phần lớn bộ giao thức OSI không được dùng rộng rãi (chỉ vài thứ còn sống, như giao thức định tuyến IS-IS, nay vẫn dùng để định tuyến IP); **mô hình** 7 tầng thì ở lại |

Vì vậy ngày nay **mỗi mô hình có một vai trò**:

| Mô hình | Dùng vào việc |
|---|---|
| **TCP/IP** | Mô tả các giao thức **thật sự chạy**: máy của bạn, router, máy chủ đều chạy IP, TCP, UDP, HTTP… |
| **OSI** | **Ngôn ngữ chung** để học và để nói chuyện: chia việc chi tiết hơn (tách riêng tầng 1, 2, 5, 6) nên dễ giảng và dễ gọi tên. Dân mạng nói "switch tầng 2", "router tầng 3", "cân bằng tải tầng 4" hay "tầng 7", "lỗi tầng 1 (cáp lỏng)" đều là đánh số theo OSI |

Nói ngắn: **TCP/IP là cái đang chạy, OSI là cái để gọi tên**. Học OSI để hiểu và trao đổi; làm việc thật thì gặp các giao thức của TCP/IP.

## Đóng gói: dữ liệu đi xuống, đi lên qua các tầng

Ở máy gửi, dữ liệu đi **từ trên xuống**. Mỗi tầng giữ nguyên phần của tầng trên và **dán thêm header** của mình vào phía trước. Việc này gọi là **đóng gói** (encapsulation). Ở máy nhận, dữ liệu đi **từ dưới lên**, mỗi tầng **bóc** header của mình ra rồi đưa phần còn lại lên trên.

```minhhoa
Application  │                     [ GET / HTTP/1.1 … ]
Transport    │           [ TCP ]   [ GET / HTTP/1.1 … ]
Internet     │     [ IP ][ TCP ]   [ GET / HTTP/1.1 … ]
Link         │ [Eth][ IP ][ TCP ]  [ GET / HTTP/1.1 … ]
             ▼  tín hiệu đi trên dây / sóng
```

| Header | Do tầng nào dán | Chứa gì quan trọng |
|---|---|---|
| Ethernet | Link | MAC nguồn, MAC đích |
| IP | Internet | IP nguồn, IP đích, TTL, giao thức bên trong (TCP hay UDP) |
| TCP | Transport | Cổng nguồn, cổng đích, số thứ tự, cờ |
| (dữ liệu) | Application | Yêu cầu HTTP |

Router chỉ cần bóc tới header IP để biết chuyển đi đâu; switch chỉ cần đọc header Ethernet. Chỉ máy đích mới bóc hết tới dữ liệu HTTP.

## Mổ một gói tin thật

Máy A gửi yêu cầu web tới máy chủ `203.0.113.80`. Bắt đúng gói chở yêu cầu HTTP, in đủ header các tầng:

```bash
sudo tcpdump -i eth0 -n -e -v -K -c 1 "dst port 80 and tcp[tcpflags] & tcp-push != 0"
```

| Phần | Ý nghĩa |
|---|---|
| `tcpdump` | Bắt và in gói tin ([NW2](/bai/goi-tin)) |
| `-i eth0` | Bắt trên card `eth0` |
| `-n` | Để địa chỉ, cổng ở dạng số |
| `-e` | In thêm header Ethernet: địa chỉ MAC (tầng 2) |
| `-v` | In chi tiết header IP (TTL, độ dài…) |
| `-K` | Không kiểm tra checksum (tránh báo "checksum sai" giả do card ảo tính checksum hộ) |
| `-c 1` | Bắt 1 gói |
| `"dst port 80 and tcp[tcpflags] & tcp-push != 0"` | Bộ lọc: gói gửi **tới** cổng 80 và có cờ PUSH (gói chở dữ liệu), tức gói chở yêu cầu HTTP |

Chạy lệnh trên ở một terminal, rồi ở terminal khác chạy `curl -s -o /dev/null http://203.0.113.80/`:

```text
15:24:23.051178 52:50:65:7f:5f:cc > fa:96:2a:6d:1b:ec, ethertype IPv4 (0x0800), length 141: (tos 0x0, ttl 64, id 56289, offset 0, flags [DF], proto TCP (6), length 127)
    192.168.1.10.48804 > 203.0.113.80.80: Flags [P.], seq 1103073884:1103073959, ack 3917079575, win 63, options [nop,nop,TS val 3328582004 ecr 959773261], length 75: HTTP, length: 75
	GET / HTTP/1.1
	Host: 203.0.113.80
	User-Agent: curl/8.5.0
	Accept: */*
```

Tách theo tầng:

| Tầng (TCP/IP) | Tầng OSI | Phần trong gói | Nghĩa |
|---|---|---|---|
| Link | 2 | `52:50:65:7f:5f:cc > fa:96:2a:6d:1b:ec` | MAC nguồn là card của máy A, MAC đích là card của **router** (không phải của máy chủ web: máy chủ ở mạng khác, nên khung chỉ gửi tới router trong LAN, [NW9](/bai/default-gateway)) |
| Link | 2 | `ethertype IPv4 (0x0800)` | Bên trong khung là gói IPv4 |
| Link | 2 | `length 141` | Cả khung dài 141 byte |
| Internet | 3 | `ttl 64` | Còn qua được 64 router |
| Internet | 3 | `flags [DF]` | Không được phân mảnh gói này (**D**on't **F**ragment, [NW2](/bai/goi-tin)) |
| Internet | 3 | `proto TCP (6)` | Bên trong gói IP là đoạn TCP |
| Internet | 3 | `length 127` | Gói IP dài 127 byte (= 141 − 14 byte header Ethernet) |
| Internet | 3 | `192.168.1.10` > `203.0.113.80` | IP nguồn là máy A, IP đích là máy chủ web |
| Transport | 4 | `.48804` > `.80` | Cổng nguồn 48804 (của curl), cổng đích 80 (của nginx) |
| Transport | 4 | `Flags [P.]`, `seq`, `ack` | Cờ và số thứ tự của TCP ([NW10](/bai/port-tcp-udp)) |
| Application | 5–7 | `GET / HTTP/1.1` … | Yêu cầu HTTP, 75 byte (`length 75`) |

Cộng lại: 14 (Ethernet) + 20 (IP) + 32 (TCP) + 75 (HTTP) = 141 byte, đúng độ dài khung.

## Lệnh Linux nhìn vào tầng nào

Khi mạng có lỗi, đi **từ dưới lên** ([MR24](/bai/kiem-tra-mang)):

| Tầng | Câu hỏi | Lệnh |
|---|---|---|
| 1–2 | Card có bật, có liên kết (`LOWER_UP`) không? | `ip link` ([NW4](/bai/thiet-bi-mang)) |
| 3 | Có địa chỉ IP chưa? Có đường ra ngoài không? Máy kia có trả lời không? | `ip addr`, `ip route`, `ping` |
| 4 | Dịch vụ có đang chờ ở cổng không? | `ss -tln` ([NW3](/bai/client-server)) |
| 7 | Ứng dụng trả lời đúng không? Tên miền có ra IP không? | `curl -v`, `dig` ([NW12](/bai/dns-nat)) |

```nho
OSI → 7 tầng, ngôn ngữ chung để học và gọi tên (switch tầng 2, router tầng 3)
TCP/IP → 4 tầng, các giao thức thật sự chạy trên Internet
vì sao hai mô hình → TCP/IP làm trước và chạy được; OSI vẽ chuẩn trước, giao thức không thắng
đóng gói → đi xuống mỗi tầng dán header, đi lên mỗi tầng bóc header
tầng 2 MAC · tầng 3 IP · tầng 4 cổng · tầng 7 ứng dụng
```

## Thực hành

1. Xếp các thứ sau vào tầng OSI: cáp quang, địa chỉ MAC, router, cổng 443, HTTP, switch, địa chỉ IP, TCP.

   <details>
   <summary>Xem đáp án</summary>

   | Tầng | Thứ |
   |---|---|
   | 1 Physical | Cáp quang |
   | 2 Data Link | Địa chỉ MAC, switch |
   | 3 Network | Địa chỉ IP, router |
   | 4 Transport | TCP, cổng 443 |
   | 7 Application | HTTP |

   </details>

2. Trang web không mở được. Bạn kiểm tra theo thứ tự tầng nào trước, tầng nào sau, bằng lệnh gì?

   <details>
   <summary>Xem đáp án</summary>

   Từ dưới lên: `ip link` (card có `UP`, `LOWER_UP` không) → `ip addr` (có IP chưa), `ip route` (có `default via` chưa), `ping` tới router rồi tới một IP ngoài Internet → kiểm tra DNS bằng `dig` → `curl -v` tới trang web để xem lỗi ở phía ứng dụng.

   </details>

3. Trong gói tin mổ ở trên, vì sao MAC đích là MAC của router, trong khi IP đích là của máy chủ web?

   <details>
   <summary>Xem đáp án</summary>

   MAC chỉ dùng trong một đoạn mạng. Máy chủ web nằm ở mạng khác nên máy A không gửi thẳng được; nó gửi khung cho router (MAC của router), còn IP đích giữ nguyên là máy chủ web để router biết chuyển tiếp đi đâu.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Chia tầng | Mỗi tầng một việc, thay một tầng không ảnh hưởng tầng khác |
| OSI | 7 tầng: Physical, Data Link, Network, Transport, Session, Presentation, Application |
| TCP/IP | 4 tầng: Link, Internet, Transport, Application |
| Vì sao hai | TCP/IP chạy thật; OSI là mô hình tham chiếu để học và gọi tên |
| Đóng gói | Mỗi tầng dán header đi xuống, bóc header đi lên |
| Địa chỉ theo tầng | MAC (2), IP (3), cổng (4) |
| `tcpdump -e -v` | Xem header Ethernet, IP, TCP của một gói |

**Học kỹ:** tên và việc của 7 tầng OSI, 4 tầng TCP/IP, hai mô hình khớp nhau ra sao, vì sao có hai mô hình, đóng gói qua các tầng.

**Biết qua:** các mốc lịch sử, mô hình 5 tầng, đọc từng byte header trong `tcpdump -e -v`.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [ITU-T X.200 (1994)](https://www.itu.int/rec/T-REC-X.200-199407-I/en): chuẩn mô hình tham chiếu OSI 7 tầng, tải PDF miễn phí.
- [RFC 1085, mục tham khảo](https://www.rfc-editor.org/rfc/rfc1085.html): ghi mô hình OSI ISO 7498 ban hành tháng 10/1984.
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): 4 tầng của bộ giao thức Internet: Link, Internet, Transport, Application.
- [RFC 801](https://www.rfc-editor.org/rfc/rfc801.html): kế hoạch chuyển ARPANET sang TCP/IP, mốc 1/1/1983.
- [Internet Society: A Brief History of the Internet](https://www.internetsociety.org/internet/history-internet/brief-history-internet/): ARPANET chuyển sang TCP/IP ngày 1/1/1983; TCP/IP được đưa vào Unix BSD.
- [RFC 1195](https://www.rfc-editor.org/rfc/rfc1195.html): dùng giao thức IS-IS của OSI để định tuyến IP.
- [tcpdump(1)](https://www.tcpdump.org/manpages/tcpdump.1.html): `tcpdump -e -v`.
