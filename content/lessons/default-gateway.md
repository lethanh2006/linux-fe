---
summary: Default gateway là gì và vì sao gần như mọi máy đều cần; máy quyết định gửi thẳng hay gửi cho gateway thế nào; bảng định tuyến và đường mặc định 0.0.0.0/0; xem máy chọn đường bằng ip route get; tận mắt thấy gói đi ra ngoài mang MAC của router; thử ba lỗi hay gặp - không có gateway, gateway nằm ngoài subnet, gateway không tồn tại.
minutes: 40
commands: [ip route, ip route get, ip neigh, ip route add default via, tcpdump -e]
quiz:
  - q: "Máy 192.168.1.10/24 gửi gói tới 192.168.1.20. Gói đi thế nào?"
    options: ["Gửi cho default gateway", "Gửi thẳng tới 192.168.1.20 qua LAN, vì cùng subnet", "Gửi cho máy chủ DNS", "Không gửi được"]
    answer: 1
    explain: "Cùng subnet 192.168.1.0/24 thì gửi thẳng. Chỉ đích khác subnet mới cần gateway."
  - q: "Máy 192.168.1.10/24 gửi gói tới 8.8.8.8. Địa chỉ MAC đích của khung đi ra khỏi máy là của ai?"
    options: ["Của máy 8.8.8.8", "Của router (default gateway) trong LAN", "ff:ff:ff:ff:ff:ff", "Của máy chủ DNS"]
    answer: 1
    explain: "8.8.8.8 ở mạng khác nên máy gửi khung tới MAC của gateway. IP đích trong gói vẫn là 8.8.8.8."
  - q: "Lệnh `ping 203.0.113.80` báo `Network is unreachable`. Nguyên nhân hay gặp nhất?"
    options: ["Máy đích tắt", "Máy không có đường tới mạng đó, thường là chưa có default gateway", "Sai mật khẩu", "Tường lửa của máy đích chặn"]
    answer: 1
    explain: "Lỗi này do chính máy gửi: bảng định tuyến không có dòng nào khớp đích, thường vì thiếu dòng `default via …`."
  - q: "Đặt `ip route add default via 10.0.0.1` trên máy 192.168.1.20/24 thì sao?"
    options: ["Thành công", "Lỗi Nexthop has invalid gateway: gateway phải nằm trong subnet mà máy nói chuyện trực tiếp được", "Máy tự đổi IP", "Máy khởi động lại"]
    answer: 1
    explain: "Máy chỉ gửi thẳng được tới máy cùng subnet. Gateway ở mạng khác thì máy không biết gửi tới nó bằng cách nào."
  - q: "Trong bảng định tuyến, dòng `default` tương đương với mạng nào?"
    options: ["127.0.0.0/8", "0.0.0.0/0, khớp mọi địa chỉ nhưng được xét sau cùng", "192.168.1.0/24", "255.255.255.255/32"]
    answer: 1
    explain: "`default` = 0.0.0.0/0: phần mạng dài 0 bit nên khớp mọi đích. Khi có đường cụ thể hơn khớp, máy dùng đường cụ thể hơn."
---

Bài [NW7](/bai/subnet-mask-cidr) đưa ra quy tắc: đích **cùng subnet** thì gửi thẳng, **khác subnet** thì gửi cho router. Router đó là **default gateway**. Bài này xem máy thực hiện quy tắc ấy thế nào và chuyện gì xảy ra khi gateway sai.

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet): máy A `192.168.1.10/24`, máy B `192.168.1.20/24`, router `192.168.1.1`, máy chủ web `203.0.113.80` ở mạng ngoài.

## Default gateway là gì

**Default gateway** (cổng mặc định) là **địa chỉ IP của router trong subnet của máy**, nơi máy gửi mọi gói tin có đích nằm **ngoài** subnet (khi không có đường nào cụ thể hơn).

