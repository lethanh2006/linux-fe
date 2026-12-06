---
summary: Mạng máy tính là gì và gồm những thành phần nào; LAN, WAN, Internet khác nhau ra sao; nhà mạng (ISP) làm gì; cái router Wi-Fi ở nhà thật ra gồm những thiết bị nào; một yêu cầu đi từ laptop tới máy chủ Google rồi quay về như thế nào. Thử bằng ping, traceroute, ip route.
minutes: 35
commands: [ping, traceroute, ip route]
quiz:
  - q: "Hai laptop cùng bắt một mạng Wi-Fi ở nhà thì chúng thuộc loại mạng nào?"
    options: ["WAN", "Cùng một mạng LAN", "Không thuộc mạng nào, phải đi qua Internet", "Mạng của nhà mạng"]
    answer: 1
    explain: "Các thiết bị nối vào cùng một router Wi-Fi (hay cùng một switch) ở nhà nằm chung một mạng LAN, nói chuyện được với nhau trực tiếp mà không cần ra Internet."
  - q: "Công ty có văn phòng Hà Nội và TP.HCM, mỗi nơi một mạng LAN. Mạng nối hai văn phòng với nhau gọi là gì?"
    options: ["LAN", "WAN", "Loopback", "Switch"]
    answer: 1
    explain: "WAN (mạng diện rộng) nối các mạng LAN ở những nơi cách xa nhau. Đường nối thường thuê của nhà mạng."
  - q: "Nhà mạng (ISP) như Viettel, VNPT, FPT làm việc gì cho mạng ở nhà bạn?"
    options: ["Cấp địa chỉ MAC cho laptop", "Nối mạng LAN ở nhà ra Internet và chuyển gói tin đi tiếp", "Lắp switch trong laptop", "Chỉ bán máy tính"]
    answer: 1
    explain: "Router nhà bạn cắm vào đường cáp của nhà mạng. Mọi gói tin đi ra Internet đều qua hệ thống của nhà mạng, rồi nhà mạng chuyển tiếp sang các mạng khác."
  - q: "Trong kết quả ping, ttl=64 khi ping máy cùng LAN nhưng ttl=63 khi ping máy ở mạng ngoài. Vì sao?"
    options: ["Máy ngoài chậm hơn 1 ms", "Mỗi router gói tin đi qua trừ TTL đi 1; gói ra mạng ngoài đi qua 1 router", "TTL là số gói bị mất", "Ngẫu nhiên"]
    answer: 1
    explain: "TTL (time to live) là số router tối đa gói tin còn được đi qua. Mỗi router trừ 1. Từ 64 còn 63 nghĩa là gói trả lời đã đi qua đúng 1 router."
  - q: "Dòng `default via 192.168.1.1 dev eth0` trong `ip route` nói gì?"
    options: ["IP của máy là 192.168.1.1", "Gói tin tới mọi nơi ngoài mạng LAN thì gửi cho router 192.168.1.1", "Máy đang tắt card eth0", "DNS là 192.168.1.1"]
    answer: 1
    explain: "`default` là đường mặc định cho mọi đích không có đường riêng. `via 192.168.1.1` là gửi qua router đó. Đây chính là cửa ra Internet của máy."
---

Phần 3 học mạng máy tính từ gốc. Bài này trả lời câu hỏi đầu tiên: **mạng là gì**, có những loại mạng nào, và một yêu cầu như "mở trang google.com" đi qua những đâu.

> Kết quả lệnh trong các bài Networking chạy thật trên một **mạng thử** dựng bằng Ubuntu 24.04. Các máy trong mạng thử là máy ảo nhẹ (network namespace) chạy chung trên một máy Linux, vì vậy tên card mạng là `eth0@if6` chứ không phải `ens3` hay `wlp1s0` như máy thật. Dải `203.0.113.0/24` là dải địa chỉ dành riêng để viết tài liệu, không có trên Internet thật: ở đây nó đóng vai "Internet".

```minhhoa
  Máy A               Máy B
  192.168.1.10        192.168.1.20
       │                   │
       └────────┬──────────┘
             Switch          ← mạng LAN 192.168.1.0/24
                │
         192.168.1.1 (eth0)
             Router
         203.0.113.2 (eth1)
                │            ← phía ngoài, đóng vai Internet
       Máy chủ web 203.0.113.80
```

## Mạng máy tính là gì

**Mạng máy tính** là hai hay nhiều thiết bị được nối với nhau để gửi dữ liệu qua lại. Giống hệ thống bưu điện: có người gửi, người nhận, đường đi, bưu cục trung chuyển, và quy định ghi địa chỉ trên phong bì.

