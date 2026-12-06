---
summary: Hai giao thức chạy ngầm mỗi khi máy vào mạng. ARP hỏi "IP này là MAC nào" bằng gói broadcast, kết quả lưu ở bảng hàng xóm xem bằng ip neigh. DHCP cấp tự động IP, subnet mask, gateway, DNS qua bốn bước Discover, Offer, Request, Ack trên cổng UDP 67/68. Xem tận mắt bằng tcpdump, đọc thời hạn thuê địa chỉ (lease) trên mạng thử và trên laptop thật.
minutes: 45
commands: [ip neigh, tcpdump -e arp, dhclient -v, nmcli -f DHCP4 device show]
quiz:
  - q: "Máy A biết IP của máy B (cùng LAN) nhưng chưa biết MAC. A gửi gói ARP hỏi tới MAC đích nào?"
    options: ["MAC của router", "ff:ff:ff:ff:ff:ff, tức gửi cho mọi máy trong LAN", "00:00:00:00:00:00", "MAC của máy chủ DNS"]
    answer: 1
    explain: "Chưa biết MAC của B nên A hỏi cả LAN bằng địa chỉ broadcast. Chỉ máy nào có IP được hỏi mới trả lời."
  - q: "Trong `ip neigh`, dòng `192.168.1.99 dev eth0 FAILED` nghĩa là gì?"
    options: ["Máy .99 từ chối kết nối", "Đã hỏi ARP mấy lần mà không ai trả lời: không có máy nào dùng IP này trong LAN", "Cáp mạng hỏng", "Máy .99 là router"]
    answer: 1
    explain: "FAILED là hỏi hết số lần cho phép mà không có trả lời ARP. Thường là máy đó tắt hoặc IP không tồn tại."
  - q: "Thứ tự bốn bước DHCP là gì?"
    options: ["Request, Offer, Discover, Ack", "Discover, Offer, Request, Ack", "Offer, Discover, Ack, Request", "Discover, Request, Offer, Ack"]
    answer: 1
    explain: "Máy khách tìm (Discover), máy chủ mời (Offer), máy khách xin đúng địa chỉ được mời (Request), máy chủ xác nhận (Ack). Viết tắt là DORA."
  - q: "Gói DHCP Discover đầu tiên có IP nguồn là gì?"
    options: ["192.168.1.1", "0.0.0.0, vì máy chưa có địa chỉ", "127.0.0.1", "255.255.255.255"]
    answer: 1
    explain: "Máy đang xin IP nên chưa có IP nào: nguồn là 0.0.0.0 cổng 68, đích là 255.255.255.255 cổng 67."
  - q: "DHCP cấp địa chỉ thời hạn 12 giờ. Khoảng bao lâu sau máy khách bắt đầu xin gia hạn?"
    options: ["Ngay lập tức", "Khoảng một nửa thời hạn (T1, mặc định 6 giờ)", "Đúng 12 giờ", "Không bao giờ"]
    answer: 1
    explain: "Theo RFC 2131, T1 mặc định là 0,5 thời hạn: lúc đó máy khách hỏi lại đúng máy chủ đã cấp để gia hạn. T2 (0,875) là lúc hỏi bất kỳ máy chủ nào."
---

Hai câu hỏi còn bỏ ngỏ từ các bài trước:

1. Ở [NW9](/bai/default-gateway), máy A gửi gói tới **MAC** của router. Nhưng A chỉ được cho biết IP `192.168.1.1`. A lấy MAC ở đâu ra? Đáp án là **ARP**.
2. Máy C trong mạng thử có IP `192.168.1.124` mà không ai gõ tay. Ai cấp? Đáp án là **DHCP**.

Cả hai đều dùng **broadcast**, nên học khái niệm này trước.

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet): A `192.168.1.10` (MAC `52:50:65:7f:5f:cc`), B `192.168.1.20` (MAC `82:53:13:39:ff:14`), C xin IP tự động (MAC `8e:26:6c:76:dc:2b`), router `192.168.1.1` (MAC `fa:96:2a:6d:1b:ec`) chạy dịch vụ DHCP.

## Broadcast: gửi cho mọi máy trong LAN