Giống cổng ra của một khu dân cư: đi thăm hàng xóm trong khu thì đi thẳng tới nhà họ; đi bất cứ đâu ra ngoài khu thì phải qua cổng, bảo vệ ở cổng chỉ đường tiếp.

| Đặc điểm | Giải thích |
|---|---|
| Phải nằm **trong subnet** của máy | Máy chỉ gửi thẳng được tới địa chỉ cùng subnet; gateway cũng phải như vậy |
| Thường là router | Router có một chân trong subnet này và chân khác ở mạng ngoài ([NW4](/bai/thiet-bi-mang)) |
| Thường là `.1` của subnet | Ví dụ `192.168.1.1`, `192.168.0.1`. Đây là **thói quen**, không bắt buộc: có nơi dùng `.254` |
| Ai đặt | DHCP cấp tự động ([NW11](/bai/arp-dhcp)), hoặc đặt tay khi đặt IP tĩnh ([Bài 34](/bai/cau-hinh-dia-chi-ip)) |

Máy không có default gateway vẫn nói chuyện được với các máy cùng LAN, nhưng **không ra được Internet**.

## Bảng định tuyến

Máy quyết định gửi gói đi đâu bằng **bảng định tuyến** (routing table). Xem bằng `ip route` ([Bài 33](/bai/cau-hinh-mang)). Trên máy A:

```bash
ip route
```

```text
default via 192.168.1.1 dev eth0
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.10
```

| Phần | Nghĩa |
|---|---|
| `default` | Đường mặc định, tức mạng `0.0.0.0/0`: khớp **mọi** địa chỉ |
| `via 192.168.1.1` | Gửi qua (via) máy `192.168.1.1`: đây là **default gateway** |
| `dev eth0` | Đi ra card `eth0` |
| `192.168.1.0/24` | Đích nằm trong subnet `192.168.1.0/24` của máy |
| (không có `via`) | Gửi **thẳng** tới máy đích, không qua ai |
| `proto kernel` | Dòng này do kernel tự thêm khi card được gán IP `/24` |
| `scope link` | Các đích này nằm ngay trên đường truyền nối với card (cùng LAN) |
| `src 192.168.1.10` | Gói đi ra theo đường này mang IP nguồn `192.168.1.10` |

**Cách máy chọn dòng:** trong các dòng khớp địa chỉ đích, máy chọn dòng có **phần mạng dài nhất** (cụ thể nhất). `default` = `/0` dài 0 bit nên luôn khớp nhưng bị xét sau cùng: chỉ dùng khi không còn dòng nào khác khớp.

Trên laptop thật (Linux Mint, nối Wi-Fi, có Docker), bảng dài hơn một chút:

```text
default via 192.168.0.1 dev wlp1s0 proto dhcp src 192.168.0.108 metric 600
172.17.0.0/16 dev docker0 proto kernel scope link src 172.17.0.1
192.168.0.0/24 dev wlp1s0 proto kernel scope link src 192.168.0.108 metric 600
```

| Phần | Nghĩa |
|---|---|
| `proto dhcp` | Gateway này do DHCP của router nhà cấp |
| `metric 600` | Độ ưu tiên khi có nhiều đường cùng khớp: số **nhỏ** được dùng trước. Laptop vừa cắm dây vừa bắt Wi-Fi sẽ có hai dòng `default`, đường dây thường có metric nhỏ hơn |
| `172.17.0.0/16 dev docker0` | Mạng của các container Docker đi ra switch ảo `docker0` ([NW4](/bai/thiet-bi-mang)) |

## Xem máy chọn đường nào: ip route get

`ip route get` hỏi thẳng: "gửi tới địa chỉ này thì đi đường nào?".

```bash
ip route get 192.168.1.20
ip route get 203.0.113.80
ip route get 8.8.8.8
```

| Phần | Ý nghĩa |
|---|---|
| `ip route get` | In đường máy sẽ dùng để gửi tới địa chỉ ghi sau, theo bảng định tuyến hiện tại. Không gửi gói nào |