| Thành phần | Là gì | Ví dụ | Giống bưu điện |
|---|---|---|---|
| Thiết bị đầu cuối | Máy gửi và nhận dữ liệu | Laptop, điện thoại, máy chủ web | Người gửi, người nhận |
| Đường truyền | Thứ chở tín hiệu | Cáp mạng, sóng Wi-Fi, cáp quang | Đường xá |
| Thiết bị mạng | Máy chuyển dữ liệu đi đúng chỗ | Switch, router (bài [NW4](/bai/thiet-bi-mang)) | Bưu cục trung chuyển |
| Địa chỉ | Để biết gửi cho ai | Địa chỉ IP, địa chỉ MAC | Địa chỉ trên phong bì |
| Giao thức | Quy tắc nói chuyện mà hai bên cùng theo | IP, TCP, HTTP | Quy định cách ghi phong bì, cách gửi bảo đảm |

Mạng được chia theo **phạm vi**: nhỏ trong một nhà là LAN, nối nhiều nơi xa là WAN, nối cả thế giới là Internet.

## LAN: mạng cục bộ

**LAN** (Local Area Network, mạng cục bộ) là mạng trong một phạm vi nhỏ: một nhà, một văn phòng, một tầng của trường học.

| Đặc điểm | Giải thích |
|---|---|
| Phạm vi nhỏ | Trong một toà nhà, thường do chính bạn hoặc công ty bạn quản lý |
| Nói chuyện trực tiếp | Các máy trong cùng LAN gửi dữ liệu thẳng cho nhau, không phải đi ra Internet |
| Thiết bị nối | **Switch** (cắm dây) hoặc **router Wi-Fi** (vừa cắm dây vừa phát sóng) |
| Nhanh | Ít chặng, thời gian đi và về chỉ khoảng một mili giây trở xuống |

Ví dụ: laptop và điện thoại cùng bắt Wi-Fi ở nhà là cùng một LAN. Bạn có thể chiếu video từ điện thoại lên TV, hay in qua máy in Wi-Fi, mà không cần Internet.

Thử trên mạng thử: máy A (`192.168.1.10`) gửi gói tin hỏi thăm máy B (`192.168.1.20`) cùng LAN.

```bash
ping -c 3 192.168.1.20
```

| Phần | Ý nghĩa |
|---|---|
| `ping` | Gửi gói tin hỏi thăm tới một máy và chờ nó trả lời. Có trả lời là hai máy nói chuyện được với nhau |
| `-c 3` | Gửi đúng 3 lần rồi dừng (**c**ount). Không có `-c` thì ping chạy mãi tới khi bấm `Ctrl+C` |
| `192.168.1.20` | Địa chỉ IP của máy cần hỏi thăm (máy B) |

```text
PING 192.168.1.20 (192.168.1.20) 56(84) bytes of data.
64 bytes from 192.168.1.20: icmp_seq=1 ttl=64 time=0.039 ms
64 bytes from 192.168.1.20: icmp_seq=2 ttl=64 time=0.070 ms
64 bytes from 192.168.1.20: icmp_seq=3 ttl=64 time=0.055 ms

--- 192.168.1.20 ping statistics ---
3 packets transmitted, 3 received, 0% packet loss, time 2068ms
rtt min/avg/max/mdev = 0.039/0.054/0.070/0.012 ms
```

| Phần kết quả | Nghĩa |
|---|---|
| `64 bytes from 192.168.1.20` | Máy B đã trả lời, gói trả lời dài 64 byte |
| `icmp_seq=1` | Lần hỏi thứ mấy |
| `ttl=64` | Số router gói tin còn được đi qua. Linux gửi đi với 64; mỗi router trừ 1. Vẫn là 64 nghĩa là **không qua router nào**: hai máy nói chuyện trực tiếp trong LAN |
| `time=0.039 ms` | Thời gian đi và về. Rất nhỏ vì cùng LAN |
| `3 packets transmitted, 3 received, 0% packet loss` | Gửi 3, nhận đủ 3, không mất gói nào |

## WAN: mạng diện rộng

**WAN** (Wide Area Network, mạng diện rộng) nối **nhiều mạng LAN ở những nơi cách xa nhau**: khác tỉnh, khác nước.

Ví dụ: công ty có văn phòng Hà Nội và văn phòng TP.HCM, mỗi nơi một mạng LAN. Công ty thuê đường truyền của nhà mạng (hoặc dựng đường hầm mã hoá VPN qua Internet) để nối hai LAN đó lại. Nhân viên ở Hà Nội mở được thư mục chung đặt trên máy chủ ở TP.HCM như ở cùng văn phòng.