**Broadcast** là gửi một gói cho **tất cả** các máy trong cùng LAN, giống thông báo qua loa phát thanh của khu phố. Dùng khi chưa biết phải gửi cho ai cụ thể.

| Tầng | Địa chỉ broadcast | Gặp ở |
|---|---|---|
| MAC (tầng 2) | `ff:ff:ff:ff:ff:ff` (48 bit toàn số 1) | Gói hỏi ARP, gói DHCP |
| IP (tầng 3) | `255.255.255.255`: mọi máy trong LAN đang đứng | Gói DHCP khi máy chưa có IP |
| IP của một subnet | Địa chỉ cuối subnet, ví dụ `192.168.1.255` | [NW7](/bai/subnet-mask-cidr) |

Switch nhận gói broadcast thì chuyển ra **mọi cổng** ([NW4](/bai/thiet-bi-mang)). Router thì **không** chuyển broadcast sang mạng khác. Vì vậy broadcast chỉ đi trong một LAN, và ARP lẫn DHCP (kiểu cơ bản) cũng chỉ chạy trong một LAN.

## ARP: hỏi MAC từ IP

### Vì sao cần ARP

Ở [NW5](/bai/mo-hinh-osi-tcp-ip), gói tin được bọc trong một khung Ethernet có **MAC đích**. Card mạng chỉ gửi được khung khi biết MAC đích. Nhưng chương trình như `ping`, `curl` chỉ biết **IP**. Cần một cách đổi IP ra MAC.

**ARP** (Address Resolution Protocol, giao thức phân giải địa chỉ) làm đúng việc đó: hỏi cả LAN "ai có IP này, cho tôi MAC". Nó chỉ dùng cho IPv4 trong cùng một LAN.

### Xem ARP tận mắt

Xoá bảng hàng xóm của A cho sạch, rồi bắt gói ARP trên cả A và C trong lúc A ping B:

```bash
sudo ip neigh flush all
sudo tcpdump -i eth0 -n -e arp
ping -c 1 192.168.1.20
```

| Phần | Ý nghĩa |
|---|---|
| `ip neigh flush all` | Xoá hết bảng hàng xóm (bảng IP ↔ MAC), để A phải hỏi lại từ đầu. Cần `sudo` |
| `tcpdump -i eth0 -n -e` | Bắt gói trên `eth0`, in số, in cả MAC ([NW2](/bai/goi-tin), [NW5](/bai/mo-hinh-osi-tcp-ip)) |
| `arp` | Bộ lọc: chỉ gói ARP |
| `ping -c 1 192.168.1.20` | Gửi một gói ping tới B ([MR24](/bai/kiem-tra-mang)) |

Trên máy **A**:

```text
15:48:12.266241 52:50:65:7f:5f:cc > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 192.168.1.20 tell 192.168.1.10, length 28
15:48:12.266294 82:53:13:39:ff:14 > 52:50:65:7f:5f:cc, ethertype ARP (0x0806), length 42: Reply 192.168.1.20 is-at 82:53:13:39:ff:14, length 28
```

| Phần | Gói 1 (hỏi) | Gói 2 (trả lời) |
|---|---|---|
| MAC nguồn > MAC đích | `52:50:…` (A) > `ff:ff:ff:ff:ff:ff` (**mọi máy**) | `82:53:…` (B) > `52:50:…` (**chỉ A**) |
| `ethertype ARP (0x0806)` | Khung này chở ARP chứ không chở IP | như trên |
| Nội dung | `Request who-has 192.168.1.20 tell 192.168.1.10`: "Ai có IP .20? Báo cho .10" | `Reply 192.168.1.20 is-at 82:53:13:39:ff:14`: ".20 ở MAC 82:53:…" |
| `length 42` / `length 28` | Cả khung 42 byte = 14 byte header Ethernet + 28 byte ARP | như trên |

Cùng lúc đó trên máy **C**:

```text
15:48:12.266266 52:50:65:7f:5f:cc > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 192.168.1.20 tell 192.168.1.10, length 28
```