```text
192.168.1.20 dev eth0 src 192.168.1.10 uid 1001
    cache
203.0.113.80 via 192.168.1.1 dev eth0 src 192.168.1.10 uid 1001
    cache
8.8.8.8 via 192.168.1.1 dev eth0 src 192.168.1.10 uid 1001
    cache
```

| Đích | Kết quả | Nghĩa |
|---|---|---|
| `192.168.1.20` | `dev eth0`, **không có** `via` | Cùng subnet: gửi thẳng |
| `203.0.113.80` | `via 192.168.1.1` | Khác subnet: gửi cho gateway |
| `8.8.8.8` | `via 192.168.1.1` | Khác subnet: gửi cho gateway |
| `uid 1001` | | Số user đang chạy lệnh (biết qua) |

## Tận mắt: gói ra ngoài mang MAC của router

IP đích cho biết gói **cuối cùng** tới đâu; MAC đích cho biết **chặng này** giao cho card nào ([NW4](/bai/thiet-bi-mang)). Bắt gói trên máy A với `tcpdump -e` để thấy MAC ([NW5](/bai/mo-hinh-osi-tcp-ip)):

```bash
sudo tcpdump -i eth0 -n -e -c 4 arp or icmp
```

| Phần | Ý nghĩa |
|---|---|
| `-e` | In thêm địa chỉ MAC nguồn và đích |
| `arp or icmp` | Chỉ bắt gói ARP (hỏi MAC, [NW11](/bai/arp-dhcp)) và gói ping |

Trong lúc đó, máy A `ping -c 1 192.168.1.20` (máy B, cùng LAN). Bắt được:

```text
15:32:56.912171 52:50:65:7f:5f:cc > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 192.168.1.20 tell 192.168.1.10, length 28
15:32:56.912322 82:53:13:39:ff:14 > 52:50:65:7f:5f:cc, ethertype ARP (0x0806), length 42: Reply 192.168.1.20 is-at 82:53:13:39:ff:14, length 28
15:32:56.912341 52:50:65:7f:5f:cc > 82:53:13:39:ff:14, ethertype IPv4 (0x0800), length 98: 192.168.1.10 > 192.168.1.20: ICMP echo request, id 1825, seq 1, length 64
15:32:56.912394 82:53:13:39:ff:14 > 52:50:65:7f:5f:cc, ethertype IPv4 (0x0800), length 98: 192.168.1.20 > 192.168.1.10: ICMP echo reply, id 1825, seq 1, length 64
```

Rồi `ping -c 1 203.0.113.80` (máy chủ web, mạng ngoài):

```text
15:32:59.160303 52:50:65:7f:5f:cc > ff:ff:ff:ff:ff:ff, ethertype ARP (0x0806), length 42: Request who-has 192.168.1.1 tell 192.168.1.10, length 28
15:32:59.160403 fa:96:2a:6d:1b:ec > 52:50:65:7f:5f:cc, ethertype ARP (0x0806), length 42: Reply 192.168.1.1 is-at fa:96:2a:6d:1b:ec, length 28
15:32:59.160428 52:50:65:7f:5f:cc > fa:96:2a:6d:1b:ec, ethertype IPv4 (0x0800), length 98: 192.168.1.10 > 203.0.113.80: ICMP echo request, id 1838, seq 1, length 64
15:32:59.160603 fa:96:2a:6d:1b:ec > 52:50:65:7f:5f:cc, ethertype IPv4 (0x0800), length 98: 203.0.113.80 > 192.168.1.10: ICMP echo reply, id 1838, seq 1, length 64
```

So hai lần:

