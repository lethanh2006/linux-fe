Trang này trả lời các câu hỏi về mạng trong note, **theo đúng thứ tự trong note**: sơ đồ đường đi từ laptop tới máy chủ Google (router, ISP), chia nhỏ gói tin, switch, MAC, card mạng, mô hình OSI và TCP/IP, IP (IPv4, IPv6), subnet, SSH, HTTP, HTTPS, TCP, UDP, bắt tay ba bước, rồi DHCP, ARP, TLS, NAT, CERT. Mỗi lệnh đều được tách ra từng phần. Cột **Học ở** dẫn tới bài đã dạy kỹ để ôn lại; ô trống là thứ giải thích ngay tại chỗ.

Phần **p5** của note nằm ở tab **Câu hỏi trong note**: [vì sao /etc/hosts giống DNS, DNS là gì](/on-tap#vì-sao-etchosts-giống-dns-note), [/dev/ttyS0 có phải cổng thật không](/on-tap#thiết-bị-nào-là-phần-cứng-thật-note), [ví dụ swap chạy thật](/on-tap#chạy-thật-ví-dụ-trong-note), [vì sao không đặt swap 256 GB](/on-tap#sao-không-đặt-swap-thật-to-như-256-gb-note).

Các ví dụ dùng ba nơi:

| Nơi | Là gì |
|---|---|
| Laptop Linux Mint thật | Card Wi-Fi `wlp1s0`, IP `192.168.0.108/24`, router nhà `192.168.0.1` |
| Mạng thử của phần Networking ([NW1](/bai/lan-wan-internet)) | Đặt địa chỉ giống sơ đồ trong note: máy A `192.168.1.10`, máy B `192.168.1.20`, router `192.168.1.1`, máy chủ web `203.0.113.80` |
| Máy ảo Ubuntu 24.04 chạy bằng QEMU | Card `ens3`, dùng cho phần IPv6 và bắt tay TCP |

## 1. Đường đi từ laptop tới máy chủ Google (sơ đồ trong note)

Sơ đồ trong note, vẽ gọn lại:

```minhhoa
  Laptop 192.168.1.10
    │  Wi-Fi: mạng LAN trong nhà
    ▼
  Router Wi-Fi 192.168.1.1   (một hộp, hai phía: LAN và WAN)
    │  WAN: đường nhà mạng kéo tới
    ▼
  Nhà mạng ISP (Viettel, VNPT, FPT)
    │
    ▼
  Internet: mạng của rất nhiều nhà mạng nối với nhau
    │
    ▼
  Máy chủ Google
    │  trả lời đi ngược lại
    ▼
  Internet → ISP → router → laptop
```

Trong note, "Router Wi-Fi" và "Router chuyển request ra mạng bên ngoài" là **cùng một hộp** ở nhà: phía LAN nói chuyện với laptop, phía WAN nói chuyện với nhà mạng (câu 1.2).

### 1.1. Router là gì, sao phải đi qua router (note)

**Router** (bộ định tuyến) là thiết bị **nối hai mạng trở lên** và **chuyển gói tin từ mạng này sang mạng kia** dựa vào **địa chỉ IP đích** ([NW4](/bai/thiet-bi-mang)). RFC 1812, tài liệu chuẩn về router IPv4, gọi router là thiết bị làm việc "network layer forwarding" (chuyển tiếp ở tầng mạng, tầng 3 của câu 4), và ghi thêm: tài liệu cũ gọi router là **gateway**. Vì vậy trên máy, đường ra ngoài vẫn gọi là **default gateway**.

Router có **một card trong mỗi mạng** nó nối. Router của mạng thử (trích [NW4](/bai/thiet-bi-mang)):

```bash
ip -br a
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng | [Bài 33](/bai/cau-hinh-mang) |
| `-br` | In gọn, mỗi card một dòng | [Bài 33](/bai/cau-hinh-mang) |
| `a` | Viết tắt của `address`: xem card và địa chỉ | [Bài 33](/bai/cau-hinh-mang) |

```text
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0@if12        UP             192.168.1.1/24 fe80::f896:2aff:fe6d:1bec/64
eth1@if14        UP             203.0.113.2/24 fe80::14ef:e8ff:fefb:374a/64
```

| Card | Nghĩa |
|---|---|
| `eth0` `192.168.1.1/24` | Chân trong LAN. Đây là "Router Wi-Fi 192.168.1.1" của sơ đồ |
| `eth1` `203.0.113.2/24` | Chân ở mạng phía ngoài, giống phía WAN nối ra nhà mạng |

**Sao laptop phải đi qua router?** Laptop chỉ gửi thẳng được tới máy **cùng mạng** (cùng subnet, câu 6). RFC 1122 ghi đúng luật này: đích nằm trong mạng máy nối trực tiếp thì gửi thẳng, "otherwise, it has to be routed to a gateway on a connected network" (không thì phải gửi qua một gateway nằm trong mạng của mình). Máy chủ Google ở mạng khác, nên laptop **bắt buộc** đưa gói cho router. Luật đó nằm trong bảng định tuyến của laptop thật (trích [NW9](/bai/default-gateway)):

```bash
ip route
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip route` | Xem bảng định tuyến: gửi tới đâu thì đi đường nào | [NW9](/bai/default-gateway) |

```text
default via 192.168.0.1 dev wlp1s0 proto dhcp src 192.168.0.108 metric 600
172.17.0.0/16 dev docker0 proto kernel scope link src 172.17.0.1
192.168.0.0/24 dev wlp1s0 proto kernel scope link src 192.168.0.108 metric 600
```

| Dòng | Nghĩa |
|---|---|
| `192.168.0.0/24 dev wlp1s0` | Máy trong mạng nhà `192.168.0.x`: gửi thẳng qua card Wi-Fi |
| `172.17.0.0/16 dev docker0` | Mạng của các container Docker ngay trên laptop |
| `default via 192.168.0.1` | **Mọi đích còn lại**, tức cả Internet: đưa cho router `192.168.0.1`. `proto dhcp` là đường này do DHCP cấp (câu 9.1) |

Hỏi thẳng máy chọn đường nào cho từng đích, trên mạng thử (trích [NW9](/bai/default-gateway)):

```bash
ip route get 192.168.1.20
ip route get 203.0.113.80
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip route get` | In đường máy sẽ dùng để gửi tới địa chỉ ghi sau. Không gửi gói nào | [NW9](/bai/default-gateway) |
| `192.168.1.20` | Máy B, cùng LAN với máy A | [NW9](/bai/default-gateway) |
| `203.0.113.80` | Máy chủ web, ở mạng khác | [NW9](/bai/default-gateway) |

```text
192.168.1.20 dev eth0 src 192.168.1.10 uid 1001
    cache
203.0.113.80 via 192.168.1.1 dev eth0 src 192.168.1.10 uid 1001
    cache
```

Tới máy B: gửi thẳng, **không có** `via`. Tới máy chủ web: `via 192.168.1.1`, gửi cho router.

**Không có router thì sao?** Trên mạng thử, xoá đường `default` của máy B (`sudo ip route del default`), rồi xem bảng và ping ra ngoài (trích [NW9](/bai/default-gateway)):

```bash
ip route
ping -c 2 203.0.113.80
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ping -c 2` | Gửi 2 gói hỏi thăm tới máy đích | [MR24](/bai/kiem-tra-mang) |

```text
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20
ping: connect: Network is unreachable
```

| | Có dòng `default via` | Không có |
|---|---|---|
| Gửi tới máy cùng LAN | Được | Vẫn được |
| Gửi ra mạng khác | Đưa cho router, router chuyển tiếp | Lỗi `Network is unreachable` ngay, không gói nào rời khỏi máy |

Thấy gói đi qua router bằng `traceroute` (trích [NW1](/bai/lan-wan-internet)):

```bash
traceroute -n 203.0.113.80
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `traceroute` | In từng router (gọi là chặng, hop) trên đường tới đích | [NW1](/bai/lan-wan-internet) |
| `-n` | In IP dạng số, không đi tra tên | [NW1](/bai/lan-wan-internet) |

```text
traceroute to 203.0.113.80 (203.0.113.80), 30 hops max, 60 byte packets
 1  192.168.1.1  0.087 ms  0.022 ms  0.019 ms
 2  203.0.113.80  0.059 ms  0.021 ms  0.027 ms
```

Chặng 1 là router `192.168.1.1`, chặng 2 là máy chủ. Ping máy chủ thấy `ttl=63`, ping máy B cùng LAN thấy `ttl=64`: gói trả lời từ máy chủ đi qua một router nên bị trừ 1.

Tóm lại, phải đi qua router vì:

| Lý do | Giải thích | Học ở |
|---|---|---|
| Đích ở mạng khác | Laptop chỉ gửi thẳng trong LAN; ra ngoài phải nhờ thiết bị có chân ở cả hai mạng | [NW9](/bai/default-gateway) |
| Router biết đường | Bảng định tuyến của router, và của các router nhà mạng phía sau, biết gói tới mạng nào thì đẩy ra cổng nào | [NW4](/bai/thiet-bi-mang) |
| IP trong nhà là IP private | `192.168.x.x` không đi được trên Internet. Router đổi sang IP của nó khi gói đi ra (NAT, câu 9.4) | [NW12](/bai/dns-nat) |
| Đường nhà mạng cắm vào router | Trong nhà chỉ có router nối với nhà mạng | [NW1](/bai/lan-wan-internet) |

### 1.2. Router Wi-Fi (note)

Cục "router Wi-Fi" ở nhà thật ra là **nhiều thiết bị gộp làm một** ([NW1](/bai/lan-wan-internet)):

| Phần bên trong | Làm gì | Học ở |
|---|---|---|
| Router | Nối LAN nhà bạn với mạng nhà mạng, chuyển gói giữa hai bên | [NW4](/bai/thiet-bi-mang) |
| Switch | Các cổng LAN cắm dây, chuyển khung theo MAC (câu 3.1) | [NW4](/bai/thiet-bi-mang) |
| Điểm phát Wi-Fi | Cho máy nối không dây vào cùng LAN | [NW1](/bai/lan-wan-internet) |
| Máy chủ DHCP | Cấp IP, gateway, DNS cho máy mới vào (câu 9.1) | [NW11](/bai/arp-dhcp) |
| DNS | Nhận câu hỏi tên miền của cả nhà, hỏi tiếp lên nhà mạng | [NW12](/bai/dns-nat) |
| NAT | Cho cả nhà dùng chung một IP phía nhà mạng (câu 9.4) | [NW12](/bai/dns-nat) |
| Tường lửa | Chặn kết nối lạ từ ngoài vào | [NW4](/bai/thiet-bi-mang) |

Nó có hai phía: phía **LAN** với địa chỉ trong nhà (laptop thấy nó là `192.168.0.1`, cũng là default gateway và DNS mà DHCP cấp, [NW11](/bai/arp-dhcp)), và phía **WAN** nối ra nhà mạng với một địa chỉ khác do nhà mạng cấp.

### 1.3. ISP là gì (note)

**ISP** (Internet Service Provider, nhà cung cấp dịch vụ Internet), ví dụ Viettel, VNPT, FPT, là công ty kéo đường truyền tới nhà bạn và nối nó vào Internet ([NW1](/bai/lan-wan-internet)).

| ISP làm gì | Giải thích |
|---|---|
| Kéo đường truyền | Thường là cáp quang tới hộp modem ở nhà |
| Cấp địa chỉ phía WAN cho router | Có thể là IP public, hoặc địa chỉ sau NAT của nhà mạng (CGNAT, dải `100.64.0.0/10`, [NW12](/bai/dns-nat)) |
| Định tuyến | Mạng của ISP nối với mạng của các ISP khác, các trung tâm dữ liệu; gói tin của bạn đi qua đó để tới máy chủ |
| Máy chủ DNS | ISP thường có máy chủ DNS riêng, router nhà hỏi tiếp lên đó |

**Internet** là mạng của các mạng: rất nhiều mạng của nhà mạng, công ty, trường học nối với nhau, cùng dùng bộ giao thức TCP/IP (câu 4). Không ai sở hữu toàn bộ Internet. `traceroute` tới một trang thật in ra router nhà, rồi các router của ISP, rồi các mạng khác ([NW1](/bai/lan-wan-internet), [MR24](/bai/kiem-tra-mang)).

### 1.4. Google Server (note)

"Google Server" trong sơ đồ là **máy chủ** (server) phía cuối đường: máy chạy chương trình trả lời yêu cầu ([NW3](/bai/client-server)). Một dịch vụ lớn không chạy trên một máy mà trên rất nhiều máy, đặt ở nhiều nơi. Đường đi của một lần mở trang:

| Bước | Chuyện gì xảy ra | Học ở |
|---|---|---|
| 1 | Máy hỏi DNS: tên miền là IP nào | [NW12](/bai/dns-nat) |
| 2 | IP đó ở mạng khác → gửi cho default gateway (router nhà) | [NW9](/bai/default-gateway) |
| 3 | Router NAT đổi IP nguồn, gửi lên ISP | [NW12](/bai/dns-nat) |
| 4 | Các router trên Internet chuyển tiếp từng chặng tới mạng có máy chủ | [NW1](/bai/lan-wan-internet) |
| 5 | Máy chủ nhận yêu cầu ở cổng 443: bắt tay TCP (câu 8), bắt tay TLS (câu 9.3), rồi trả lời bằng HTTPS (câu 7) | [NW10](/bai/port-tcp-udp), [NW13](/bai/http-https-ssh) |
| 6 | Câu trả lời đi ngược lại: Internet → ISP → router (NAT đổi ngược) → laptop | [NW12](/bai/dns-nat) |

```nho
router → nối các mạng, chuyển gói theo IP đích; tài liệu cũ gọi là gateway
đích cùng LAN → gửi thẳng; khác mạng → gửi cho router (default via)
không có default → Network is unreachable, gói không ra khỏi máy
router Wi-Fi ở nhà → router + switch + Wi-Fi + DHCP + DNS + NAT + tường lửa
ISP → nhà mạng: kéo đường truyền, cấp IP phía WAN, đưa gói ra Internet
```

## 2. Vì sao chia nhỏ gói tin lại nhanh hơn (note)

Chia nhỏ **không** làm tín hiệu chạy nhanh hơn trong dây. Nó làm **cả quá trình** nhanh và bền hơn ([NW2](/bai/goi-tin)):

| Lý do | Giải thích |
|---|---|
| Các chặng chạy song song | Router nhận xong gói nào chuyển tiếp ngay gói đó, trong khi gói sau đang tới. Gửi cả khối thì mỗi router phải nhận đủ cả khối rồi mới chuyển |
| Mất thì gửi lại phần nhỏ | Hỏng một gói 1448 byte chỉ gửi lại gói đó, không phải cả file |
| Dùng chung đường | Gói của nhiều máy, nhiều ứng dụng xen kẽ nhau; không ai phải chờ một người tải xong file lớn |
| Giới hạn MTU | Card và đường truyền chỉ nhận gói tới 1500 byte |

Tính tay trong [NW2](/bai/goi-tin): file 10 MB (80 Mbit) qua 3 đoạn đường, mỗi đoạn 100 Mbit/s. Gửi cả khối: mỗi đoạn 0,8 giây, đoạn sau chờ đoạn trước, tổng khoảng **2,4 giây**. Chia gói: ba đoạn chạy cùng lúc, tổng khoảng **0,8 giây**. Cái giá là header: trên mạng thử, tải 10 MB tốn thêm khoảng 4,5% cho header.

Máy nhận ghép lại đúng thứ tự nhờ **số thứ tự** của TCP (câu 7.5, câu 8).

## 3. Switch, MAC, card mạng (note)

### 3.1. Switch (note)

Câu trong note đúng: **switch** nối nhiều máy trong **cùng một LAN** và chuyển dữ liệu tới đúng máy dựa vào **địa chỉ MAC** ([NW4](/bai/thiet-bi-mang)). Nó làm được vậy nhờ **bảng MAC** (MAC nào nằm ở cổng nào) do nó **tự học**: mỗi khung (frame, gói tin ở tầng 2) đi vào cổng nào, switch ghi "MAC nguồn này ở cổng này".

| Tình huống | Switch làm gì |
|---|---|
| MAC đích đã có trong bảng | Chỉ đẩy khung ra đúng cổng đó |
| MAC đích chưa có | Đẩy ra mọi cổng trừ cổng vào (gọi là flood), máy nào đúng thì nhận |
| MAC đích là `ff:ff:ff:ff:ff:ff` (broadcast) | Đẩy ra mọi cổng |

Trên mạng thử, switch là một bridge (switch làm bằng phần mềm) của Linux tên `sw-lan`. Xoá trí nhớ của nó, cho máy A ping máy B, rồi xem bảng (trích [NW4](/bai/thiet-bi-mang)):

```bash
bridge fdb show br sw-lan | grep -v permanent
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `bridge` | Lệnh xem và cấu hình bridge của Linux | [NW4](/bai/thiet-bi-mang) |
| `fdb` | Bảng chuyển tiếp (**f**orwarding **d**ata**b**ase), chính là bảng MAC | [NW4](/bai/thiet-bi-mang) |
| `show br sw-lan` | Xem bảng của bridge tên `sw-lan` | [NW4](/bai/thiet-bi-mang) |
| `\|` | Đưa kết quả sang lệnh sau | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `grep -v permanent` | Bỏ các dòng địa chỉ cố định của chính switch, chỉ giữ địa chỉ tự học | [Bài 14](/bai/lenh-grep) |

```text
52:50:65:7f:5f:cc dev may-a-eth0 master sw-lan
82:53:13:39:ff:14 dev may-b-eth0 master sw-lan
```

Switch đã học: MAC của máy A ở cổng nối máy A, MAC của máy B ở cổng nối máy B. Từ đó dữ liệu giữa A và B chỉ đi qua đúng hai cổng đó, máy khác không nhận được. Ngày xưa có **hub**: đẩy mọi dữ liệu ra tất cả các cổng. Switch thay hẳn hub vì nhanh hơn và kín đáo hơn.

| | Switch | Router (câu 1.1) |
|---|---|---|
| Nối | Các máy trong **cùng một** mạng | **Các mạng khác nhau** |
| Dựa vào | Địa chỉ MAC | Địa chỉ IP |
| Bảng | Bảng MAC (tự học) | Bảng định tuyến |
| Tầng OSI (câu 4) | Tầng 2 | Tầng 3 |
| Ở nhà | Các cổng LAN trên hộp Wi-Fi | Phần nối LAN nhà với nhà mạng |

### 3.2. MAC là gì (note)

**Địa chỉ MAC** (Media Access Control) là địa chỉ của một **card mạng**, dùng để giao khung trong **một LAN**. Dài 48 bit, viết thành 6 cặp số hệ 16 ([NW4](/bai/thiet-bi-mang)). Card mạng của máy ảo QEMU:

```bash
ip -br link show ens3
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip -br link` | Xem các card ở dạng gọn: tên, trạng thái, MAC, các cờ | [NW4](/bai/thiet-bi-mang) |
| `show ens3` | Chỉ xem card `ens3` | [NW4](/bai/thiet-bi-mang) |

```text
ens3             UP             52:54:00:12:34:56 <BROADCAST,MULTICAST,UP,LOWER_UP> 
```

| Đặc điểm | Giải thích |
|---|---|
| Ai đặt | Card thật: hãng sản xuất ghi sẵn. 3 byte đầu (OUI) là mã của hãng, do IEEE cấp |
| Đổi được không | Được: card ảo, máy ảo, Wi-Fi bật "MAC ngẫu nhiên" đều dùng MAC tự đặt. Chữ số thứ hai là 2, 6, A hoặc E nghĩa là MAC **tự đặt** (locally administered). `52:54:00:…` ở trên có chữ số thứ hai là `2`: MAC do QEMU đặt |
| Dùng ở đâu | Chỉ trong **một LAN**: switch dựa vào nó, ARP đổi IP ra nó (câu 9.2) |

| | MAC | IP |
|---|---|---|
| Tầng | 2 (Data Link) | 3 (Network) |
| Phạm vi | Trong một LAN | Qua nhiều mạng, toàn Internet |
| Đổi khi chuyển mạng | Không | Có: sang mạng khác là IP khác |
| Gói đi qua router | MAC đổi ở mỗi chặng | IP nguồn, đích giữ nguyên (trừ khi NAT) |

### 3.3. Card mạng là gì (note)

**Card mạng** (network interface) là chỗ máy nối vào một mạng. Có thể là phần cứng thật (card Wi-Fi, cổng Ethernet) hoặc **ảo** do phần mềm tạo. IP và MAC được gán cho **card**, không phải cho cả máy ([NW4](/bai/thiet-bi-mang)). Trên laptop:

```bash
ip -4 -br a
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `-4` | Chỉ địa chỉ IPv4 | [NW4](/bai/thiet-bi-mang) |
| `-br` | In gọn, mỗi card một dòng | [Bài 33](/bai/cau-hinh-mang) |

```text
lo               UNKNOWN        127.0.0.1/8
wlp1s0           UP             192.168.0.108/24
virbr0           DOWN           192.168.122.1/24
docker0          UP             172.17.0.1/16
```

Một máy, bốn card, bốn địa chỉ. Card nào thật, card nào ảo thì xem nó nằm đâu trong `/sys`, giống cách xem `/dev/ttyS0` ở [câu 25 tab kia](/on-tap#thiết-bị-nào-là-phần-cứng-thật-note):

```bash
readlink -f /sys/class/net/lo /sys/class/net/wlp1s0 /sys/class/net/virbr0 /sys/class/net/docker0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `readlink -f` | In đường dẫn thật cuối cùng mà link trỏ tới | [Bài 32](/bai/hard-link-soft-link) |
| `/sys/class/net/` | Mỗi card mạng có một link ở đây, trỏ tới chỗ thật của nó trong `/sys/devices` | |

```text
/sys/devices/virtual/net/lo
/sys/devices/pci0000:00/0000:00:1d.0/0000:01:00.0/net/wlp1s0
/sys/devices/virtual/net/virbr0
/sys/devices/virtual/net/docker0
```

| Card | Thật hay ảo | Là gì |
|---|---|---|
| `lo` | Ảo (`virtual`) | Loopback: trỏ về chính máy, `127.0.0.1` |
| `wlp1s0` | Thật (`pci…/0000:01:00.0`) | Card Wi-Fi. Tên đọc là: `wl` = mạng không dây, `p1s0` = vị trí trên bus PCI (bus 1, khe 0), khớp với `01:00.0` trong đường dẫn. Card cắm dây thường bắt đầu bằng `en` |
| `virbr0` | Ảo | Switch ảo do libvirt tạo cho máy ảo; `DOWN` vì chưa có máy ảo nào bật |
| `docker0` | Ảo | Switch ảo Docker tạo cho các container |

Các chữ trong dấu `< >` của `ip a`, như `BROADCAST,MULTICAST,UP,LOWER_UP`: `UP` là card đã bật, `LOWER_UP` là có tín hiệu thật ở tầng dưới (cáp cắm, Wi-Fi đã nối), `NO-CARRIER` là chưa có tín hiệu ([NW4](/bai/thiet-bi-mang)).

```nho
switch → nối máy trong một LAN, chuyển khung theo MAC, tự học bảng MAC
MAC → 48 bit, địa chỉ của card, chỉ dùng trong một LAN
chữ số thứ hai 2, 6, A, E → MAC tự đặt (máy ảo, MAC ngẫu nhiên)
card mạng → chỗ máy nối vào mạng; thật (Wi-Fi, Ethernet) hoặc ảo (lo, docker0)
readlink -f /sys/class/net/<card> → pci: card thật; virtual: card ảo
```

## 4. Mô hình OSI và TCP/IP (note)

### 4.1. Mô hình mạng là gì

Gửi một trang web từ máy chủ tới máy bạn là một việc rất to: biến chữ thành tín hiệu điện hay sóng, tìm đường qua hàng chục router, chia nhỏ rồi ghép lại, sửa chỗ mất... **Mô hình mạng** là cách **chia việc to đó thành nhiều tầng**. Mỗi tầng chỉ lo một việc, dùng dịch vụ của tầng ngay dưới và phục vụ tầng ngay trên.

Ví dụ dễ nhớ là gửi một món hàng:

| Người làm | Lo việc gì | Không cần biết |
|---|---|---|
| Bạn | Viết thư, ghi tên người nhận | Xe nào chở |
| Bưu cục | Đóng gói, dán mã vận đơn, chọn tuyến | Thư viết gì |
| Xe tải | Chở thùng hàng từ kho này sang kho kia | Trong thùng có gì, đi tiếp đâu |

Nhờ chia tầng: đổi xe tải thành máy bay thì bạn vẫn viết thư y như cũ. Trong mạng cũng vậy: đổi cáp sang Wi-Fi, trình duyệt không phải sửa gì ([NW5](/bai/mo-hinh-osi-tcp-ip)).

### 4.2. Hai mô hình là gì

| Tầng OSI | Tên | Việc | Tầng TCP/IP | Ví dụ thật |
|---|---|---|---|---|
| 7 | Application (ứng dụng) | Dịch vụ cho chương trình | Application | HTTP, DNS, SSH ([NW13](/bai/http-https-ssh)) |
| 6 | Presentation (trình bày) | Định dạng, mã hoá dữ liệu | (gộp vào Application) | TLS, nén, mã chữ |
| 5 | Session (phiên) | Mở, giữ, đóng phiên làm việc | (gộp vào Application) | Phiên đăng nhập |
| 4 | Transport (giao vận) | Đưa dữ liệu tới đúng **chương trình** | Transport | TCP, UDP, cổng ([NW10](/bai/port-tcp-udp)) |
| 3 | Network (mạng) | Đưa gói tới đúng **máy**, qua nhiều mạng | Internet | IP, router ([NW6](/bai/dia-chi-ip), [NW9](/bai/default-gateway)) |
| 2 | Data Link (liên kết) | Đưa khung tới máy **bên cạnh** trong cùng LAN | Link | Ethernet, MAC, switch ([NW4](/bai/thiet-bi-mang)) |
| 1 | Physical (vật lý) | Tín hiệu điện, ánh sáng, sóng | (gộp vào Link) | Cáp, sóng Wi-Fi |

OSI có **7 tầng**; TCP/IP có **4 tầng** (theo RFC 1122: Link, Internet, Transport, Application), vì nó gộp 5-6-7 thành một và 1-2 thành một.

### 4.3. Vì sao lại chia thành hai mô hình

Hai mô hình ra đời gần như **cùng thời**, từ hai nhóm với hai cách làm **ngược nhau**:

| | TCP/IP | OSI |
|---|---|---|
| Ai làm | Nhóm nghiên cứu mạng ARPANET (do Bộ Quốc phòng Mỹ tài trợ, tiền thân của Internet) | ISO, tổ chức tiêu chuẩn quốc tế, với đại diện nhiều nước, nhiều hãng |
| Muốn gì | Nối được các mạng khác nhau lại với nhau, chạy được ngay | Một bộ chuẩn chung cho mọi hãng, để máy hãng này nói chuyện được với máy hãng khác |
| Cách làm | **Làm giao thức trước**, cho chạy thật, sửa dần; các tầng được mô tả **sau**, từ cái đã chạy | **Vẽ mô hình trước** trên giấy, rồi mới định ra giao thức cho từng tầng |
| Mốc | 1/1/1983: ARPANET chuyển hẳn sang TCP/IP. Năm 1989: RFC 1122, 1123 ghi lại các tầng | 1984: mô hình tham chiếu thành chuẩn ISO 7498. Giao thức OSI ra sau, nhiều và phức tạp |

Khi giao thức OSI làm xong thì TCP/IP **đã chạy**, miễn phí, có sẵn trong hệ điều hành, và Internet đã lớn lên trên nó. Bộ giao thức OSI phần lớn không được dùng rộng rãi (vài thứ còn lại, như giao thức định tuyến IS-IS, nay cũng dùng để định tuyến IP). Nhưng **cái mô hình 7 tầng** thì ở lại, vì nó chia việc rõ và chi tiết, rất tiện để học và để gọi tên.

### 4.4. Ngày nay mỗi mô hình dùng vào việc gì

| Mô hình | Dùng để | Ví dụ |
|---|---|---|
| TCP/IP | Mô tả cái **thật sự chạy** trên máy, router, máy chủ | Máy bạn chạy IP, TCP, UDP, HTTP; không có giao thức nào tên "tầng 5" |
| OSI | **Ngôn ngữ chung** để học và nói chuyện | "Switch tầng 2", "router tầng 3", "cân bằng tải tầng 7", "lỗi tầng 1 (cáp lỏng)": số tầng đều đếm theo OSI |

Câu ngắn để nhớ: **TCP/IP là cái đang chạy, OSI là cái để gọi tên.**

Nhiều sách còn dùng một mô hình **5 tầng** ở giữa: như TCP/IP nhưng tách riêng tầng vật lý (Physical) với tầng liên kết (Data Link). Không phải mô hình thứ ba, chỉ là cách trình bày.

### 4.5. Chi tiết từng tầng

Mỗi tầng dưới đây có: việc của nó theo chuẩn OSI (ITU-T X.200, trích nguyên văn rồi giải thích), dữ liệu ở tầng đó gọi là gì (theo RFC 1122), gọi tên đích bằng gì, giao thức và thiết bị, chỗ của nó trong gói tin 141 byte ở câu 4.6, lệnh Linux để xem, và hỏng thì thấy gì. Đọc từ trên xuống là đường đi của dữ liệu ở máy gửi.

**Tầng 7: Application (ứng dụng)**

| Mục | Nội dung |
|---|---|
| Việc (X.200) | "the sole means for the application process to access the OSIE": cửa duy nhất để chương trình dùng mạng |
| Dữ liệu gọi là | Dữ liệu ứng dụng: một yêu cầu, một phản hồi |
| Gọi tên đích bằng | Tên miền, URL: `http://203.0.113.80/` |
| Giao thức, chương trình | HTTP, HTTPS, DNS, SSH, DHCP (câu 7, câu 9). Trình duyệt, `curl`, nginx, `sshd` |
| Trong gói 141 byte | 75 byte cuối: `GET / HTTP/1.1`, `Host: 203.0.113.80`… |
| Lệnh xem | `curl -v`, `dig` |
| Hỏng thì thấy | Mã lỗi HTTP như 404 (không có trang), 502 (nginx sống nhưng chương trình phía sau không chạy); tên miền không ra IP |

**Tầng 6: Presentation (trình bày)**

| Mục | Nội dung |
|---|---|
| Việc (X.200) | "common representation of the data transferred between application-entities": thống nhất cách biểu diễn dữ liệu, để hai bên hiểu dữ liệu như nhau |
| Trong TCP/IP | Không có tầng riêng, việc này nằm trong ứng dụng: header `Content-Type: text/html` báo dữ liệu là trang HTML; chữ mã theo UTF-8; nén dữ liệu. Khi học, mã hoá TLS hay được xếp vào tầng này (bảng câu 4.2) |
| Ví dụ thật | Phản hồi HTTP ở câu 7.2 có dòng `Content-Type: text/html` |
| Hỏng thì thấy | Chữ tiếng Việt hiện thành ký tự lạ khi hai bên hiểu khác bảng mã |

**Tầng 5: Session (phiên)**

| Mục | Nội dung |
|---|---|
| Việc (X.200) | "to organize and to synchronize their dialogue and to manage their data exchange": tổ chức cuộc trao đổi, mở phiên, giữ, đóng phiên cho gọn |
| Trong TCP/IP | Không có giao thức riêng, ứng dụng tự lo. Ví dụ: HTTP giữ một kết nối cho nhiều yêu cầu (`Connection: keep-alive`, câu 8.4); trang web nhớ bạn đã đăng nhập bằng cookie; mỗi lần `ssh` vào máy là một phiên |

**Tầng 4: Transport (giao vận)**

| Mục | Nội dung |
|---|---|
| Việc (X.200) | "transparent transfer of data between session-entities": đưa dữ liệu giữa hai **chương trình**, lo hộ việc gửi cho đủ, cho đúng |
| Dữ liệu gọi là | Segment với TCP. RFC 1122: "A segment is the unit of end-to-end transmission in the TCP protocol". Với UDP gọi là datagram |
| Gọi tên đích bằng | **Cổng** (port): 80 là nginx, 22 là `sshd` (câu 7.6) |
| Giao thức | TCP, UDP (câu 7.5) |
| Trong gói 141 byte | 32 byte header TCP: cổng nguồn 48804 (của `curl`) tới cổng đích 80, cờ `[P.]`, số thứ tự `seq` |
| Lệnh xem | `ss -tulnp` (cổng đang nghe), `ss -tn` (kết nối đang mở) |
| Hỏng thì thấy | Lỗi ngay `Couldn't connect`: không chương trình nào nghe cổng đó. Treo tới hết giờ: tường lửa vứt gói (câu 8.4) |

**Tầng 3: Network (mạng)**

| Mục | Nội dung |
|---|---|
| Việc (X.200) | "independence of routing and relay considerations": đưa gói tới đúng **máy** qua nhiều mạng, lo chuyện chọn đường để tầng trên khỏi lo |
| Dữ liệu gọi là | Gói IP (IP datagram, packet). RFC 1122: "An IP datagram is the unit of end-to-end transmission in the IP protocol" |
| Gọi tên đích bằng | Địa chỉ IP (câu 5) |
| Giao thức, thiết bị | IPv4, IPv6, ICMP (gói mà `ping` dùng); **router** |
| Trong gói 141 byte | 20 byte header IP: `192.168.1.10 > 203.0.113.80`, `ttl 64`, `proto TCP` |
| Lệnh xem | `ip a`, `ip route`, `ping`, `traceroute` |
| Hỏng thì thấy | `Network is unreachable`: không có đường (câu 1.1). `ping` mất 100% gói: đường có nhưng không tới được |

**Tầng 2: Data Link (liên kết dữ liệu)**

| Mục | Nội dung |
|---|---|
| Việc (X.200) | Đưa dữ liệu giữa các máy nối với nhau, và "detects and possibly corrects errors which may occur in the Physical Layer": phát hiện, có khi sửa, lỗi do tầng 1 gây ra |
| Dữ liệu gọi là | Khung (frame). RFC 1122: "A frame is the unit of transmission in a link layer protocol" |
| Gọi tên đích bằng | Địa chỉ MAC (câu 3.2) |
| Giao thức, thiết bị | Ethernet, Wi-Fi; ARP đổi IP ra MAC (câu 9.2); **switch** (câu 3.1) |
| Trong gói 141 byte | 14 byte header Ethernet: MAC nguồn `52:50:65:7f:5f:cc` tới MAC đích `fa:96:2a:6d:1b:ec` (của router), `ethertype IPv4` |
| Lệnh xem | `ip link`, `ip neigh`, `bridge fdb show` |
| Hỏng thì thấy | `ip neigh` báo `FAILED`: hỏi MAC mà không ai trả lời ([NW11](/bai/arp-dhcp)) |

**Tầng 1: Physical (vật lý)**

| Mục | Nội dung |
|---|---|
| Việc (X.200) | "the mechanical, electrical, functional and procedural means … for bit transmission": đầu cắm, điện, ánh sáng, sóng để truyền từng **bit** |
| Dữ liệu gọi là | Bit |
| Thiết bị | Cáp mạng, cáp quang, sóng Wi-Fi, phần thu phát của card mạng |
| Lệnh xem | `ip link`: `LOWER_UP` là có tín hiệu, `NO-CARRIER` là chưa (câu 3.3) |
| Hỏng thì thấy | Cáp lỏng, Wi-Fi yếu: `NO-CARRIER`, mất gói |

```nho
7 Application → chương trình nói chuyện: HTTP, DNS, SSH
6 Presentation → biểu diễn dữ liệu: Content-Type, UTF-8, mã hoá
5 Session → mở, giữ, đóng phiên
4 Transport → tới đúng chương trình: cổng, TCP, UDP; dữ liệu là segment
3 Network → tới đúng máy qua nhiều mạng: IP, router; dữ liệu là packet
2 Data Link → tới máy bên cạnh trong LAN: MAC, switch; dữ liệu là frame
1 Physical → bit trên dây, sóng, ánh sáng
```

### 4.6. Thấy các tầng trên một gói tin thật

Ở [NW5](/bai/mo-hinh-osi-tcp-ip), một gói yêu cầu web bắt bằng `tcpdump` dài 141 byte, gồm các lớp bọc lồng nhau:

| Lớp | Byte | Tầng TCP/IP | Chứa |
|---|---|---|---|
| Header Ethernet | 14 | Link | MAC nguồn, MAC đích |
| Header IP | 20 | Internet | IP nguồn, IP đích, TTL |
| Header TCP | 32 | Transport | Cổng nguồn, cổng đích, số thứ tự |
| Dữ liệu HTTP | 75 | Application | `GET / HTTP/1.1`, `Host: ...` |

14 + 20 + 32 + 75 = 141. Đi xuống từng tầng, mỗi tầng bọc thêm một header; tới nơi, đi lên từng tầng, mỗi tầng bóc header của mình. Việc này gọi là **đóng gói** (encapsulation).

Mỗi công cụ cũng nhìn ở một tầng:

| Tầng | Câu hỏi | Công cụ | Học ở |
|---|---|---|---|
| 1-2 | Card có lên không, có MAC gì? | `ip link`, `ip neigh` | [NW4](/bai/thiet-bi-mang), [NW11](/bai/arp-dhcp) |
| 3 | Có IP chưa, đi đường nào, tới được máy kia không? | `ip a`, `ip route`, `ping`, `traceroute` | [NW6](/bai/dia-chi-ip), [NW9](/bai/default-gateway) |
| 4 | Cổng có mở, có chương trình nghe không? | `ss -tulnp` | [NW10](/bai/port-tcp-udp) |
| 7 | Dịch vụ trả lời đúng không? | `curl -v`, `dig` | [NW13](/bai/http-https-ssh), [NW12](/bai/dns-nat) |

```nho
mô hình mạng → chia việc gửi dữ liệu thành tầng, mỗi tầng một việc
OSI 7 tầng → mô hình chuẩn ISO (1984), vẽ trước rồi làm giao thức
TCP/IP 4 tầng → giao thức làm trước, chạy thật, thành Internet
vì sao hai → hai nhóm, hai cách làm; TCP/IP thắng khi chạy, OSI ở lại để gọi tên
TCP/IP gộp → 5-6-7 thành Application; 1-2 thành Link
```

## 5. IP là gì, IPv4 và IPv6 khác gì nhau (note)

### 5.1. Định nghĩa

**Địa chỉ IP** là một con số dùng để **gọi tên một card mạng** trên mạng IP, để gói tin biết phải đi tới đâu. Nó giống **địa chỉ nhà**: có tên đường (phần **mạng**) và số nhà (phần **máy**). Bưu tá đi tới đúng đường trước, rồi tìm đúng số nhà; router cũng vậy: đưa gói tới đúng mạng, rồi mạng đó đưa tới đúng máy ([NW6](/bai/dia-chi-ip)).

### 5.2. IP gắn với card mạng, không phải với máy

IP được **gán cho card mạng** (network interface). Một máy có nhiều card thì có nhiều IP: laptop ở câu 3.3 có bốn card, bốn địa chỉ `127.0.0.1`, `192.168.0.108`, `192.168.122.1`, `172.17.0.1`. Router ở câu 1.1 có hai card, hai địa chỉ, mỗi địa chỉ ở một mạng.

### 5.3. IPv4 trông thế nào

IPv4 dài **32 bit**, viết thành **4 số** (mỗi số 8 bit, gọi là một octet) cách nhau bằng dấu chấm. Mỗi số từ **0 đến 255**, vì 8 bit lớn nhất là `11111111` = 255.

```bash
ipcalc -n 192.168.1.10
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ipcalc` | Máy tính địa chỉ IP: in mạng, dải máy, cả dạng nhị phân. Linux Mint chưa có sẵn, cài bằng `sudo apt install ipcalc` | [NW6](/bai/dia-chi-ip) |
| `-n` | Không tô màu | [NW6](/bai/dia-chi-ip) |
| `192.168.1.10` | Địa chỉ cần xem. Không ghi mask thì `ipcalc` coi như `/24` | [NW6](/bai/dia-chi-ip) |

```text
Address:   192.168.1.10         11000000.10101000.00000001. 00001010
Netmask:   255.255.255.0 = 24   11111111.11111111.11111111. 00000000
Wildcard:  0.0.0.255            00000000.00000000.00000000. 11111111
=>
Network:   192.168.1.0/24       11000000.10101000.00000001. 00000000
HostMin:   192.168.1.1          11000000.10101000.00000001. 00000001
HostMax:   192.168.1.254        11000000.10101000.00000001. 11111110
Broadcast: 192.168.1.255        11000000.10101000.00000001. 11111111
Hosts/Net: 254                   Class C, Private Internet
```

Dòng `Address` cho thấy mỗi số thật ra là 8 bit: 192 = `11000000`, 168 = `10101000`, 1 = `00000001`, 10 = `00001010`. Dấu cách trong dãy bit là ranh giới: bên trái là phần **mạng**, bên phải là phần **máy**. Ranh giới đặt ở đâu do **subnet mask** quyết định (câu 6).

### 5.4. Các loại địa chỉ cần phân biệt

| Loại | Dải | Nghĩa | Học ở |
|---|---|---|---|
| Private | `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | Dùng trong nhà, công ty; không đi được trên Internet; nhà nào cũng dùng lại được (RFC 1918) | [NW6](/bai/dia-chi-ip) |
| Public | Phần còn lại (trừ dải đặc biệt) | Duy nhất trên toàn Internet, do tổ chức cấp phát quản lý | [NW6](/bai/dia-chi-ip) |
| Loopback | `127.0.0.0/8` | Chính máy mình, hay dùng `127.0.0.1` | [NW4](/bai/thiet-bi-mang) |
| Link-local | `169.254.0.0/16` | Máy tự đặt khi không xin được DHCP | [NW11](/bai/arp-dhcp) |
| CGNAT | `100.64.0.0/10` | Nhà mạng dùng cho NAT cấp nhà mạng | [NW12](/bai/dns-nat) |

Một địa chỉ có thể do bạn **đặt tay** (tĩnh, [Bài 34](/bai/cau-hinh-dia-chi-ip)) hoặc do **DHCP cấp tự động** (động, câu 9.1).

### 5.5. IPv4 và IPv6 khác gì nhau

**IPv6** là bản IP mới, làm ra vì IPv4 không đủ địa chỉ (câu 9.4). RFC 8200 viết: "IPv6 increases the IP address size from 32 bits to 128 bits". Hai bản chạy **song song**: một card có thể có cả địa chỉ IPv4 lẫn IPv6, mỗi bản có bảng định tuyến riêng.

| | IPv4 | IPv6 | Nguồn |
|---|---|---|---|
| Độ dài | 32 bit | 128 bit | RFC 791, RFC 8200 |
| Cách viết | 4 số thập phân, dấu chấm: `172.66.147.243` | 8 nhóm hệ 16, dấu hai chấm; `::` thay một dãy nhóm toàn 0: `2606:4700:10::ac42:93f3` | RFC 5952 |
| Số địa chỉ | 2^32, khoảng 4,3 tỷ, đã cạn | 2^128, khoảng 3,4 × 10^38 | |
| Chính máy mình | `127.0.0.1` | `::1` | RFC 4291 |
| Địa chỉ tự sinh trong LAN | `169.254.x.x`, chỉ khi không xin được DHCP | `fe80::…` (link-local): "All interfaces are required to have at least one Link-Local unicast address", card nào cũng có | RFC 4291 |
| Tìm MAC của máy bên cạnh | ARP, hỏi bằng broadcast (câu 9.2) | Neighbor Discovery (ND), thay cho ARP | RFC 4861 |
| Broadcast | Có | Không có: "There are no broadcast addresses in IPv6", dùng multicast thay | RFC 4291 |
| Tự lấy địa chỉ | DHCP (câu 9.1) | Tự tạo từ thông báo của router (SLAAC) | RFC 4862 |
| NAT | Cần, vì thiếu địa chỉ (câu 9.4) | Không cần cho chuyện thiếu địa chỉ: "IPv6 was designed with the intention of making NAT unnecessary" | RFC 4864 |
| Cỡ mạng hay gặp | `/24` | `/64`: phần máy (interface ID) "required to be 64 bits long" | RFC 4291 |

Thử trên máy ảo Ubuntu 24.04:

```bash
ip -br link show ens3
ip -4 addr show ens3
ip -6 addr show ens3
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip -br link show ens3` | MAC của card `ens3` (câu 3.2) | [NW4](/bai/thiet-bi-mang) |
| `ip -4 addr show ens3` | Chỉ địa chỉ IPv4 của `ens3` | [NW4](/bai/thiet-bi-mang) |
| `-6` | Chỉ địa chỉ IPv6 | [NW6](/bai/dia-chi-ip) |

```text
ens3             UP             52:54:00:12:34:56 <BROADCAST,MULTICAST,UP,LOWER_UP> 
2: ens3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    altname enp0s3
    inet 10.0.2.15/24 metric 100 brd 10.0.2.255 scope global dynamic ens3
       valid_lft 65658sec preferred_lft 65658sec
2: ens3: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc fq_codel state UP group default qlen 1000
    altname enp0s3
    inet6 fec0::5054:ff:fe12:3456/64 scope site dynamic mngtmpaddr noprefixroute 
       valid_lft 86222sec preferred_lft 14222sec
    inet6 fe80::5054:ff:fe12:3456/64 scope link 
       valid_lft forever preferred_lft forever
```

| Dòng | Nghĩa |
|---|---|
| `inet 10.0.2.15/24 … dynamic` | Địa chỉ IPv4, xin qua DHCP (`dynamic`: có thời hạn thuê) |
| `inet6 fe80::5054:ff:fe12:3456/64 scope link` | IPv6 link-local: card tự sinh, chỉ dùng trong LAN, không hết hạn (`forever`) |
| `inet6 fec0::5054:ff:fe12:3456/64 scope site dynamic` | IPv6 tự tạo từ thông báo của router ảo của QEMU. Tài liệu QEMU: mạng IPv6 máy ảo thấy "default is fec0::/64". `fec0::` là loại site-local, RFC 3879 (năm 2004) đã bỏ, QEMU vẫn dùng làm mạng trong |
| `5054:ff:fe12:3456` | Nửa sau 64 bit, làm từ MAC theo RFC 4291, xem hình dưới |

```minhhoa
  MAC của card:        52:54:00:12:34:56
  chèn ff:fe ở giữa:   52:54:00:ff:fe:12:34:56
  đảo bit u/l          52 = 01010010
  (bit thứ 7 từ trái): 50 = 01010000
  được:                50:54:00:ff:fe:12:34:56
  viết kiểu IPv6:      5054:00ff:fe12:3456 → gọn: 5054:ff:fe12:3456
  link-local:          fe80::5054:ff:fe12:3456
```

RFC 4291 ghi đúng hai bước này: chèn hai byte "0xFF and 0xFE" vào giữa MAC, rồi "inverting the value of the universal/local bit".

Đường đi và hàng xóm IPv6:

```bash
ip -6 route show dev ens3
ip -6 neigh show dev ens3
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip -6 route` | Bảng định tuyến IPv6, riêng với bảng IPv4 | [NW9](/bai/default-gateway) |
| `ip -6 neigh` | Bảng hàng xóm IPv6: IP nào ở MAC nào | [NW11](/bai/arp-dhcp) |
| `show dev ens3` | Chỉ các dòng của card `ens3` | [NW9](/bai/default-gateway) |

```text
fe80::/64 proto kernel metric 256 pref medium
fec0::/64 proto ra metric 100 expires 86221sec hoplimit 64 pref medium
default via fe80::2 proto ra metric 100 expires 1621sec hoplimit 64 pref medium
fe80::2 lladdr 52:56:00:00:00:02 router STALE 
fec0::2 lladdr 52:56:00:00:00:02 router STALE 
```

| Dòng | Nghĩa |
|---|---|
| `fec0::/64 proto ra` | Mạng học từ thông báo của router (`ra`: Router Advertisement), không phải DHCP |
| `default via fe80::2 proto ra` | Đường ra ngoài cũng học từ thông báo đó. Router được gọi bằng địa chỉ link-local `fe80::2` |
| `fe80::2 lladdr 52:56:00:00:00:02 router` | Router `fe80::2` ở MAC `52:56:00:00:00:02`. IPv6 học bảng này bằng Neighbor Discovery, không dùng ARP |

Một trang web có thể có cả hai loại địa chỉ:

```bash
dig +short example.com A
dig +short example.com AAAA
curl -6 -s -o /dev/null -w "%{http_code} %{remote_ip}\n" -m 5 http://example.com/; echo "exit=$?"
curl -4 -s -o /dev/null -w "%{http_code} %{remote_ip}\n" -m 5 http://example.com/
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `dig +short example.com A` | Hỏi DNS địa chỉ IPv4 (bản ghi `A`), chỉ in kết quả | [MR25](/bai/dns-phia-may-khach) |
| `AAAA` | Bản ghi địa chỉ IPv6 | [NW12](/bai/dns-nat) |
| `curl -6` / `curl -4` | Bắt `curl` chỉ dùng IPv6 / chỉ dùng IPv4 | |
| `-s -o /dev/null` | Không in thanh tiến trình, bỏ nội dung trang | [MR24](/bai/kiem-tra-mang) |
| `-w "%{http_code} %{remote_ip}\n"` | In mã trạng thái HTTP và IP đã kết nối tới | [MR24](/bai/kiem-tra-mang) |
| `-m 5` | Chờ tối đa 5 giây | |
| `; echo "exit=$?"` | In mã thoát của `curl` | [Bài 13](/bai/chuyen-huong-va-pipe) |

```text
172.66.147.243
104.20.23.154
2606:4700:10::ac42:93f3
2606:4700:10::6814:179a
000 
exit=7
200 104.20.23.154
```

`example.com` có cả địa chỉ IPv4 (bản ghi `A`) lẫn IPv6 (`AAAA`). Ở mạng dùng khi viết bài, đi Internet bằng IPv6 không được: `curl -6` ra `000` và mã thoát 7 (không kết nối được), trong máy ảo lẫn trên laptop. Bằng IPv4 thì được `200`. Có địa chỉ IPv6 trên card chưa có nghĩa là ra Internet bằng IPv6 được: còn tuỳ router và nhà mạng.

```nho
IP → địa chỉ của một card mạng, để gói tin tới đúng nơi
IPv4 → 32 bit, 4 số 0–255 cách nhau dấu chấm
IPv6 → 128 bit, 8 nhóm hệ 16, :: thay một dãy nhóm 0
fe80:: → link-local, card IPv6 nào cũng tự có
IPv6 → không broadcast, không ARP (dùng ND), không cần NAT để đủ địa chỉ
private (10., 172.16–31., 192.168.) → trong nhà; public → trên Internet
ip -4 -br a / ip -6 addr → địa chỉ IPv4 / IPv6 của các card
```

## 6. Subnet (note)

### 6.1. Subnet là gì, vì sao cần

**Subnet** (mạng con) là một nhóm địa chỉ IP **chung phần mạng**. Các máy cùng subnet nói chuyện **thẳng** với nhau qua LAN; muốn tới máy khác subnet thì phải gửi qua **router** (default gateway, câu 1.1 và 6.6). Ví dụ trên mạng thử:

| Máy A `192.168.1.10/24` gửi tới | Cùng subnet? | Gửi thế nào |
|---|---|---|
| `192.168.1.20` | Có, cùng `192.168.1.0/24` | Gửi thẳng tới máy đó |
| `203.0.113.80` | Không | Gửi cho router `192.168.1.1` |

Chia mạng thành nhiều subnet để: nhóm máy theo phòng ban hay tầng nhà; giới hạn **broadcast** (gói gửi cho mọi máy, [NW11](/bai/arp-dhcp)) trong một nhóm nhỏ; đặt luật tường lửa giữa các nhóm; không phí địa chỉ ([NW7](/bai/subnet-mask-cidr)).

### 6.2. Subnet mask: đánh dấu phần mạng

**Subnet mask** cũng là 32 bit, viết như một địa chỉ IP. Bit **1** đánh dấu phần **mạng**, bit **0** đánh dấu phần **máy**. Các bit 1 luôn đứng liền nhau ở bên trái.

Ghi chú của bạn có viết `1..1. 1..1. 1..1. 0..0` và "networkid không thay đổi, phần thay đổi là 000". Viết đầy đủ cho đúng:

```minhhoa
  IP:    192      . 168      . 1        . 10
         11000000 . 10101000 . 00000001 . 00001010
  Mask:  11111111 . 11111111 . 11111111 . 00000000   (255.255.255.0)
         └──── 24 bit 1: phần mạng ─────┘   └ 8 bit 0: ┘
                    cố định                     phần máy
```

Ba số đầu (`192.168.1`) là phần mạng: mọi máy trong subnet đều giống nhau ở đây. Chỉ số cuối được thay đổi, từ `00000000` (0) tới `11111111` (255). Vì vậy dải của subnet là `192.168.1.0` → `192.168.1.255`.

Vì các bit 1 đứng liền nhau từ trái, mỗi số trong mask chỉ có thể là một trong 9 giá trị:

| Nhị phân | `00000000` | `10000000` | `11000000` | `11100000` | `11110000` | `11111000` | `11111100` | `11111110` | `11111111` |
|---|---|---|---|---|---|---|---|---|---|
| Thập phân | 0 | 128 | 192 | 224 | 240 | 248 | 252 | 254 | 255 |

### 6.3. CIDR: viết mask bằng một con số

Thay vì viết `255.255.255.0`, viết `/24`: **số bit 1** của mask. Cách viết này gọi là **CIDR** (Classless Inter-Domain Routing, ra đời năm 1993). Bảng trong ghi chú của bạn đúng; thêm cột số máy dùng được:

| CIDR | Mask | Bit máy | Tổng địa chỉ (2^bit máy) | Máy dùng được (tổng − 2) |
|---|---|---|---|---|
| `/8` | 255.0.0.0 | 24 | 16.777.216 | 16.777.214 |
| `/16` | 255.255.0.0 | 16 | 65.536 | 65.534 |
| `/22` | 255.255.252.0 | 10 | 1.024 | 1.022 |
| `/24` | 255.255.255.0 | 8 | 256 | 254 |
| `/25` | 255.255.255.128 | 7 | 128 | 126 |
| `/26` | 255.255.255.192 | 6 | 64 | 62 |
| `/27` | 255.255.255.224 | 5 | 32 | 30 |
| `/28` | 255.255.255.240 | 4 | 16 | 14 |
| `/30` | 255.255.255.252 | 2 | 4 | 2 |

Số càng lớn, subnet càng nhỏ. Công thức: subnet `/n` có **2^(32 − n)** địa chỉ, dùng được **2^(32 − n) − 2** cho máy.

### 6.4. Vì sao bỏ .0 và .255

Ghi chú hỏi "tìm hiểu lý do bỏ 0 và 255". Trong mỗi subnet có hai địa chỉ dành riêng, không đặt cho máy nào:

| Địa chỉ | Phần máy | Dùng để | Thấy ở đâu |
|---|---|---|---|
| `192.168.1.0` (đầu dải) | Toàn bit **0** | **Tên của cả mạng**, dùng trong bảng định tuyến | `ip route` in dòng `192.168.1.0/24 dev eth0 ...` ([NW9](/bai/default-gateway)) |
| `192.168.1.255` (cuối dải) | Toàn bit **1** | **Broadcast**: gửi tới địa chỉ này là gửi cho mọi máy trong subnet | `ip a` in `brd 192.168.1.255` ([NW7](/bai/subnet-mask-cidr)) |

Vì vậy `/24` có 256 địa chỉ nhưng chỉ **254** đặt cho máy (`.1` tới `.254`). Hai trường hợp đặc biệt: `/31` chỉ có 2 địa chỉ, dùng cho đường nối thẳng giữa hai router, cả hai đều dùng được (RFC 3021); `/32` là đúng một địa chỉ.

Chú ý: "bỏ .0 và .255" chỉ đúng với `/24`. Với subnet khác, hai địa chỉ bỏ ra là **đầu và cuối của subnet đó**, ví dụ `192.168.1.64/26` bỏ `.64` và `.127` (câu 6.8).

### 6.5. Vì sao gateway thường là .1

Địa chỉ dùng được nhỏ nhất của `192.168.1.0/24` là `.1`, và người ta **quen** đặt nó cho router: dễ nhớ, máy nào cũng đoán được. Đây là **thói quen, không phải luật**: có nơi đặt router ở `.254`. Điều bắt buộc duy nhất là gateway phải nằm **trong** subnet của máy ([NW9](/bai/default-gateway)).

### 6.6. Gateway nằm ở đâu trong chuyện này

Máy quyết định gửi thẳng hay gửi qua gateway như sau: lấy IP đích, so phần mạng với phần mạng của chính mình (theo mask). **Giống** thì gửi thẳng; **khác** thì gửi cho default gateway. Xem quyết định đó bằng `ip route get` (câu 1.1, [NW9](/bai/default-gateway)).

### 6.7. Tính tay: phép AND, với địa chỉ trong ghi chú

Ghi chú có dòng `inet 172.16.50.194/22`. Subnet của địa chỉ này là gì, dải từ đâu tới đâu?

Cách làm: viết IP và mask ra nhị phân, rồi **AND** từng bit (1 AND 1 = 1, còn lại ra 0). Kết quả là **địa chỉ mạng**. Bật hết bit máy lên 1 là **broadcast**.

`/22` = 22 bit 1 → mask `255.255.252.0`. Hai số đầu của mask là 255 nên giữ nguyên `172.16`; số cuối của mask là 0 nên phần đó toàn bit máy. Chỉ cần tính số thứ ba:

```minhhoa
  50   = 0 0 1 1 0 0 | 1 0
  252  = 1 1 1 1 1 1 | 0 0      ← 6 bit mạng, 2 bit máy
  AND  = 0 0 1 1 0 0 | 0 0  = 48  → địa chỉ mạng 172.16.48.0

  Bật hết bit máy (2 bit này và cả số cuối):
         0 0 1 1 0 0 | 1 1  = 51  → broadcast 172.16.51.255
```

| | Kết quả |
|---|---|
| Địa chỉ mạng | `172.16.48.0/22` |
| Máy đầu | `172.16.48.1` |
| Máy cuối | `172.16.51.254` |
| Broadcast | `172.16.51.255` |
| Số máy | 2^10 − 2 = 1022 |

Kiểm tra bằng `ipcalc`:

```bash
ipcalc -n 172.16.50.194/22
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ipcalc -n` | Máy tính địa chỉ IP, không tô màu | [NW7](/bai/subnet-mask-cidr) |
| `172.16.50.194/22` | Địa chỉ cần tính, viết kiểu CIDR | [NW7](/bai/subnet-mask-cidr) |

```text
Address:   172.16.50.194        10101100.00010000.001100 10.11000010
Netmask:   255.255.252.0 = 22   11111111.11111111.111111 00.00000000
Wildcard:  0.0.3.255            00000000.00000000.000000 11.11111111
=>
Network:   172.16.48.0/22       10101100.00010000.001100 00.00000000
HostMin:   172.16.48.1          10101100.00010000.001100 00.00000001
HostMax:   172.16.51.254        10101100.00010000.001100 11.11111110
Broadcast: 172.16.51.255        10101100.00010000.001100 11.11111111
Hosts/Net: 1022                  Class B, Private Internet
```

Khớp tính tay. Chú ý subnet này gồm **bốn** số thứ ba: 48, 49, 50, 51. Vì vậy `172.16.49.7` cùng subnet với `172.16.50.194`, dù số thứ ba khác nhau.

### 6.8. Cách nhanh: bước nhảy

Số mask ở octet đang xét là `m` thì các subnet bắt đầu cách nhau **256 − m**:

| Mask | Bước nhảy | Các subnet bắt đầu tại |
|---|---|---|
| `/22` (octet ba là 252) | 256 − 252 = 4 | ..., 44, **48**, 52, ... ở octet ba → 50 nằm trong khoảng 48–51 |
| `/26` (octet bốn là 192) | 256 − 192 = 64 | .0, .64, .128, .192 |
| `/27` (octet bốn là 224) | 256 − 224 = 32 | .0, .32, .64, ..., .224 |

### 6.9. Chia subnet

**Chia subnet** là **mượn bit máy làm bit mạng**: mượn `k` bit thì được **2^k** subnet nhỏ hơn, mỗi subnet còn ít bit máy hơn ([NW8](/bai/chia-subnet)).

Ví dụ trong ghi chú: chia `192.168.1.0/24` thành 4 subnet bằng nhau.

| Bước | Làm | Ở đây |
|---|---|---|
| 1 | Cần bao nhiêu subnet → mượn bao nhiêu bit | 4 = 2^2 → mượn 2 bit |
| 2 | Mask mới | /24 + 2 = **/26** (255.255.255.192) |
| 3 | Mỗi subnet có bao nhiêu địa chỉ | 2^(32 − 26) = 64, dùng được 62 |
| 4 | Bước nhảy | 256 − 192 = 64 |
| 5 | Liệt kê | .0, .64, .128, .192 |

```bash
ipcalc -n -b 192.168.1.0/24 26 | grep -E "^(Network|Broadcast)"
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `-b` | Không in dạng nhị phân, cho gọn | [NW8](/bai/chia-subnet) |
| `192.168.1.0/24 26` | Chia mạng `/24` này thành các subnet `/26` | [NW8](/bai/chia-subnet) |
| `\| grep -E "^(Network\|Broadcast)"` | Chỉ giữ dòng địa chỉ mạng và broadcast | [Bài 15](/bai/bieu-thuc-chinh-quy) |

```text
Network:   192.168.1.0/24       
Broadcast: 192.168.1.255        
Network:   192.168.1.0/26       
Broadcast: 192.168.1.63         
Network:   192.168.1.64/26      
Broadcast: 192.168.1.127        
Network:   192.168.1.128/26     
Broadcast: 192.168.1.191        
Network:   192.168.1.192/26     
Broadcast: 192.168.1.255        
```

Hai dòng đầu là mạng gốc `/24`; bốn cặp sau là bốn subnet, đúng như bảng trong ghi chú của bạn:

| Subnet | Địa chỉ mạng | Máy dùng được | Broadcast |
|---|---|---|---|
| 1 | `192.168.1.0/26` | `.1` – `.62` | `.63` |
| 2 | `192.168.1.64/26` | `.65` – `.126` | `.127` |
| 3 | `192.168.1.128/26` | `.129` – `.190` | `.191` |
| 4 | `192.168.1.192/26` | `.193` – `.254` | `.255` |

Bài toán ngược, hay gặp hơn: mỗi phòng có 25 máy, cần subnet cỡ nào? Tìm số bit máy nhỏ nhất sao cho 2^bit − 2 ≥ 25: 2^5 − 2 = 30 ≥ 25, nên cần 5 bit máy → **/27**. Các phòng cần cỡ khác nhau thì chia mỗi subnet một cỡ (gọi là VLSM, [NW8](/bai/chia-subnet)).

### 6.10. Vì sao subnet lại chia thành nhiều loại (note)

"Nhiều loại" có ba nghĩa, nghĩa nào cũng có lý do.

**Loại 1: lớp A, B, C, cách chia cũ đã bỏ.** Thời đầu (RFC 791, năm 1981), IPv4 chia theo **lớp**: nhìn số đầu tiên là biết phần mạng dài bao nhiêu ([NW6](/bai/dia-chi-ip)).

| Lớp | Số đầu | Phần mạng | Mỗi mạng có |
|---|---|---|---|
| A | 1 – 126 | `/8` | khoảng 16,7 triệu địa chỉ |
| B | 128 – 191 | `/16` | 65.536 địa chỉ |
| C | 192 – 223 | `/24` | 256 địa chỉ |

Chỉ có ba cỡ, nên rất phí. RFC 4632 kể lại: tháng 1/1992, nhóm kỹ sư của IETF (tổ chức làm chuẩn Internet) thấy ba vấn đề lớn:

| Vấn đề (RFC 4632) | Nghĩa |
|---|---|
| "Exhaustion of the Class B network address space" | Lớp C chỉ 254 máy, quá nhỏ; lớp B 65.534 máy, quá to với đa số tổ chức. Lớp B lại là cỡ vừa nhất để chọn, nên lớp B cạn dần |
| "Growth of routing tables in Internet routers" | Mỗi mạng một dòng trong bảng định tuyến của router trên Internet, bảng phình to quá sức |
| "Eventual exhaustion of the 32-bit IPv4 address space" | Sớm muộn cũng hết địa chỉ IPv4 |

Cách sửa là **CIDR** (1993): độ dài phần mạng ghi bằng `/n`, chọn bao nhiêu cũng được, không theo lớp. Ngày nay "lớp" chỉ còn là tên gọi: `ipcalc` vẫn in `Class C` (câu 5.3), RFC 4632 ghi `/24` là legacy "Class C".

**Loại 2: cỡ khác nhau, vì nhu cầu khác nhau.** Có CIDR thì mỗi mạng chọn cỡ vừa đủ, không phí:

| Nhu cầu | Cỡ | Ghi chú |
|---|---|---|
| Một máy | `/32` | RFC 4632 gọi là "host route" |
| Đường nối thẳng giữa hai router | `/31` (2 địa chỉ, dùng cả hai) hoặc `/30` (2 máy dùng được) | RFC 4632 ghi `/31` là "p2p link" (nối điểm với điểm), RFC 3021 |
| Một phòng 25 máy | `/27` (30 máy) | 2^5 − 2 = 30 ≥ 25 (câu 6.9) |
| Mạng nhà, văn phòng nhỏ | `/24` (254 máy) | Laptop: `192.168.0.0/24` (câu 1.1) |
| Mạng lớn | `/16` (65.534 máy) | `docker0` trên laptop: `172.17.0.0/16` (câu 3.3) |
| Mọi địa chỉ | `/0` | RFC 4632 gọi là "default route": chính dòng `default` của `ip route` |

**Loại 3: dải theo mục đích.** Private, public, loopback, link-local, CGNAT là các dải dành cho việc khác nhau (bảng câu 5.4). Ba dải private có cỡ lạ (`/8`, `/12`, `/16`) cũng là vì lớp: RFC 1918 ghi dải đầu là "a single class A", dải hai là "16 contiguous class B", dải ba là "256 contiguous class C".

```nho
subnet → nhóm IP chung phần mạng; cùng subnet gửi thẳng, khác subnet qua gateway
mask → bit 1 là mạng, bit 0 là máy; /n = số bit 1
/n → 2^(32−n) địa chỉ, 2^(32−n) − 2 máy
đầu dải → địa chỉ mạng; cuối dải → broadcast; không đặt cho máy
IP AND mask → địa chỉ mạng; bật hết bit máy → broadcast
bước nhảy → 256 − số mask ở octet đang xét
chia subnet → mượn k bit máy → 2^k subnet
lớp A/B/C → cách chia cũ, bỏ năm 1993 vì phí địa chỉ, bảng định tuyến phình
CIDR → chọn cỡ vừa đủ: /32 một máy, /31 nối router, /24 nhà, /16 lớn, /0 default
```

## 7. SSH, HTTP, HTTPS, TCP, UDP là gì (note)

### 7.1. Mỗi cái ở tầng nào

Năm cái này nằm ở **hai tầng** khác nhau (câu 4). **TCP**, **UDP** ở tầng 4: chở dữ liệu giữa hai chương trình. **HTTP**, **HTTPS**, **SSH** ở tầng 7: luật nói chuyện của từng loại ứng dụng, chạy **bên trên** TCP.

```minhhoa
  HTTP     HTTPS (HTTP + TLS)     SSH      DNS, DHCP   ← tầng 7
    │            │                 │           │
    └────────────┴─────────────────┘           │
                 TCP                          UDP       ← tầng 4
                  └──────────────┬─────────────┘
                                 IP                     ← tầng 3
```

| Giao thức | Tầng | Một câu | Cổng mặc định |
|---|---|---|---|
| TCP | 4 | Gửi có kết nối: bắt tay trước, đánh số, xác nhận, gửi lại phần mất | |
| UDP | 4 | Gửi luôn từng gói, không bắt tay, không gửi lại | |
| HTTP | 7 | Luật hỏi và đáp của web, bằng chữ | 80/tcp |
| HTTPS | 7 | HTTP chạy trong kênh mã hoá TLS (câu 9.3) | 443/tcp |
| SSH | 7 | Đăng nhập và điều khiển máy khác từ xa qua kênh mã hoá | 22/tcp |

Tài liệu gốc viết:

| Giao thức | Tài liệu | Nguyên văn |
|---|---|---|
| TCP | RFC 9293 | "TCP provides a reliable, in-order, byte-stream service": đủ, đúng thứ tự, một dòng byte liền |
| UDP | RFC 768 | "delivery and duplicate protection are not guaranteed": không bảo đảm tới nơi, không chống trùng |
| HTTP | RFC 9110 | "a stateless application-level protocol": giao thức tầng ứng dụng, mỗi yêu cầu đứng riêng |
| HTTPS | RFC 9110 | Cổng mặc định là "TCP port 443 (the reserved port for HTTP over TLS)" |
| SSH | RFC 4251 | "a protocol for secure remote login and other secure network services over an insecure network" |

### 7.2. HTTP: hỏi đáp bằng chữ

Gõ tay một yêu cầu HTTP bằng `nc` để thấy HTTP chỉ là chữ (trích [NW13](/bai/http-https-ssh)):

```bash
printf "GET / HTTP/1.1\r\nHost: 203.0.113.80\r\nConnection: close\r\n\r\n" | nc 203.0.113.80 80
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `printf "..."` | In ra đúng chuỗi chữ của yêu cầu | [MR9](/bai/bash-script-dau-tien) |
| `\r\n` | Hết một dòng theo luật HTTP | [NW13](/bai/http-https-ssh) |
| `GET / HTTP/1.1` | Dòng đầu: phương thức `GET` (lấy), đường dẫn `/`, phiên bản HTTP/1.1 | [NW13](/bai/http-https-ssh) |
| `Host: 203.0.113.80` | Header bắt buộc của HTTP/1.1: tên máy muốn gọi | [NW13](/bai/http-https-ssh) |
| `Connection: close` | Trả lời xong thì đóng kết nối | [NW13](/bai/http-https-ssh) |
| `\|` | Đưa chữ đó vào `nc` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `nc 203.0.113.80 80` | Mở kết nối TCP tới cổng 80 của máy chủ, gửi chữ đi, in câu trả lời | [MR24](/bai/kiem-tra-mang) |

```text
HTTP/1.1 200 OK
Server: nginx/1.24.0 (Ubuntu)
Date: Sun, 06 Dec 2026 08:59:54 GMT
Content-Type: text/html
Content-Length: 33
Last-Modified: Sun, 06 Dec 2026 08:10:12 GMT
Connection: close
ETag: "6b151864-21"
Accept-Ranges: bytes

<h1>Xin chao tu may chu web</h1>
```

Dòng đầu là mã trạng thái (`200 OK`), rồi các header, một dòng trống, rồi nội dung trang. Tất cả là **chữ thường**: ai đứng giữa đường (cùng Wi-Fi quán cà phê, nhà mạng) bắt gói bằng `tcpdump -A` cũng đọc được nguyên văn, kể cả mật khẩu gửi qua form ([NW13](/bai/http-https-ssh)).

### 7.3. HTTPS: HTTP bọc trong TLS

**HTTPS** là HTTP chạy bên trong một kênh **TLS**, mặc định ở **cổng 443**. Nội dung HTTP giữ nguyên, chỉ là trước khi gửi được TLS mã hoá. Bắt gói phản hồi HTTPS chứa đúng trang web ở trên (trích [NW13](/bai/http-https-ssh), mấy dòng đầu):

```text
15:59:08.581521 IP 203.0.113.80.443 > 192.168.1.10.36996: Flags [P.], seq 1395:1695, ack 689, win 64, options [nop,nop,TS val 112752567 ecr 941343385], length 300
E..`.N@.?..F..qP...
......1OL.Q....@.U.....
..w.8.......'5.+.b.4........!..g.....7.i.8..Z.....Dg..Di...s..U.g@.T+..=..B..z. U 	.lr...#.Q.75,.k........DJ..Z.5.,.hDY<
```

Không còn `HTTP/1.1 200 OK`, không còn `Xin chao`. Gói dài 300 byte: đúng 278 byte phản hồi HTTP cộng 22 byte TLS thêm vào để đóng gói và kiểm tra toàn vẹn. TLS bắt đầu thế nào ở câu 9.3.

### 7.4. SSH: điều khiển máy từ xa

**SSH** (Secure Shell) cho bạn ngồi ở laptop mà gõ lệnh trên máy khác, ví dụ máy chủ Ubuntu trên cloud. Máy chủ chạy dịch vụ `sshd` nghe cổng **22**; bạn dùng lệnh `ssh` ([MR28](/bai/ssh-va-ma-hoa)). SSH giống HTTPS ở chỗ có kênh **mã hoá** và **kiểm tra máy chủ**, nhưng cách kiểm tra khác:

| | HTTPS | SSH |
|---|---|---|
| Ai bảo đảm máy chủ là thật | CA đã ký chứng chỉ (câu 9.5) | **Chính bạn**: lần đầu kết nối, `ssh` in fingerprint (dấu vân tay) khoá của máy chủ và hỏi có tin không |
| Lần sau | Kiểm tra lại chữ ký CA | So với khoá đã lưu trong `~/.ssh/known_hosts`. Khác đi thì `ssh` cảnh báo và dừng |
| Người dùng chứng minh mình là ai | Thường bằng mật khẩu trong trang web | Mật khẩu, hoặc cặp khoá (nên dùng) |

| | HTTP | HTTPS | SSH |
|---|---|---|---|
| Cổng mặc định | 80 | 443 | 22 |
| Mã hoá | Không | Có (TLS) | Có |
| Xác thực máy chủ | Không | Chứng chỉ do CA ký | Fingerprint + `known_hosts` |
| Dùng cho | Chủ yếu để chuyển sang HTTPS | Web, API | Quản trị máy, chép file (`scp`, `rsync`) |
| Công cụ xem | `curl -v`, `nc` | `curl -v`, `openssl s_client` | `ssh -v` |

### 7.5. TCP và UDP

**TCP** (Transmission Control Protocol) gửi **có kết nối**: hai bên chào hỏi trước (câu 8), rồi mới gửi dữ liệu, và mỗi phần dữ liệu đều được xác nhận ([NW10](/bai/port-tcp-udp)).

| TCP đảm bảo | Bằng cách |
|---|---|
| Không mất | Bên nhận gửi **ACK** (xác nhận). Gửi mà lâu không thấy ACK thì gửi lại |
| Đúng thứ tự | Mỗi byte có **số thứ tự** (seq). Gói tới lộn xộn thì bên nhận xếp lại theo số |
| Không dồn quá sức bên nhận | Bên nhận báo còn nhận được bao nhiêu (cửa sổ, `win`); bên gửi không gửi quá mức đó |

**UDP** (User Datagram Protocol) gửi **không kết nối**: có dữ liệu là gửi ngay một gói. Hỏi DNS là ví dụ điển hình. Bắt gói UDP cổng 53 trong lúc hỏi địa chỉ của `web.lab` (trích [NW10](/bai/port-tcp-udp)):

```bash
sudo tcpdump -i eth0 -n -c 2 "udp port 53"
dig @192.168.1.1 web.lab +short
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo tcpdump -i eth0 -n` | Bắt gói trên card `eth0`, in số IP, số cổng | [NW2](/bai/goi-tin) |
| `-c 2` | Bắt đủ 2 gói rồi dừng | [NW2](/bai/goi-tin) |
| `"udp port 53"` | Chỉ gói UDP cổng 53 (DNS) | [NW10](/bai/port-tcp-udp) |
| `dig @192.168.1.1 web.lab +short` | Hỏi máy chủ DNS `192.168.1.1` địa chỉ của `web.lab`, chỉ in kết quả | [MR25](/bai/dns-phia-may-khach) |

```text
15:36:39.879093 IP 192.168.1.10.36640 > 192.168.1.1.53: 1502+ [1au] A? web.lab. (48)
15:36:39.879392 IP 192.168.1.1.53 > 192.168.1.10.36640: 1502* 1/0/1 A 203.0.113.80 (52)
```

Chỉ **hai gói**: một hỏi, một trả lời. Không SYN, không ACK, không FIN. Mất gói thì UDP **không** tự gửi lại, chương trình tự lo: `dig` chờ không thấy trả lời thì tự hỏi lại.

| | TCP | UDP |
|---|---|---|
| Kết nối | Bắt tay trước khi gửi (câu 8) | Không, gửi luôn |
| Mất gói | Tự gửi lại | Không gửi lại; chương trình tự lo |
| Thứ tự | Xếp lại đúng thứ tự | Không đảm bảo |
| Header | Tối thiểu 20 byte | 8 byte |
| Độ trễ khi bắt đầu | Thêm một lượt đi-về để bắt tay | Không |
| Trong `ss` | `LISTEN`, `ESTAB`... | `UNCONN` |
| Dùng cho | Web (HTTP/1.1, HTTP/2), SSH, tải file, email, cơ sở dữ liệu | DNS, DHCP, gọi điện, video trực tiếp, game |

Chọn **TCP** khi thiếu một byte là hỏng: trang web, file tải về, lệnh SSH. Chọn **UDP** khi cần nhanh và mất một ít không sao, hoặc chương trình tự lo được. **HTTP/3** chạy trên QUIC, mà QUIC chạy trên UDP: QUIC tự làm phần không mất, đúng thứ tự ở bên trong.

### 7.6. Cổng: chương trình nào đang nghe

IP đưa gói tới đúng **máy**, **cổng** (port, số 0–65535) đưa gói tới đúng **chương trình** trên máy đó. SSH nghe cổng **22**, HTTP 80, HTTPS 443, DNS 53 ([NW10](/bai/port-tcp-udp)).

```bash
sudo ss -tulnp
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Quyền root, để `-p` thấy chương trình của mọi user | [Bài 8](/bai/sudo-va-root) |
| `ss` | Xem các socket | [MR24](/bai/kiem-tra-mang) |
| `-t` / `-u` | TCP / UDP | [MR24](/bai/kiem-tra-mang) |
| `-l` | Chỉ socket đang nghe | [MR24](/bai/kiem-tra-mang) |
| `-n` | In số cổng, không đổi ra tên | [MR24](/bai/kiem-tra-mang) |
| `-p` | Kèm chương trình giữ socket | [MR24](/bai/kiem-tra-mang) |

Dòng trong ghi chú `tcp LISTEN 0 511 [::]:80 [::]:* users:(("nginx",...))` đọc thế này ([NW10](/bai/port-tcp-udp)):

| Phần | Nghĩa |
|---|---|
| `LISTEN` | Đang chờ kết nối |
| `0` (Recv-Q) | Số kết nối đã bắt tay xong đang xếp hàng chờ nginx nhận |
| `511` (Send-Q) | Hàng chờ tối đa (backlog); 511 là mặc định của nginx trên Linux |
| `[::]:80` | Mọi địa chỉ **IPv6**, cổng 80. Với nginx, socket `[::]` mặc định **chỉ** nhận IPv6, nên còn có dòng `0.0.0.0:80` riêng cho IPv4 |
| `users:(("nginx",pid=…,fd=…))` | Chương trình, mã tiến trình, số hiệu file của socket |

Mở cổng SSH trên tường lửa: `sudo ufw allow 22/tcp` (`/tcp` vì SSH chỉ dùng TCP, [NW10](/bai/port-tcp-udp), [MR27](/bai/bao-mat-may-chu)).

```nho
TCP, UDP → tầng 4, chở dữ liệu; HTTP, HTTPS, SSH → tầng 7, chạy trên TCP
TCP → có kết nối, đủ, đúng thứ tự; UDP → gửi luôn, không bảo đảm
HTTP → hỏi đáp bằng chữ, cổng 80, ai ở giữa cũng đọc được
HTTPS → HTTP trong TLS, cổng 443; SSH → điều khiển máy từ xa, cổng 22
ss -tulnp → cổng nào đang mở, chương trình nào nghe
```

## 8. Bắt tay ba bước: SYN, SYN-ACK, ACK (note)

### 8.1. Là gì

**Bắt tay ba bước** (three-way handshake) là ba gói TCP hai bên gửi cho nhau **trước khi** gửi dữ liệu, để mở một kết nối. RFC 9293 (chuẩn TCP) giải thích: mỗi bên phải gửi **số thứ tự bắt đầu** của mình và nhận lời xác nhận của bên kia, nên cần bốn bước; bước 2 và 3 gộp được thành một gói:

```minhhoa
  1) A ──► B   SYN: số thứ tự đầu của tôi là X
  2) A ◄── B   ACK: đã nhận X              ┐ gộp thành một gói:
  3) A ◄── B   SYN: số thứ tự đầu là Y     ┘ SYN-ACK
  4) A ──► B   ACK: đã nhận Y
```

| Gói | Ai gửi | Nghĩa |
|---|---|---|
| SYN | Máy khách | "Tôi muốn mở kết nối, số thứ tự đầu của tôi là X" (SYN: **syn**chronize, đồng bộ số) |
| SYN-ACK | Máy chủ | "Đồng ý, đã nhận X (báo lại X + 1), số đầu của tôi là Y" |
| ACK | Máy khách | "Đã nhận Y (báo lại Y + 1)". Từ đây gửi dữ liệu được |

### 8.2. Xem tận mắt

Máy A gọi web, bắt các gói TCP cổng 80 (trích [NW10](/bai/port-tcp-udp)):

```bash
sudo tcpdump -i eth0 -n -c 10 "tcp port 80"
curl -s http://203.0.113.80/
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `-c 10` | Bắt đủ 10 gói rồi dừng | [NW2](/bai/goi-tin) |
| `"tcp port 80"` | Chỉ gói TCP có cổng nguồn hoặc cổng đích là 80 | [NW10](/bai/port-tcp-udp) |
| `curl -s http://203.0.113.80/` | Gọi trang web ở terminal khác, không in thanh tiến trình | [MR24](/bai/kiem-tra-mang) |

Ba gói đầu (đánh số ở đầu cho dễ nói, tcpdump không in số này):

```text
1 15:36:28.166902 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [S], seq 683445783, win 64240, options [mss 1460,sackOK,TS val 4129125247 ecr 0,nop,wscale 10], length 0
2 15:36:28.167142 IP 203.0.113.80.80 > 192.168.1.10.59028: Flags [S.], seq 331086486, ack 683445784, win 65160, options [mss 1460,sackOK,TS val 3758884751 ecr 4129125247,nop,wscale 10], length 0
3 15:36:28.167193 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [.], ack 1, win 63, options [nop,nop,TS val 4129125247 ecr 3758884751], length 0
```

| Gói | Cờ | Đọc |
|---|---|---|
| 1 | `[S]` = SYN | A báo số đầu `683445783`. `length 0`: chưa có dữ liệu |
| 2 | `[S.]` = SYN + ACK | Máy chủ báo `ack 683445784` = số của A **cộng 1** ("đã nhận lời chào"), kèm số đầu của nó `331086486` |
| 3 | `[.]` = ACK | A xác nhận. Từ gói này tcpdump in số **tương đối** (đếm từ 0) nên thấy `ack 1` |

Gói 4 mới là dữ liệu: 75 byte `GET / HTTP/1.1`. Bảy gói còn lại (dữ liệu, xác nhận, đóng kết nối bằng FIN) xem ở [NW10](/bai/port-tcp-udp).

### 8.3. Vì sao phải bắt tay

| Lý do | Giải thích |
|---|---|
| Hai bên phải biết số thứ tự đầu của nhau | Từ số đầu đó, mọi byte được đánh số để xác nhận, xếp lại, gửi lại phần mất (câu 7.5). RFC 9293: "the two TCP peers must synchronize on each other's initial sequence numbers" |
| Phân biệt SYN cũ với SYN mới | RFC 9293: số thứ tự "not tied to a global clock" (không theo một đồng hồ chung), bên nhận SYN đầu tiên "has no way of knowing whether the segment was an old one or not", nên phải hỏi lại bên gửi. Một gói SYN cũ đi lạc trên mạng tới muộn sẽ không mở nhầm kết nối |
| Thử cả hai chiều | Xong bắt tay, A biết máy chủ nghe và trả lời được; máy chủ biết A nhận được |

### 8.4. Quan trọng khi dùng thật

Bắt tay là **bước đầu tiên** của mọi kết nối TCP: web, SSH, cơ sở dữ liệu. Nhìn nó hỏng ở đâu là đoán được lỗi ở đâu.

**SYN được trả lời bằng RST: lỗi ngay.** Gọi cổng 81, nơi không ai nghe (trích [NW10](/bai/port-tcp-udp)):

```text
15:36:37.236198 IP 192.168.1.10.44610 > 203.0.113.80.81: Flags [S], seq 3369601273, win 64240, options [mss 1460,sackOK,TS val 3104001032 ecr 0,nop,wscale 10], length 0
15:36:37.236389 IP 203.0.113.80.81 > 192.168.1.10.44610: Flags [R.], seq 0, ack 3369601274, win 0, length 0
curl: (7) Failed to connect to 203.0.113.80 port 81 after 0 ms: Couldn't connect to server
```

Máy chủ trả ngay `[R.]` (RST: "không có ai ở cổng này"), `curl` báo lỗi sau 0 ms, mã 7.

**SYN không ai trả lời: treo tới hết giờ.** Trên máy ảo, gọi một địa chỉ không có máy nào trả lời, trong lúc đó xem kết nối:

```bash
(curl -s -m 5 http://203.0.113.1/; echo "curl exit=$?") &
sleep 1
ss -tn state syn-sent
wait
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `( … ) &` | Chạy nhóm lệnh trong ngoặc ở nền, để làm việc khác trong lúc chờ | [MR15](/bai/tien-trinh) |
| `curl -s -m 5` | Gọi trang, chờ tối đa 5 giây | [MR24](/bai/kiem-tra-mang) |
| `echo "curl exit=$?"` | In mã thoát của `curl` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `sleep 1` | Đợi 1 giây cho `curl` kịp gửi SYN | |
| `ss -tn state syn-sent` | Chỉ các kết nối TCP đang ở trạng thái **đã gửi SYN, chưa có trả lời** | [MR24](/bai/kiem-tra-mang) |
| `wait` | Chờ việc chạy nền xong | [MR15](/bai/tien-trinh) |

```text
Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
0      1          10.0.2.15:58152  203.0.113.1:80         
curl exit=28
```

Kết nối kẹt ở `SYN-SENT`: SYN đã gửi, không có SYN-ACK nào về. Hết 5 giây `curl` bỏ cuộc, mã 28 (hết giờ).

| Thấy gì | Bắt tay dừng ở đâu | Thường do |
|---|---|---|
| Lỗi ngay, `Couldn't connect` hoặc `Connection refused` (curl mã 7) | SYN → RST | Máy chủ sống nhưng **không có chương trình nghe** cổng đó: dịch vụ chưa chạy, sai cổng |
| Treo tới hết giờ (curl mã 28), `ss` thấy `SYN-SENT` | SYN → không có gì | **Tường lửa vứt gói**, sai địa chỉ, hoặc máy đích không tới được |
| Bắt tay xong nhưng trang lỗi | Xong cả ba bước | Lỗi ở tầng trên: TLS, HTTP (câu 4.5, tầng 7) |

Cái giá của bắt tay: mỗi kết nối mới tốn thêm **một lượt đi-về** trước khi gửi được byte dữ liệu đầu tiên, HTTPS còn thêm bắt tay TLS (câu 9.3). Vì vậy HTTP/1.1 mặc định **giữ kết nối** để dùng lại cho nhiều yêu cầu, RFC 9112 viết: "HTTP/1.1 defaults to the use of "persistent connections"".

```nho
SYN → xin mở kết nối, kèm số thứ tự đầu
SYN-ACK → đồng ý, xác nhận số của bên kia (+1), kèm số của mình
ACK → xác nhận lại; xong bắt tay mới gửi dữ liệu
vì sao → hai bên đồng bộ số thứ tự; chặn SYN cũ đi lạc; thử cả hai chiều
SYN → RST → lỗi ngay: không ai nghe cổng
SYN → im lặng → treo, SYN-SENT: tường lửa vứt gói hoặc không tới được
```

## 9. DHCP, ARP, TLS, NAT, CERT là gì (note)

### 9.1. DHCP: cấp địa chỉ tự động

**DHCP** (Dynamic Host Configuration Protocol) cấp tự động cho máy mới vào mạng những thứ nó cần để dùng mạng. RFC 2131: DHCP "provides a framework for passing configuration information to hosts on a TCPIP network" (chuyển thông tin cấu hình cho các máy trong mạng TCP/IP) ([NW11](/bai/arp-dhcp)).

| DHCP cấp | Ví dụ |
|---|---|
| Địa chỉ IP | `192.168.1.124` |
| Subnet mask | `255.255.255.0` (`/24`) |
| Default gateway | `192.168.1.1` (câu 1.1) |
| Máy chủ DNS | `192.168.1.1` |
| Thời hạn thuê (lease) | Hết hạn mà không gia hạn thì phải trả, địa chỉ cấp cho máy khác |

Xin địa chỉ qua bốn bước, gọi tắt **DORA**: **D**iscover (có máy chủ DHCP nào không?), **O**ffer (mời dùng địa chỉ này), **R**equest (tôi xin địa chỉ đó), **A**ck (đồng ý). DHCP chạy trên **UDP**: máy chủ cổng 67, máy khách cổng 68. Trên mạng thử, máy C xin lại địa chỉ (trích [NW11](/bai/arp-dhcp)):

```bash
sudo dhclient -v eth0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `dhclient` | Chương trình xin địa chỉ qua DHCP. Ubuntu, Linux Mint bản desktop dùng NetworkManager làm việc này, cách xin y như vậy | [NW11](/bai/arp-dhcp) |
| `-v` | In chi tiết từng bước | [NW11](/bai/arp-dhcp) |
| `eth0` | Xin cho card `eth0` | [NW11](/bai/arp-dhcp) |

```text
DHCPDISCOVER on eth0 to 255.255.255.255 port 67 interval 3 (xid=0xb24b4a3c)
DHCPOFFER of 192.168.1.124 from 192.168.1.1
DHCPREQUEST for 192.168.1.124 on eth0 to 255.255.255.255 port 67 (xid=0x3c4a4bb2)
DHCPACK of 192.168.1.124 from 192.168.1.1 (xid=0xb24b4a3c)
bound to 192.168.1.124 -- renewal in 16928 seconds.
```

Đủ bốn bước D, O, R, A. Discover và Request gửi tới `255.255.255.255` (broadcast), vì máy chưa có IP và chưa biết máy chủ DHCP ở đâu. Dòng cuối: đã nhận địa chỉ, khoảng 16928 giây nữa (gần 4 giờ 42 phút) xin gia hạn. Trên laptop, dòng `default via 192.168.0.1 … proto dhcp` ở câu 1.1 chính là gateway do DHCP cấp.

### 9.2. ARP: hỏi MAC từ IP

Muốn gửi khung trong LAN, card phải biết **MAC đích** (câu 3.2), mà chương trình như `ping`, `curl` chỉ biết **IP**. **ARP** (Address Resolution Protocol) đổi IP ra MAC: hỏi cả LAN "ai có IP này, cho tôi MAC". Tên đầy đủ của RFC 826 nói đúng việc đó: "Converting Network Protocol Addresses to 48.bit Ethernet Address". ARP chỉ dùng cho IPv4; IPv6 dùng Neighbor Discovery (câu 5.5).

Máy A xoá bảng hàng xóm, rồi ping máy B, bắt gói ARP (trích [NW11](/bai/arp-dhcp)):

```bash
sudo ip neigh flush all
sudo tcpdump -i eth0 -n -e arp
ping -c 1 192.168.1.20
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip neigh flush all` | Xoá hết bảng hàng xóm (IP ↔ MAC), để A phải hỏi lại | [NW11](/bai/arp-dhcp) |
| `-e` | In cả địa chỉ MAC | [NW5](/bai/mo-hinh-osi-tcp-ip) |
| `arp` | Bộ lọc: chỉ gói ARP | [NW11](/bai/arp-dhcp) |
| `ping -c 1 192.168.1.20` | Gửi một gói ping tới máy B | [MR24](/bai/kiem-tra-mang) |

```text
15:48:12.266241 52:50:65:7f:5f:cc > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 192.168.1.20 tell 192.168.1.10, length 28
15:48:12.266294 82:53:13:39:ff:14 > 52:50:65:7f:5f:cc, ethertype ARP (0x0806), length 42: Reply 192.168.1.20 is-at 82:53:13:39:ff:14, length 28
```

| Gói | Gửi tới | Nội dung |
|---|---|---|
| Hỏi | `ff:ff:ff:ff:ff:ff`: **mọi máy** trong LAN | `who-has 192.168.1.20 tell 192.168.1.10`: "Ai có IP .20? Báo cho .10" |
| Trả lời | Chỉ máy A | `192.168.1.20 is-at 82:53:13:39:ff:14`: ".20 ở MAC này" |

Kết quả được nhớ trong bảng hàng xóm, xem bằng `ip neigh`. Gửi ra mạng khác thì máy hỏi MAC của **router**, không hỏi MAC của máy đích ([NW9](/bai/default-gateway)):

```bash
ip neigh
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip neigh` | Xem bảng hàng xóm (**neigh**bour): IP nào trong LAN ứng với MAC nào | [NW11](/bai/arp-dhcp) |

```text
192.168.1.1 dev eth0 lladdr fa:96:2a:6d:1b:ec REACHABLE
```

### 9.3. TLS: kênh mã hoá

**TLS** (Transport Layer Security) tạo một kênh **mã hoá** giữa hai chương trình, chạy trên TCP. HTTPS là HTTP đi trong kênh này (câu 7.3). RFC 8446 (TLS 1.3, năm 2018) viết TLS được làm "to prevent eavesdropping, tampering, and message forgery" (chống nghe lén, chống sửa, chống giả mạo), và liệt kê ba điều:

| Điều (RFC 8446) | Nguyên văn | Nghĩa |
|---|---|---|
| Authentication (xác thực) | "The server side of the channel is always authenticated" | Chắc chắn đang nói chuyện với đúng máy chủ, nhờ chứng chỉ (câu 9.5) |
| Confidentiality (bí mật) | "only visible to the endpoints" | Chỉ hai đầu đọc được dữ liệu |
| Integrity (toàn vẹn) | "cannot be modified by attackers without detection" | Bị sửa giữa đường là phát hiện ra |

Tên cũ của TLS là SSL, nên nhiều chỗ vẫn ghi "SSL". `curl -v` in từng bước bắt tay TLS (trích [NW13](/bai/http-https-ssh), bỏ mấy dòng tra tên ở đầu và phần HTTP ở cuối):

```bash
curl -sv --cacert /tmp/labca.crt https://web.lab/ -o /dev/null
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `-v` | In chi tiết từng bước, kể cả TLS | [MR24](/bai/kiem-tra-mang) |
| `--cacert /tmp/labca.crt` | Tin thêm CA của mạng thử (CA tự làm, không có sẵn trong máy) | [NW13](/bai/http-https-ssh) |
| `https://web.lab/` | Trang HTTPS của mạng thử | [NW13](/bai/http-https-ssh) |
| `-o /dev/null` | Bỏ nội dung trang | [MR24](/bai/kiem-tra-mang) |

```text
* Connected to web.lab (203.0.113.80) port 443
* ALPN: curl offers h2,http/1.1
* TLSv1.3 (OUT), TLS handshake, Client hello (1):
*  CAfile: /tmp/labca.crt
*  CApath: /etc/ssl/certs
* TLSv1.3 (IN), TLS handshake, Server hello (2):
* TLSv1.3 (IN), TLS handshake, Encrypted Extensions (8):
* TLSv1.3 (IN), TLS handshake, Certificate (11):
* TLSv1.3 (IN), TLS handshake, CERT verify (15):
* TLSv1.3 (IN), TLS handshake, Finished (20):
* TLSv1.3 (OUT), TLS change cipher, Change cipher spec (1):
* TLSv1.3 (OUT), TLS handshake, Finished (20):
* SSL connection using TLSv1.3 / TLS_AES_256_GCM_SHA384 / X25519 / id-ecPublicKey
* ALPN: server accepted http/1.1
* Server certificate:
*  subject: CN=web.lab
*  start date: Dec  6 08:58:40 2026 GMT
*  expire date: Mar  6 08:58:40 2027 GMT
*  subjectAltName: host "web.lab" matched cert's "web.lab"
*  issuer: CN=Lab CA
*  SSL certificate verify ok.
```

| Bước | Dòng | Chuyện gì xảy ra |
|---|---|---|
| 1 | `Connected ... port 443` | Bắt tay TCP ba bước xong (câu 8) |
| 2 | `Client hello` | Máy khách chào: tôi biết các cách mã hoá này, tôi muốn vào `web.lab` |
| 3 | `Server hello` | Máy chủ chọn cách mã hoá. Hai bên trao đổi số theo thuật toán X25519 và tự tính ra **cùng một khoá bí mật**, khoá đó không hề gửi qua mạng |
| 4 | `Certificate`, `CERT verify` | Máy chủ gửi chứng chỉ, rồi ký bằng khoá riêng để chứng minh nó đúng là chủ chứng chỉ |
| 5 | `Finished` (hai chiều) | Hai bên xác nhận không ai sửa gì trong lúc chào hỏi |
| 6 | `TLS_AES_256_GCM_SHA384` | Từ đây dữ liệu HTTP được mã hoá bằng AES-256 |
| 7 | `SSL certificate verify ok` | `curl` đã kiểm tra chứng chỉ: đúng tên, còn hạn, do CA đáng tin ký |

### 9.4. NAT: nhiều máy dùng chung một IP

**NAT** (Network Address Translation) là việc router **đổi địa chỉ IP** trong gói tin khi gói đi qua nó. Ở nhà, NAT cho cả nhà dùng chung một IP phía nhà mạng ([NW12](/bai/dns-nat)). Vì sao cần:

| Bước suy luận | Giải thích |
|---|---|
| IPv4 có hạn | 32 bit = 4.294.967.296 địa chỉ, ít hơn số dân thế giới, chưa kể mỗi người nhiều thiết bị |
| Đã hết | Ngày 3/2/2011, IANA phát nốt những khối `/8` cuối cùng; kho IPv4 chưa cấp cạn từ đó |
| Nên trong nhà dùng IP private | `192.168.x.x`... nhà nào cũng dùng lại được, không tốn địa chỉ public |
| Nhưng IP private không đi được trên Internet | Router trên Internet không chuyển gói mang địa chỉ private (RFC 1918) |
| Nên cần NAT | Router nhà thay IP nguồn private bằng IP của mình khi gói đi ra, ghi nhớ để đổi ngược gói trả về |
| Nhiều máy dùng chung một IP | Router phân biệt các kết nối bằng **cổng**, đổi cổng nếu trùng |

Trên mạng thử ([NW12](/bai/dns-nat)): A và B cùng dùng cổng nguồn 40000 tới cùng máy chủ; ra ngoài cả hai đều mang IP `203.0.113.2` của router, router giữ cổng 40000 cho A và đổi cổng của B thành `11422`. Cách giải quyết tận gốc chuyện thiếu địa chỉ là IPv6 (câu 5.5).

### 9.5. CERT: chứng chỉ số

**Chứng chỉ số** (certificate) là "thẻ căn cước" của một máy chủ HTTPS ([NW13](/bai/http-https-ssh)): ghi **tên miền**, **khoá công khai** của máy chủ, **ai cấp** (CA, Certificate Authority), **hạn dùng**, và **chữ ký số** của CA. Trình duyệt chỉ tin khi: đúng tên miền, còn hạn, và chữ ký lần được về một CA gốc có sẵn trong máy (`/etc/ssl/certs`). Xem chứng chỉ của một trang:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `openssl s_client` | Kết nối TLS như một máy khách | [NW13](/bai/http-https-ssh) |
| `-connect example.com:443` | Máy và cổng cần kết nối | [NW13](/bai/http-https-ssh) |
| `-servername example.com` | Báo tên trang muốn vào (SNI) | [NW13](/bai/http-https-ssh) |
| `</dev/null` | Không gửi gì thêm để lệnh tự thoát | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `2>/dev/null` | Vứt thông báo phụ | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `\|` | Đưa kết quả sang lệnh sau | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `openssl x509 -noout` | Đọc chứng chỉ, không in khối mã hoá | [NW13](/bai/http-https-ssh) |
| `-subject -issuer -dates` | In chủ, nơi cấp, ngày hiệu lực | [NW13](/bai/http-https-ssh) |

```text
subject=CN = example.com
issuer=C = US, O = SSL Corporation, CN = Cloudflare TLS Issuing ECC CA 3
notBefore=Nov 24 23:48:34 2026 GMT
notAfter=Feb 22 23:53:08 2027 GMT
```

Chứng chỉ của `example.com`, do một CA trung gian ký, hiệu lực 90 ngày. Sai tên, hết hạn hay CA lạ thì `curl` báo lỗi mã 60, trình duyệt hiện trang cảnh báo.

### 9.6. Một dòng cho mỗi cái

| Tên | Một câu | Tầng | Học ở |
|---|---|---|---|
| DHCP | Cấp tự động IP, mask, gateway, DNS qua 4 bước DORA, UDP 67/68 | 7 | [NW11](/bai/arp-dhcp) |
| ARP | Hỏi cả LAN "IP này là MAC nào" bằng broadcast; xem kết quả bằng `ip neigh` | Giữa 2 và 3 | [NW11](/bai/arp-dhcp) |
| TLS | Kênh mã hoá trên TCP: xác thực máy chủ, bí mật, toàn vẹn; HTTPS = HTTP + TLS | Trên 4, dưới 7 | [NW13](/bai/http-https-ssh) |
| NAT | Router đổi IP private ra IP của mình khi gói đi ra, đổi ngược khi gói về | 3 (và cổng ở 4) | [NW12](/bai/dns-nat) |
| CERT | Thẻ căn cước của máy chủ: tên miền, khoá công khai, hạn, chữ ký CA | Dùng trong TLS | [NW13](/bai/http-https-ssh) |

```nho
DHCP → máy mới vào mạng xin IP, gateway, DNS: Discover, Offer, Request, Ack
ARP → hỏi MAC từ IP trong một LAN; ra mạng khác thì hỏi MAC của router
TLS → mã hoá + xác thực máy chủ + chống sửa; chạy trên TCP
NAT → nhiều máy private dùng chung một IP public, phân biệt bằng cổng
CERT → chứng chỉ: tên miền, khoá công khai, hạn, chữ ký CA
```

## Học kỹ hay biết qua

| Học kỹ: gặp hằng ngày | Biết qua: đủ để hiểu khi gặp |
|---|---|
| Router là gì, vì sao gói ra ngoài phải qua router, `ip route`, `default via` (câu 1.1) | Các phần bên trong router Wi-Fi, vai trò ISP (câu 1.2, 1.3) |
| Switch theo MAC, router theo IP; đọc `ip a`, MAC, card thật và ảo (câu 3) | Cách switch học MAC, OUI, `/sys/class/net` (câu 3) |
| Bảng 7 tầng OSI ↔ 4 tầng TCP/IP, mỗi tầng làm gì (câu 4.2, 4.5) | Lịch sử ARPANET, ISO 7498, mô hình 5 tầng (câu 4.3, 4.4) |
| IP là gì, IP gắn với card, private và public (câu 5) | Cách IPv6 làm địa chỉ từ MAC, `fec0::`, ND (câu 5.5) |
| IPv4 và IPv6 khác nhau thế nào (câu 5.5) | Các dải đặc biệt 169.254, 100.64 (câu 5.4) |
| Mask, CIDR, địa chỉ mạng, broadcast, số máy, AND, bước nhảy, chia subnet (câu 6) | Lịch sử lớp A/B/C, VLSM, `/31`, `/32` (câu 6.4, 6.10) |
| TCP và UDP khác nhau, HTTP/HTTPS/SSH và cổng 22/53/80/443, `ss -tulnp` (câu 7) | HTTP/3 chạy trên QUIC, UDP (câu 7.5) |
| Bắt tay ba bước; RST là lỗi ngay, im lặng là treo (câu 8) | Lý do bắt tay trong RFC 9293: SYN cũ, số thứ tự đầu (câu 8.3) |
| DHCP, ARP, TLS, NAT, CERT làm gì (câu 9) | Từng bước bắt tay TLS, chuỗi CA (câu 9.3, 9.5) |

## Nguồn chính thức

Các câu trả lời trên đối chiếu với tài liệu gốc sau (tiếng Anh); mỗi bài Networking có danh sách nguồn chi tiết ở cuối bài:

- [ITU-T X.200 (1994)](https://www.itu.int/rec/T-REC-X.200-199407-I/en): mô hình tham chiếu OSI 7 tầng; mục 7.1 tới 7.7 ghi việc ("Purpose") của từng tầng.
- [RFC 1085, mục tham khảo](https://www.rfc-editor.org/rfc/rfc1085.html): ISO 7498 (mô hình OSI) ban hành tháng 10/1984.
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): 4 tầng TCP/IP; tên dữ liệu ở từng tầng (segment, datagram, packet, frame, mục 1.3.3); máy gửi thẳng trong mạng mình, gửi qua gateway khi đích ở mạng khác (mục 3.3.1).
- [RFC 1812](https://www.rfc-editor.org/rfc/rfc1812.html): yêu cầu với router IPv4; router còn được gọi là gateway.
- [RFC 801](https://www.rfc-editor.org/rfc/rfc801.html): ARPANET chuyển sang TCP/IP, mốc 1/1/1983.
- [Internet Society: A Brief History of the Internet](https://www.internetsociety.org/internet/history-internet/brief-history-internet/): lịch sử TCP/IP.
- [RFC 791](https://www.rfc-editor.org/rfc/rfc791.html): IPv4 32 bit, các lớp A, B, C.
- [RFC 8200](https://www.rfc-editor.org/rfc/rfc8200.html): IPv6, địa chỉ 128 bit.
- [RFC 4291](https://www.rfc-editor.org/rfc/rfc4291.html): địa chỉ IPv6: `::1`, link-local bắt buộc, không có broadcast, interface ID 64 bit làm từ MAC (Appendix A).
- [RFC 5952](https://www.rfc-editor.org/rfc/rfc5952.html): cách viết địa chỉ IPv6.
- [RFC 4861](https://www.rfc-editor.org/rfc/rfc4861.html): Neighbor Discovery, thay cho ARP trong IPv6 (mục 3.1).
- [RFC 4862](https://www.rfc-editor.org/rfc/rfc4862.html): IPv6 tự tạo địa chỉ (SLAAC).
- [RFC 4864](https://www.rfc-editor.org/rfc/rfc4864.html): IPv6 làm ra để không cần NAT.
- [RFC 3879](https://www.rfc-editor.org/rfc/rfc3879.html): bỏ địa chỉ site-local `fec0::`.
- [QEMU: tuỳ chọn mạng user](https://www.qemu.org/docs/master/system/invocation.html): `ipv6-net`, mặc định `fec0::/64`.
- [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.html): địa chỉ private; ba dải ứng với 1 lớp A, 16 lớp B, 256 lớp C.
- [IANA: IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry/): các dải đặc biệt.
- [RFC 950](https://www.rfc-editor.org/rfc/rfc950.html): subnet và subnet mask.
- [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632.html): CIDR; ba vấn đề của cách chia theo lớp (mục 2), bảng cỡ `/32` tới `/0` (mục 3.1).
- [RFC 3021](https://www.rfc-editor.org/rfc/rfc3021.html): subnet /31.
- [RFC 7042, mục 2.1](https://www.rfc-editor.org/rfc/rfc7042.html): MAC, OUI, bit Local.
- [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html): TCP; vì sao cần bắt tay ba bước (mục 3.4).
- [RFC 768](https://www.rfc-editor.org/rfc/rfc768.html): UDP.
- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html): HTTP, cổng 443 cho HTTPS (mục 4.2.2).
- [RFC 9112](https://www.rfc-editor.org/rfc/rfc9112.html): HTTP/1.1 mặc định giữ kết nối (mục 9.3).
- [RFC 4251](https://www.rfc-editor.org/rfc/rfc4251.html): kiến trúc SSH.
- [RFC 6335](https://www.rfc-editor.org/rfc/rfc6335.html): các dải cổng.
- [nginx: listen](https://nginx.org/en/docs/http/ngx_http_core_module.html#listen): backlog 511, ipv6only.
- [RFC 2131](https://www.rfc-editor.org/rfc/rfc2131.html): DHCP.
- [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html): ARP.
- [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html): TLS 1.3; ba điều TLS bảo đảm (mục 1).
- [NRO: Free Pool of IPv4 Address Space Depleted](https://www.nro.net/ipv4-free-pool-depleted/): kho IPv4 cạn ngày 3/2/2011.
- [RFC 3022](https://www.rfc-editor.org/rfc/rfc3022.html): NAT và NAPT.
- [RFC 6598](https://www.rfc-editor.org/rfc/rfc6598.html): dải CGNAT 100.64.0.0/10.
- [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280.html): chứng chỉ X.509.