C cũng nhận được gói **hỏi**, vì đó là broadcast. C thấy IP được hỏi không phải của mình nên im lặng. Gói **trả lời** gửi thẳng tới MAC của A nên switch không đưa sang C: C không thấy nó.

```minhhoa
  1. A hỏi, gửi broadcast tới mọi máy:
     A ──► "Ai có 192.168.1.20? Báo cho 192.168.1.10" ──► B và C

  2. C: IP được hỏi không phải của mình → im lặng

  3. B trả lời, chỉ gửi riêng A:
     B ──► "192.168.1.20 ở MAC 82:53:13:39:ff:14" ──► A
```

### Bảng hàng xóm: ip neigh

Hỏi xong, A ghi kết quả vào **bảng hàng xóm** (neighbour table, hay gọi là ARP cache) để lần sau khỏi hỏi lại. Xem bằng `ip neigh` (đã gặp ở [NW9](/bai/default-gateway)):

```bash
ip neigh
```

```text
192.168.1.20 dev eth0 lladdr 82:53:13:39:ff:14 REACHABLE 
```

| Phần | Nghĩa |
|---|---|
| `192.168.1.20` | IP hàng xóm |
| `dev eth0` | Tới được qua card `eth0` |
| `lladdr 82:53:13:39:ff:14` | MAC của nó (**l**ink-**l**ayer **addr**ess: địa chỉ tầng liên kết) |
| `REACHABLE` | Trạng thái: vừa được xác nhận là còn liên lạc được |

Máy B cũng ghi được MAC của A **ngay từ gói hỏi** (trong gói có IP và MAC của A), nên B trả lời ping mà không cần hỏi ngược lại. Xem `ip neigh` trên B vài giây sau:

```text
192.168.1.10 dev eth0 lladdr 52:50:65:7f:5f:cc REACHABLE 
```

Một dòng không được dùng tới sẽ chuyển sang `STALE` (cũ, lần tới dùng phải kiểm tra lại). Sau khoảng một phút không ping, trên A:

```text
192.168.1.20 dev eth0 lladdr 82:53:13:39:ff:14 STALE 
```

### Hỏi mà không ai trả lời

A ping một IP không có máy nào dùng, `192.168.1.99`:

```bash
ping -c 1 -W 3 192.168.1.99
```

`-W 3` là chờ trả lời tối đa 3 giây ([MR24](/bai/kiem-tra-mang)).

```text
PING 192.168.1.99 (192.168.1.99) 56(84) bytes of data.

--- 192.168.1.99 ping statistics ---
1 packets transmitted, 0 received, 100% packet loss, time 0ms
```

Bắt gói ARP lúc đó thấy A hỏi **3 lần**, cách nhau 1 giây, không ai đáp:

```text
15:41:57.739785 ARP, Request who-has 192.168.1.99 tell 192.168.1.10, length 28
15:41:58.778515 ARP, Request who-has 192.168.1.99 tell 192.168.1.10, length 28
15:41:59.802637 ARP, Request who-has 192.168.1.99 tell 192.168.1.10, length 28
```

Gói ping không hề được gửi đi, vì không biết MAC đích để gửi. Bảng hàng xóm:

```text
192.168.1.99 dev eth0 FAILED 
192.168.1.20 dev eth0 lladdr 82:53:13:39:ff:14 STALE
```

| Trạng thái | Nghĩa |
|---|---|
| `REACHABLE` | Vừa xác nhận liên lạc được |
| `STALE` | Có MAC nhưng đã lâu chưa xác nhận; lần dùng tới sẽ kiểm tra lại |
| `DELAY`, `PROBE` | Đang kiểm tra lại một dòng `STALE` |
| `INCOMPLETE` | Đã gửi gói hỏi, đang chờ trả lời |
| `FAILED` | Hỏi hết số lần mà không ai trả lời |
| `PERMANENT` | Dòng đặt tay, không bao giờ hết hạn |

### ARP chỉ hỏi trong LAN

Khi A gửi tới máy ở mạng khác, ví dụ `203.0.113.80`, A **không** hỏi MAC của `203.0.113.80` (nó ở mạng khác, broadcast không tới). A hỏi MAC của **gateway** `192.168.1.1` rồi gửi khung tới router, đúng như đã thấy bằng `tcpdump` ở [NW9](/bai/default-gateway).