| | LAN | WAN |
|---|---|---|
| Phạm vi | Một nhà, một văn phòng | Nhiều thành phố, nhiều nước |
| Ai làm chủ đường truyền | Bạn hoặc công ty bạn | Thường thuê của nhà mạng |
| Tốc độ đi và về | Rất nhanh, dưới 1 ms | Chậm hơn, vài ms tới vài trăm ms tuỳ khoảng cách |
| Thiết bị chính | Switch, router Wi-Fi | Router, đường cáp quang của nhà mạng |

Trên router Wi-Fi mua riêng, cổng cắm vào đường của nhà mạng thường ghi chữ **WAN** (hoặc Internet), các cổng còn lại ghi **LAN**: cổng WAN là cửa đi ra ngoài, cổng LAN để cắm máy trong nhà. Hộp modem cáp quang của nhà mạng thì cổng cắm sợi quang thường ghi **PON**, còn các cổng cắm máy vẫn ghi LAN.

## Internet và nhà mạng (ISP)

**Internet** là mạng của các mạng: hàng chục nghìn mạng của nhà mạng, công ty, trường học trên khắp thế giới nối với nhau và cùng dùng chung một bộ quy tắc (giao thức TCP/IP, học ở [NW5](/bai/mo-hinh-osi-tcp-ip)). Không ai sở hữu toàn bộ Internet; mỗi tổ chức quản lý phần của mình và thoả thuận chuyển dữ liệu cho nhau.

**ISP** (Internet Service Provider, nhà cung cấp dịch vụ Internet), ví dụ Viettel, VNPT, FPT, là công ty đưa Internet tới nhà bạn:

| Việc nhà mạng làm | Giải thích |
|---|---|
| Kéo đường truyền tới nhà | Sợi cáp quang cắm vào hộp modem của nhà mạng |
| Cấp địa chỉ IP phía ngoài cho router | Router nhà bạn có một địa chỉ để Internet gửi dữ liệu trả lời về (bài [NW12](/bai/dns-nat)) |
| Chuyển gói tin đi tiếp | Gói tin từ nhà bạn đi vào mạng của nhà mạng, rồi được chuyển sang mạng khác cho tới nơi |
| Cho dùng máy chủ DNS | Đổi tên như `google.com` thành địa chỉ IP (bài [NW12](/bai/dns-nat)) |

## Router Wi-Fi ở nhà thật ra là nhiều thiết bị gộp lại

Cái hộp Wi-Fi nhà mạng lắp cho bạn thường gọi là "modem" hay "router Wi-Fi". Bên trong nó làm cùng lúc nhiều việc, mỗi việc ở doanh nghiệp là một thiết bị riêng:

| Bộ phận | Làm gì | Học ở |
|---|---|---|
| Switch | Các cổng LAN cắm dây; chuyển dữ liệu giữa các máy trong nhà | [NW4](/bai/thiet-bi-mang) |
| Điểm phát Wi-Fi | Cho laptop, điện thoại nối vào LAN bằng sóng | [NW4](/bai/thiet-bi-mang) |
| Router | Chuyển gói tin giữa LAN trong nhà và mạng của nhà mạng | [NW4](/bai/thiet-bi-mang), [NW9](/bai/default-gateway) |
| Máy chủ DHCP | Tự cấp địa chỉ IP cho máy mới vào mạng | [NW11](/bai/arp-dhcp) |
| NAT | Cho cả nhà dùng chung một địa chỉ IP phía ngoài | [NW12](/bai/dns-nat) |
| Tường lửa | Chặn kết nối lạ từ Internet đi vào | [NW4](/bai/thiet-bi-mang) |
| Chuyển tiếp DNS | Nhận câu hỏi DNS của máy trong nhà, hỏi tiếp DNS của nhà mạng | [NW12](/bai/dns-nat) |

Router có một địa chỉ IP phía LAN, thường là `192.168.1.1` hoặc `192.168.0.1`. Mọi máy trong nhà gửi dữ liệu ra ngoài qua địa chỉ này. Xem trên máy của bạn:

```bash
ip route
```

| Phần | Ý nghĩa |
|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng ([Bài 33](/bai/cau-hinh-mang)) |
| `route` | Xem bảng định tuyến: dữ liệu tới đích nào thì đi ngả nào |

Trên máy A của mạng thử:

```text
default via 192.168.1.1 dev eth0
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.10
```