| | Ping máy B (cùng subnet) | Ping máy chủ web (khác subnet) |
|---|---|---|
| ARP hỏi MAC của ai | `who-has 192.168.1.20`: **chính máy B** | `who-has 192.168.1.1`: **gateway**, không hỏi MAC của `203.0.113.80` |
| MAC đích của gói ping | `82:53:13:39:ff:14` (máy B) | `fa:96:2a:6d:1b:ec` (router) |
| IP đích của gói ping | `192.168.1.20` | `203.0.113.80` (giữ nguyên) |

Đây chính là "gửi cho gateway": **IP đích không đổi**, chỉ có khung Ethernet được gửi tới MAC của router. Router nhận khung, đọc IP đích, rồi gửi tiếp ra mạng ngoài với một khung mới.

Máy nhớ MAC của gateway trong bảng hàng xóm:

```bash
ip neigh
```

| Phần | Ý nghĩa |
|---|---|
| `ip neigh` | Xem bảng hàng xóm (**neigh**bour): IP nào trong LAN ứng với MAC nào ([NW11](/bai/arp-dhcp)) |

```text
192.168.1.1 dev eth0 lladdr fa:96:2a:6d:1b:ec REACHABLE
```

## Ba lỗi hay gặp với gateway

Thử trên máy B.

### 1. Không có default gateway

Xoá dòng `default` (lệnh `sudo ip route del default`), rồi xem bảng và ping ra ngoài:

```bash
ip route
ping -c 2 203.0.113.80
```

```text
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20
ping: connect: Network is unreachable
```

| Kết quả | Nghĩa |
|---|---|
| Chỉ còn dòng `192.168.1.0/24` | Máy chỉ biết đường tới LAN của mình |
| `Network is unreachable` | Không dòng nào khớp `203.0.113.80`. Lỗi báo **ngay lập tức** từ chính máy B, không có gói nào được gửi đi |

Ping máy A (`192.168.1.10`) lúc này vẫn được, vì cùng LAN.

### 2. Gateway nằm ngoài subnet

```bash
sudo ip route add default via 10.0.0.1
```

| Phần | Ý nghĩa |
|---|---|
| `ip route add` | Thêm một dòng vào bảng định tuyến |
| `default via 10.0.0.1` | Đường mặc định qua gateway `10.0.0.1` |

```text
Error: Nexthop has invalid gateway.
```

`10.0.0.1` không thuộc subnet `192.168.1.0/24` của máy B. Máy không gửi thẳng được tới nó, nên kernel từ chối ngay.

### 3. Gateway không tồn tại

Đặt gateway là một địa chỉ trong subnet nhưng không có máy nào dùng:

```bash
sudo ip route add default via 192.168.1.99
ping -c 2 203.0.113.80
```

```text
PING 203.0.113.80 (203.0.113.80) 56(84) bytes of data.
From 192.168.1.20 icmp_seq=1 Destination Host Unreachable
From 192.168.1.20 icmp_seq=2 Destination Host Unreachable

--- 203.0.113.80 ping statistics ---
2 packets transmitted, 0 received, +2 errors, 100% packet loss, time 1059ms
```

| Kết quả | Nghĩa |
|---|---|
| `From 192.168.1.20` | Lỗi do **chính máy B** báo |
| `Destination Host Unreachable` | Máy B hỏi ARP "ai có `192.168.1.99`?" mà không ai trả lời, nên không gửi được khung nào tới gateway |

### Sửa: đặt đúng gateway

Xoá dòng sai (`sudo ip route del default`), rồi:

```bash
sudo ip route add default via 192.168.1.1
ip route
ping -c 2 203.0.113.80
```

```text
default via 192.168.1.1 dev eth0
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.20
PING 203.0.113.80 (203.0.113.80) 56(84) bytes of data.
64 bytes from 203.0.113.80: icmp_seq=1 ttl=63 time=0.190 ms
64 bytes from 203.0.113.80: icmp_seq=2 ttl=63 time=0.221 ms
```

Đặt bằng `ip route add` chỉ có tác dụng tới khi khởi động lại máy. Đặt lâu dài thì ghi vào cấu hình netplan, mục `routes` với `to: default` và `via: 192.168.1.1` (xem [Bài 34](/bai/cau-hinh-dia-chi-ip)).