Hai điều nên biết thêm:

- ARP **không kiểm tra** ai trả lời. Một máy xấu trong LAN có thể trả lời giả "tôi là `192.168.1.1`" để gói của người khác đi qua nó. Kiểu tấn công này gọi là **ARP spoofing**; đây là lý do Wi-Fi công cộng không đáng tin.
- **IPv6 không dùng ARP**. Nó có cơ chế riêng tên là Neighbor Discovery, nhưng vẫn hiện trong `ip neigh`.

```nho
ARP → hỏi cả LAN "IP này là MAC nào?", máy có IP đó trả lời
gói hỏi → MAC đích ff:ff:ff:ff:ff:ff (broadcast); gói trả lời → gửi riêng
ip neigh → bảng IP ↔ MAC đã hỏi được
FAILED → hỏi mãi không ai trả lời: máy tắt hoặc IP không tồn tại
khác mạng → hỏi MAC của gateway, không hỏi MAC của đích
```

## DHCP: tự động cấp IP

### Vì sao cần DHCP

Muốn dùng mạng, máy cần ít nhất bốn thứ:

| Cần | Ví dụ | Học ở |
|---|---|---|
| Địa chỉ IP | `192.168.1.124` | [NW6](/bai/dia-chi-ip) |
| Subnet mask | `255.255.255.0` (`/24`) | [NW7](/bai/subnet-mask-cidr) |
| Default gateway | `192.168.1.1` | [NW9](/bai/default-gateway) |
| Máy chủ DNS | `192.168.1.1` | [MR25](/bai/dns-phia-may-khach), [NW12](/bai/dns-nat) |

Mang laptop tới quán cà phê, bạn không gõ tay bốn thứ này. Router của quán cấp tự động bằng **DHCP** (Dynamic Host Configuration Protocol, giao thức cấu hình máy động).

Địa chỉ DHCP cấp là đi **thuê** chứ không phải cho hẳn: kèm một **thời hạn thuê** (lease). Hết hạn mà không gia hạn thì phải trả lại, địa chỉ đó cấp cho máy khác. Nhờ vậy quán có 50 địa chỉ vẫn phục vụ được hàng trăm khách ra vào trong ngày.

| Cách đặt IP | Ai làm | Dùng cho |
|---|---|---|
| Tự động (DHCP) | Máy chủ DHCP, thường là router | Laptop, điện thoại, máy khách |
| Tĩnh (static) | Bạn ghi vào cấu hình ([Bài 34](/bai/cau-hinh-dia-chi-ip)) | Máy chủ, router, máy in: cần địa chỉ cố định để người khác tìm |

### Bốn bước: DORA

Máy mới vào mạng chưa có IP và chưa biết máy chủ DHCP ở đâu. Vì thế nó phải **broadcast**.

```minhhoa
  Máy C (chưa có IP)                        Router (máy chủ DHCP)
       |                                          |
   1   |--- DISCOVER: có máy chủ DHCP nào không? ->|  broadcast
   2   |<-- OFFER: mời dùng 192.168.1.124 --------|
   3   |--- REQUEST: tôi xin 192.168.1.124 ------>|  broadcast
   4   |<-- ACK: đồng ý, thuê 12 giờ -------------|
       |                                          |
     C đặt IP 192.168.1.124/24, gateway, DNS
```

| Bước | Tên | Ai gửi | Nghĩa |
|---|---|---|---|
| 1 | **D**iscover | Máy khách, broadcast | "Có máy chủ DHCP nào không?" |
| 2 | **O**ffer | Máy chủ | "Mời dùng địa chỉ này, kèm mask, gateway, DNS, thời hạn" |
| 3 | **R**equest | Máy khách, broadcast | "Tôi nhận lời mời của máy chủ X, xin địa chỉ này" |
| 4 | **A**ck | Máy chủ | "Đồng ý. Địa chỉ là của bạn trong thời hạn thuê" |