| Dòng | Nghĩa |
|---|---|
| `default via 192.168.1.1 dev eth0` | Đích nào không có đường riêng (tức mọi nơi ngoài LAN, kể cả Internet) thì gửi cho router `192.168.1.1`, đi ra card `eth0`. Router này gọi là **default gateway** ([NW9](/bai/default-gateway)) |
| `192.168.1.0/24 dev eth0 … src 192.168.1.10` | Các máy trong LAN `192.168.1.0/24` thì gửi thẳng qua card `eth0`, không cần router. Máy mình có địa chỉ `192.168.1.10` |

Trên laptop thật ở nhà (Linux Mint 22.3, nối Wi-Fi), dòng đầu là `default via 192.168.0.1 dev wlp1s0 proto dhcp src 192.168.0.108 metric 600`: router nhà là `192.168.0.1`, card Wi-Fi là `wlp1s0`, và `proto dhcp` cho biết thông tin này do router tự cấp (DHCP, [NW11](/bai/arp-dhcp)).

## Đường đi của một yêu cầu: từ laptop tới máy chủ Google

Khi bạn gõ `google.com` vào trình duyệt:

```minhhoa
Laptop 192.168.0.108
  │ 1. Hỏi DNS: google.com là IP nào?
  │ 2. Gửi yêu cầu tới IP đó. Đích không nằm trong LAN
  │    nên gửi cho router (default gateway)
  ▼
Router Wi-Fi 192.168.0.1
  │ 3. Đổi địa chỉ nguồn thành IP phía ngoài (NAT),
  │    đẩy ra cổng WAN
  ▼
Nhà mạng (Viettel, VNPT, FPT…)
  │ 4. Các router của nhà mạng chọn đường,
  │    chuyển sang mạng khác
  ▼
Internet: nhiều mạng nối nhau
  │
  ▼
Máy chủ của Google
  │ 5. Xử lý yêu cầu, gửi trang web trả lời
  ▼
Đi ngược lại: Internet → nhà mạng → router → laptop
```

| Bước | Ai làm | Làm gì |
|---|---|---|
| 1 | Laptop | Hỏi máy chủ DNS để đổi tên `google.com` thành địa chỉ IP ([NW12](/bai/dns-nat)) |
| 2 | Laptop | Thấy địa chỉ đích không thuộc LAN, nên gửi gói tin cho router ([NW9](/bai/default-gateway)) |
| 3 | Router Wi-Fi | Thay địa chỉ nguồn riêng của laptop bằng địa chỉ phía ngoài của router (NAT, [NW12](/bai/dns-nat)), rồi gửi sang nhà mạng |
| 4 | Router của nhà mạng và các mạng khác | Mỗi router xem địa chỉ đích, chuyển gói tới router kế tiếp gần đích hơn |
| 5 | Máy chủ Google | Nhận yêu cầu, gửi trả lời về địa chỉ nguồn ghi trong gói. Router nhà bạn nhận rồi chuyển lại cho đúng laptop |

**Máy chủ** (server) chỉ là một máy tính chạy dịch vụ cho máy khác dùng, đặt trong trung tâm dữ liệu. Google có rất nhiều máy chủ ở nhiều nơi trên thế giới; khi tra DNS, bạn thường được trả về địa chỉ của cụm máy chủ gần mình. Mô hình hỏi và trả lời này học ở [NW3](/bai/client-server).

### Xem gói tin đi qua những router nào: traceroute

`traceroute` liệt kê từng router (gọi là **chặng**, hop) mà gói tin đi qua trên đường tới đích. Cài bằng `sudo apt install traceroute` nếu máy chưa có ([MR24](/bai/kiem-tra-mang)).

```bash
traceroute -n 203.0.113.80
traceroute -n 192.168.1.20
```

| Phần | Ý nghĩa |
|---|---|
| `traceroute` | In từng router trên đường tới đích. Nó gửi gói với TTL bằng 1, 2, 3…: router nào trừ TTL về 0 thì báo lại, nhờ vậy biết được router đó |
| `-n` | In địa chỉ IP dạng số, không đi tra tên (nhanh hơn) |
| `203.0.113.80` | Máy chủ web phía ngoài router |
| `192.168.1.20` | Máy B cùng LAN |

```text
traceroute to 203.0.113.80 (203.0.113.80), 30 hops max, 60 byte packets
 1  192.168.1.1  0.087 ms  0.022 ms  0.019 ms
 2  203.0.113.80  0.059 ms  0.021 ms  0.027 ms
traceroute to 192.168.1.20 (192.168.1.20), 30 hops max, 60 byte packets
 1  192.168.1.20  0.061 ms  0.013 ms  0.013 ms
```