| Lỗi | Báo lỗi | Kiểm tra |
|---|---|---|
| Thiếu gateway | `Network is unreachable` | `ip route` có dòng `default` chưa |
| Gateway ngoài subnet | `Nexthop has invalid gateway` | Gateway có cùng subnet với IP của máy không ([NW7](/bai/subnet-mask-cidr)) |
| Gateway sai hoặc router tắt | `Destination Host Unreachable` (từ chính máy mình) | `ping` gateway; `ip neigh` xem có MAC của gateway không |

```nho
default gateway → router trong subnet, nhận mọi gói ra ngoài
ip route → dòng default via … là gateway
ip route get IP → gửi tới IP này thì đi thẳng hay qua gateway
gói ra ngoài → IP đích giữ nguyên, MAC đích là của router
Network is unreachable → không có đường, thường thiếu default
```

## Thực hành

1. Trên máy bạn, chạy `ip route get 8.8.8.8` và `ip route get` tới địa chỉ router nhà bạn. Hai kết quả khác nhau ở đâu?

   <details>
   <summary>Xem đáp án</summary>

   Tới `8.8.8.8` có `via <IP router>` (đi qua gateway). Tới chính router thì không có `via`, vì router nằm cùng subnet: gửi thẳng.

   </details>

2. Máy `10.0.5.20/24` có gateway `10.0.5.1`. Máy này gửi tới `10.0.5.200` và tới `10.0.6.200`. Mỗi lần ARP hỏi MAC của ai?

   <details>
   <summary>Xem đáp án</summary>

   `10.0.5.200` cùng subnet `10.0.5.0/24`: hỏi MAC của chính `10.0.5.200`. `10.0.6.200` khác subnet: hỏi MAC của gateway `10.0.5.1`.

   </details>

3. Máy đặt IP `192.168.1.70/26` và gateway `192.168.1.1`. Có gì sai?

   <details>
   <summary>Xem đáp án</summary>

   `192.168.1.70/26` thuộc subnet `192.168.1.64/26` (.64 – .127). Gateway `192.168.1.1` nằm ở subnet `.0/26`, ngoài subnet của máy, nên `ip route add` sẽ báo `Nexthop has invalid gateway`. Gateway phải là một địa chỉ trong `.65` – `.126`, thường là `.65`.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Default gateway | IP của router trong subnet của máy; cửa ra mọi mạng khác |
| Cùng / khác subnet | Gửi thẳng / gửi cho gateway |
| Bảng định tuyến | `ip route`; chọn dòng có phần mạng dài nhất; `default` = `0.0.0.0/0` |
| `ip route get IP` | Xem đường máy sẽ dùng |
| MAC và IP | Gói ra ngoài: IP đích giữ nguyên, MAC đích là router |
| Lỗi | Không có gateway: `Network is unreachable`; gateway ngoài subnet: `Nexthop has invalid gateway`; gateway không trả lời: `Destination Host Unreachable` |

**Học kỹ:** gateway là gì, quy tắc cùng subnet gửi thẳng, khác subnet gửi gateway; đọc `ip route`, dùng `ip route get`; ba lỗi hay gặp và cách kiểm tra.

**Biết qua:** `metric`, xem MAC đích bằng `tcpdump -e`, `ip neigh`.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [ip-route(8)](https://man7.org/linux/man-pages/man8/ip-route.8.html): `ip route`, `ip route get`, `ip route add`.
- [ip-neighbour(8)](https://man7.org/linux/man-pages/man8/ip-neighbour.8.html): `ip neigh`.
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): máy gửi thẳng trong cùng mạng, gửi qua gateway khi đích ở mạng khác.
- [Netplan: YAML configuration](https://netplan.readthedocs.io/en/stable/netplan-yaml/): mục `routes`, `to: default`, `via`.