Bước 3 vẫn broadcast vì trong mạng có thể có **nhiều** máy chủ DHCP cùng gửi lời mời. Broadcast để tất cả cùng biết máy khách chọn lời mời nào; máy chủ không được chọn thì giữ lại địa chỉ đã mời.

DHCP chạy trên **UDP**: máy chủ nghe cổng **67**, máy khách nghe cổng **68** ([NW10](/bai/port-tcp-udp)).

### Xem DORA tận mắt

Trên máy C: trả địa chỉ đang có, bật `tcpdump`, rồi xin lại bằng `dhclient`:

```bash
sudo dhclient -r eth0
sudo tcpdump -i eth0 -n -e "udp port 67 or udp port 68 or icmp"
sudo dhclient -v eth0
```

| Phần | Ý nghĩa |
|---|---|
| `dhclient` | Chương trình xin địa chỉ qua DHCP. Mạng thử dùng nó cho dễ thấy từng bước. Ubuntu, Linux Mint bản desktop dùng NetworkManager để làm việc này; cách xin vẫn y như vậy |
| `-r` | Trả lại (**r**elease) địa chỉ đang thuê |
| `-v` | In chi tiết từng bước (**v**erbose) |
| `eth0` | Xin cho card `eth0` |
| `"udp port 67 or udp port 68 or icmp"` | Bắt gói DHCP (cổng 67, 68) và gói ICMP (loại gói `ping` dùng) |

`dhclient -v` in ra (bỏ mấy dòng giới thiệu phiên bản):

```text
DHCPDISCOVER on eth0 to 255.255.255.255 port 67 interval 3 (xid=0xb24b4a3c)
DHCPOFFER of 192.168.1.124 from 192.168.1.1
DHCPREQUEST for 192.168.1.124 on eth0 to 255.255.255.255 port 67 (xid=0x3c4a4bb2)
DHCPACK of 192.168.1.124 from 192.168.1.1 (xid=0xb24b4a3c)
bound to 192.168.1.124 -- renewal in 16928 seconds.
```

Đủ bốn bước D, O, R, A. Dòng cuối: đã nhận địa chỉ (`bound`), khoảng 16928 giây nữa (gần 4 giờ 42 phút) sẽ xin gia hạn. `xid` là số hiệu của lượt trao đổi.

Cùng lúc, `tcpdump` trên C:

```text
15:43:06.627393 8e:26:6c:76:dc:2b > ff:ff:ff:ff:ff:ff, ethertype IPv4 (0x0800), length 342: 0.0.0.0.68 > 255.255.255.255.67: BOOTP/DHCP, Request from 8e:26:6c:76:dc:2b, length 300
15:43:06.627778 fa:96:2a:6d:1b:ec > 8e:26:6c:76:dc:2b, ethertype IPv4 (0x0800), length 62: 192.168.1.1 > 192.168.1.124: ICMP echo request, id 56747, seq 0, length 28
15:43:09.631628 fa:96:2a:6d:1b:ec > 8e:26:6c:76:dc:2b, ethertype IPv4 (0x0800), length 342: 192.168.1.1.67 > 192.168.1.124.68: BOOTP/DHCP, Reply, length 300
15:43:09.631927 8e:26:6c:76:dc:2b > ff:ff:ff:ff:ff:ff, ethertype IPv4 (0x0800), length 342: 0.0.0.0.68 > 255.255.255.255.67: BOOTP/DHCP, Request from 8e:26:6c:76:dc:2b, length 300
15:43:09.640313 fa:96:2a:6d:1b:ec > 8e:26:6c:76:dc:2b, ethertype IPv4 (0x0800), length 342: 192.168.1.1.67 > 192.168.1.124.68: BOOTP/DHCP, Reply, length 300
```

| Gói | Giờ | Là bước | Đọc |
|---|---|---|---|
| 1 | :06.627 | Discover | `0.0.0.0.68 > 255.255.255.255.67`: IP nguồn **0.0.0.0** vì C chưa có IP; đích là broadcast, cổng 67 của máy chủ. MAC đích `ff:ff:ff:ff:ff:ff` |
| 2 | :06.627 | (kiểm tra) | Router **ping** thử `192.168.1.124` trước khi mời, để chắc không máy nào đang dùng địa chỉ đó. Không ai trả lời trong khoảng 3 giây thì coi là còn trống |
| 3 | :09.631 | Offer | Router `192.168.1.1.67` gửi lời mời tới `192.168.1.124.68` |
| 4 | :09.631 | Request | C vẫn dùng `0.0.0.0` và broadcast: chưa được xác nhận thì chưa được dùng địa chỉ |
| 5 | :09.640 | Ack | Router xác nhận. Từ đây C mới đặt IP |