| Phần kết quả | Nghĩa |
|---|---|
| `30 hops max` | Đi tối đa 30 chặng thì thôi |
| `1  192.168.1.1` | Chặng 1 là router của LAN |
| `2  203.0.113.80` | Chặng 2 là máy chủ đích. Vậy gói đi qua **1 router** |
| Ba con số `ms` | Thời gian đi và về của 3 lần thử ở chặng đó |
| Tới `192.168.1.20` chỉ có chặng 1 là chính máy B | Cùng LAN thì không qua router |

Trên Internet thật, `traceroute google.com` sẽ in nhiều chặng hơn: router nhà bạn, các router của nhà mạng, rồi các mạng khác. Dòng `* * *` nghĩa là router ở chặng đó không trả lời (thường do tường lửa chặn), không có nghĩa là mạng hỏng.

Thêm một cách thấy router: ping máy chủ phía ngoài, `ttl` còn **63** chứ không phải 64 như khi ping máy B. Gói trả lời đã đi qua đúng một router, router trừ TTL đi 1.

```text
64 bytes from 203.0.113.80: icmp_seq=1 ttl=63 time=0.078 ms
```

```nho
LAN → mạng trong một nhà, một văn phòng; máy nói chuyện trực tiếp
WAN → nối nhiều LAN ở xa nhau, thường thuê đường của nhà mạng
Internet → mạng của các mạng trên toàn thế giới
ISP → nhà mạng đưa Internet tới nhà bạn
ip route → dòng default via … là router, cửa ra ngoài
traceroute → gói tin đi qua những router nào
```

## Thực hành

1. Trên máy của bạn, chạy `ip route` và tìm địa chỉ router nhà bạn (default gateway). Rồi `ping -c 3` tới địa chỉ đó.

   <details>
   <summary>Xem đáp án</summary>

   Địa chỉ router là số đứng sau `default via`. Ví dụ dòng `default via 192.168.0.1 dev wlp1s0 …` thì chạy `ping -c 3 192.168.0.1`. Router trả lời với `ttl=64` (hoặc một số khác tuỳ hãng router) vì nó nằm ngay trong LAN của bạn.

   </details>

2. Kể ra những thiết bị trong nhà bạn đang cùng một mạng LAN. Thiết bị nào nối bằng dây, thiết bị nào bằng Wi-Fi?

   <details>
   <summary>Xem đáp án</summary>

   Mọi thiết bị bắt cùng Wi-Fi hoặc cắm dây vào cùng router: laptop, điện thoại, TV, máy in, camera… Chúng có địa chỉ IP cùng dạng, ví dụ `192.168.0.x`. Có thể xem danh sách trong trang quản trị của router (mục DHCP clients).

   </details>

3. Vì sao ping máy B được `ttl=64`, còn ping máy chủ web phía ngoài router được `ttl=63`?

   <details>
   <summary>Xem đáp án</summary>

   Máy trả lời gửi gói với TTL 64. Mỗi router trên đường trừ 1. Máy B cùng LAN nên gói không qua router nào, còn 64. Máy chủ web nằm sau router nên gói trả lời qua 1 router, còn 63.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Mạng máy tính | Các thiết bị nối với nhau để gửi dữ liệu, theo cùng giao thức |
| LAN | Mạng trong nhà, văn phòng. Máy gửi thẳng cho nhau, nhanh |
| WAN | Nối nhiều LAN ở xa nhau |
| Internet | Mạng của các mạng, toàn thế giới |
| ISP | Nhà mạng: kéo đường truyền, cấp IP phía ngoài, chuyển gói tin đi tiếp |
| Router Wi-Fi ở nhà | Gộp switch, Wi-Fi, router, DHCP, NAT, tường lửa |
| `ip route` | `default via` là router, cửa ra ngoài |
| `ping`, `traceroute` | Máy kia có trả lời không; đi qua những router nào |

**Học kỹ:** LAN, WAN, Internet khác nhau thế nào; router Wi-Fi ở nhà gộp những gì; đọc dòng `default via` trong `ip route`; dùng `ping` để biết máy kia có trả lời không, `traceroute` để biết gói đi qua đâu.

**Biết qua:** chi tiết các cổng trên thiết bị nhà mạng, từng chặng cụ thể trong kết quả `traceroute`.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): yêu cầu chuẩn cho máy trên Internet: máy (host), router (trong RFC gọi là gateway), các tầng.
- [ip-route(8)](https://man7.org/linux/man-pages/man8/ip-route.8.html): lệnh `ip route`.
- [ping(8)](https://man7.org/linux/man-pages/man8/ping.8.html): lệnh `ping`.
- [traceroute(1) trên Ubuntu](https://manpages.ubuntu.com/manpages/noble/man1/traceroute.db.1.html): lệnh `traceroute`.