`BOOTP/DHCP`: DHCP được xây trên một giao thức cũ hơn tên BOOTP nên tcpdump in cả hai tên. `Request` / `Reply` ở đây là hướng gói (máy khách gửi / máy chủ đáp), chưa phải tên bước. Bước ping thử ở gói 2 là cách làm của dnsmasq, chương trình DHCP chạy trên router này; không phải máy chủ DHCP nào cũng làm.

### Lời mời chứa gì

Router ghi nhật ký lời mời (Offer) như sau, mỗi dòng một **tuỳ chọn** (option) DHCP:

```text
DHCPOFFER(eth0) 192.168.1.124 8e:26:6c:76:dc:2b 
sent size:  1 option: 53 message-type  2
sent size:  4 option: 54 server-identifier  192.168.1.1
sent size:  4 option: 51 lease-time  12h
sent size:  4 option: 58 T1  6h
sent size:  4 option: 59 T2  10h30m
sent size:  4 option:  1 netmask  255.255.255.0
sent size:  4 option: 28 broadcast  192.168.1.255
sent size:  4 option:  6 dns-server  192.168.1.1
sent size:  4 option:  3 router  192.168.1.1
```

| Tuỳ chọn | Giá trị | Nghĩa |
|---|---|---|
| 53 message-type | `2` | Loại gói: 2 là Offer (gói Ack có số 5) |
| 54 server-identifier | `192.168.1.1` | Máy chủ DHCP nào mời |
| 51 lease-time | `12h` | Thời hạn thuê 12 giờ |
| 58 T1 | `6h` | Lúc bắt đầu xin gia hạn |
| 59 T2 | `10h30m` | Lúc xin gia hạn với bất kỳ máy chủ nào |
| 1 netmask | `255.255.255.0` | Subnet mask |
| 28 broadcast | `192.168.1.255` | Địa chỉ broadcast của subnet |
| 6 dns-server | `192.168.1.1` | Máy chủ DNS |
| 3 router | `192.168.1.1` | Default gateway |

### Thời hạn thuê và gia hạn

Xem địa chỉ C vừa nhận:

```bash
ip -4 a show eth0
```

`-4` là chỉ in IPv4; `a show eth0` là xem địa chỉ của card `eth0` ([Bài 33](/bai/cau-hinh-mang)).

```text
9: eth0@if10: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default qlen 1000 link-netnsid 0
    inet 192.168.1.124/24 brd 192.168.1.255 scope global dynamic eth0
       valid_lft 43188sec preferred_lft 43188sec
```

| Chỗ | Nghĩa |
|---|---|
| `dynamic` | Địa chỉ này **thuê** qua DHCP (địa chỉ tĩnh không có chữ này) |
| `valid_lft 43188sec` | Còn dùng được 43188 giây, gần 12 giờ (43200 giây), đếm ngược dần |

Ba mốc thời gian của một lần thuê (thời hạn 12 giờ):

| Mốc | Mặc định theo chuẩn | Ở đây | Máy khách làm gì |
|---|---|---|---|
| T1 (renew) | 0,5 × thời hạn | 6 giờ | Hỏi riêng **máy chủ đã cấp** để gia hạn. Thường được đồng ý ngay, máy giữ nguyên IP |
| T2 (rebind) | 0,875 × thời hạn | 10 giờ 30 phút | Máy chủ cũ không trả lời: broadcast hỏi **bất kỳ** máy chủ DHCP nào |
| Hết hạn | 1 × thời hạn | 12 giờ | Vẫn không ai gia hạn: bỏ địa chỉ, làm lại DORA từ đầu |

`dhclient` chủ động gia hạn sớm hơn T1 một chút, với khoảng sớm khác nhau mỗi lần (ba lần thử ra 21490, 20507 và 16928 giây, đều dưới 21600 giây = 6 giờ). Không phải mọi máy khách đều làm vậy.

### Trên laptop của bạn

Ubuntu và Linux Mint bản desktop dùng NetworkManager để xin DHCP. Xem lời mời router nhà bạn gửi, bằng `nmcli` (đã gặp ở [Bài 33](/bai/cau-hinh-mang)). Thay `wlp1s0` bằng tên card mạng của bạn (xem bằng `ip -br a`):

```bash
nmcli -f DHCP4 device show wlp1s0 | grep -E ' (ip_address|subnet_mask|routers|dhcp_lease_time|dhcp_server_identifier|domain_name_servers) ='
```

| Phần | Ý nghĩa |
|---|---|
| `nmcli` | Lệnh điều khiển NetworkManager |
| `-f DHCP4` | Chỉ in mục (**f**ield) DHCP của IPv4 |
| `device show wlp1s0` | Xem chi tiết card `wlp1s0` (card Wi-Fi trên máy này) |
| `grep -E ' (…) ='` | Chỉ giữ các dòng có tên tuỳ chọn trong ngoặc ([Bài 15](/bai/bieu-thuc-chinh-quy)) |

```text
DHCP4.OPTION[2]:                        dhcp_lease_time = 7200
DHCP4.OPTION[3]:                        dhcp_server_identifier = 192.168.0.1
DHCP4.OPTION[4]:                        domain_name_servers = 192.168.0.1
DHCP4.OPTION[6]:                        ip_address = 192.168.0.108
DHCP4.OPTION[24]:                       routers = 192.168.0.1
DHCP4.OPTION[25]:                       subnet_mask = 255.255.255.0
```

Router Wi-Fi nhà (`192.168.0.1`) cấp IP `192.168.0.108/24`, gateway và DNS đều là chính nó, thời hạn **7200 giây = 2 giờ**. Mỗi router đặt thời hạn khác nhau. `ip -4 a show wlp1s0` trên máy này cũng có chữ `dynamic`:

```text
    inet 192.168.0.108/24 brd 192.168.0.255 scope global dynamic noprefixroute wlp1s0
       valid_lft 6569sec preferred_lft 6569sec
```

`noprefixroute` nghĩa là nhân Linux không tự thêm dòng đường đi cho subnet; NetworkManager tự thêm (kèm `metric`, như đã thấy ở [NW9](/bai/default-gateway)).

### Không xin được DHCP thì sao

| Thấy | Nghĩa |
|---|---|
| `dhclient` gửi `DHCPDISCOVER` mãi, không có `DHCPOFFER` | Không có máy chủ DHCP trong LAN, hoặc máy chưa nối vào mạng |
| Máy có địa chỉ `169.254.x.x` | Windows và một số máy khác tự đặt địa chỉ dải này khi không xin được DHCP ([NW6](/bai/dia-chi-ip)). Thấy dải này gần như chắc chắn là DHCP lỗi |
| Hai máy trùng IP | Có người đặt IP tĩnh nằm trong dải mà DHCP đang cấp. Nên để IP tĩnh **ngoài** dải DHCP |

Router chặn broadcast, nên máy chủ DHCP phải nằm cùng LAN với máy khách. Mạng lớn nhiều LAN dùng **DHCP relay**: router nhận broadcast DHCP rồi chuyển tiếp tới một máy chủ DHCP chung.

Muốn máy luôn nhận **cùng một IP** mà vẫn dùng DHCP, vào trang quản trị router tìm mục **DHCP reservation** (đặt chỗ): gắn một IP cố định với MAC của máy đó.

```nho
DHCP → cấp tự động IP, mask, gateway, DNS cho máy mới
DORA → Discover, Offer, Request, Ack
UDP 67 → máy chủ; UDP 68 → máy khách
0.0.0.0 → 255.255.255.255 → gói của máy chưa có IP
lease → địa chỉ đi thuê; T1 = 1/2 hạn gia hạn, T2 = 7/8 hạn hỏi máy chủ khác
dynamic + valid_lft trong ip a → địa chỉ thuê, còn bao lâu
169.254.x.x → không xin được DHCP
```

## Thực hành

1. Trên máy bạn chạy `ip neigh`. Dòng có IP của router (default gateway, xem bằng `ip route`) có MAC là gì, trạng thái gì?

   <details>
   <summary>Xem đáp án</summary>

   Sẽ có một dòng `192.168.x.1 dev <card> lladdr <MAC của router> REACHABLE` (hoặc `STALE`). Router là máy hay được nói chuyện nhất, vì mọi gói ra Internet đều qua nó.

   </details>

2. Máy A `10.0.0.5/24` gửi gói tới `10.0.0.9` (cùng LAN) và tới `8.8.8.8`. Mỗi lần A hỏi ARP cho IP nào?

   <details>
   <summary>Xem đáp án</summary>

   Tới `10.0.0.9`: hỏi ARP cho chính `10.0.0.9`. Tới `8.8.8.8`: khác mạng, nên hỏi ARP cho default gateway của A, không hỏi `8.8.8.8`.

   </details>

3. Thời hạn thuê là 2 giờ (7200 giây). Theo mặc định của chuẩn, T1 và T2 là bao nhiêu?

   <details>
   <summary>Xem đáp án</summary>

   T1 = 0,5 × 7200 = 3600 giây (1 giờ). T2 = 0,875 × 7200 = 6300 giây (1 giờ 45 phút).

   </details>

4. Một bạn báo "máy em có IP 169.254.37.12, không vào mạng được". Bạn kiểm tra gì đầu tiên?

   <details>
   <summary>Xem đáp án</summary>

   Địa chỉ 169.254.x.x nghĩa là không xin được DHCP. Kiểm tra máy đã nối mạng chưa (cáp, Wi-Fi), rồi tới router hoặc máy chủ DHCP có đang chạy không.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Broadcast | Gửi mọi máy trong LAN; MAC `ff:ff:ff:ff:ff:ff`, IP `255.255.255.255`; router không chuyển sang mạng khác |
| ARP | Hỏi MAC từ IP trong LAN; hỏi bằng broadcast, trả lời gửi riêng |
| `ip neigh` | Bảng IP ↔ MAC; REACHABLE, STALE, FAILED |
| DHCP | Cấp IP, mask, gateway, DNS; DORA; UDP 67/68 |
| Lease | Địa chỉ thuê có hạn; T1 = 0,5, T2 = 0,875 thời hạn; `dynamic` trong `ip a` |

**Học kỹ:** ARP để làm gì và vì sao gói hỏi là broadcast, đọc `ip neigh`, bốn bước DORA, DHCP cấp những gì, ý nghĩa `dynamic` và `169.254.x.x`.

**Biết qua:** các trạng thái DELAY/PROBE, số hiệu tuỳ chọn DHCP, T1/T2, DHCP relay, ARP spoofing, Neighbor Discovery của IPv6.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 826](https://www.rfc-editor.org/rfc/rfc826.html): chuẩn ARP.
- [ip-neighbour(8)](https://man7.org/linux/man-pages/man8/ip-neighbour.8.html): `ip neigh` và các trạng thái REACHABLE, STALE, FAILED….
- [RFC 2131](https://www.rfc-editor.org/rfc/rfc2131.html): chuẩn DHCP: bốn bước, cổng 67/68, T1 = 0,5 và T2 = 0,875 thời hạn.
- [RFC 2132](https://www.rfc-editor.org/rfc/rfc2132.html): số hiệu các tuỳ chọn DHCP.
- [RFC 3927](https://www.rfc-editor.org/rfc/rfc3927.html): địa chỉ tự đặt 169.254.0.0/16.
- [dnsmasq(8)](https://thekelleys.org.uk/dnsmasq/docs/dnsmasq-man.html): dnsmasq ping thử địa chỉ trước khi cấp.
- [dhclient(8)](https://manpages.ubuntu.com/manpages/noble/man8/dhclient.8.html): lệnh `dhclient`.
- [nmcli](https://networkmanager.dev/docs/api/latest/nmcli.html): lệnh `nmcli`.
