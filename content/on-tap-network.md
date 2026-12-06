Trang này trả lời các câu hỏi trong ghi chú mạng của bạn, theo thứ tự: ba câu chính (vì sao có hai mô hình, IP là gì, subnet), rồi từng chỗ ghi "(note)". Mỗi lệnh đều được tách ra từng phần. Cột **Học ở** dẫn tới bài đã dạy kỹ để ôn lại; ô trống là thứ giải thích ngay tại chỗ.

Các ví dụ dùng hai nơi: laptop Linux Mint thật (card Wi-Fi `wlp1s0`, IP `192.168.0.108/24`, router nhà `192.168.0.1`), và mạng thử của phần Networking ([NW1](/bai/lan-wan-internet)): máy A `192.168.1.10`, router `192.168.1.1`, máy chủ web `203.0.113.80`.

## 1. Vì sao có hai mô hình OSI và TCP/IP

### Mô hình mạng là gì

Gửi một trang web từ máy chủ tới máy bạn là một việc rất to: biến chữ thành tín hiệu điện hay sóng, tìm đường qua hàng chục router, chia nhỏ rồi ghép lại, sửa chỗ mất... **Mô hình mạng** là cách **chia việc to đó thành nhiều tầng**. Mỗi tầng chỉ lo một việc, dùng dịch vụ của tầng ngay dưới và phục vụ tầng ngay trên.

Ví dụ dễ nhớ là gửi một món hàng:

| Người làm | Lo việc gì | Không cần biết |
|---|---|---|
| Bạn | Viết thư, ghi tên người nhận | Xe nào chở |
| Bưu cục | Đóng gói, dán mã vận đơn, chọn tuyến | Thư viết gì |
| Xe tải | Chở thùng hàng từ kho này sang kho kia | Trong thùng có gì, đi tiếp đâu |

Nhờ chia tầng: đổi xe tải thành máy bay thì bạn vẫn viết thư y như cũ. Trong mạng cũng vậy: đổi cáp sang Wi-Fi, trình duyệt không phải sửa gì ([NW5](/bai/mo-hinh-osi-tcp-ip)).

### Hai mô hình là gì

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

### Vì sao lại có hai: hai nhóm người, hai cách làm ngược nhau

Hai mô hình ra đời gần như **cùng thời**, từ hai nhóm với hai cách làm **ngược nhau**:

| | TCP/IP | OSI |
|---|---|---|
| Ai làm | Nhóm nghiên cứu mạng ARPANET (do Bộ Quốc phòng Mỹ tài trợ, tiền thân của Internet) | ISO, tổ chức tiêu chuẩn quốc tế, với đại diện nhiều nước, nhiều hãng |
| Muốn gì | Nối được các mạng khác nhau lại với nhau, chạy được ngay | Một bộ chuẩn chung cho mọi hãng, để máy hãng này nói chuyện được với máy hãng khác |
| Cách làm | **Làm giao thức trước**, cho chạy thật, sửa dần; các tầng được mô tả **sau**, từ cái đã chạy | **Vẽ mô hình trước** trên giấy, rồi mới định ra giao thức cho từng tầng |
| Mốc | 1/1/1983: ARPANET chuyển hẳn sang TCP/IP. Năm 1989: RFC 1122, 1123 ghi lại các tầng | 1984: mô hình tham chiếu thành chuẩn ISO 7498. Giao thức OSI ra sau, nhiều và phức tạp |

Khi giao thức OSI làm xong thì TCP/IP **đã chạy**, miễn phí, có sẵn trong hệ điều hành, và Internet đã lớn lên trên nó. Bộ giao thức OSI phần lớn không được dùng rộng rãi (vài thứ còn lại, như giao thức định tuyến IS-IS, nay cũng dùng để định tuyến IP). Nhưng **cái mô hình 7 tầng** thì ở lại, vì nó chia việc rõ và chi tiết, rất tiện để học và để gọi tên.

### Ngày nay mỗi mô hình dùng vào việc gì

| Mô hình | Dùng để | Ví dụ |
|---|---|---|
| TCP/IP | Mô tả cái **thật sự chạy** trên máy, router, máy chủ | Máy bạn chạy IP, TCP, UDP, HTTP; không có giao thức nào tên "tầng 5" |
| OSI | **Ngôn ngữ chung** để học và nói chuyện | "Switch tầng 2", "router tầng 3", "cân bằng tải tầng 7", "lỗi tầng 1 (cáp lỏng)": số tầng đều đếm theo OSI |

Câu ngắn để nhớ: **TCP/IP là cái đang chạy, OSI là cái để gọi tên.**

Nhiều sách còn dùng một mô hình **5 tầng** ở giữa: như TCP/IP nhưng tách riêng tầng vật lý (Physical) với tầng liên kết (Data Link). Không phải mô hình thứ ba, chỉ là cách trình bày.

### Thấy các tầng trên một gói tin thật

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

## 2. Địa chỉ IP là gì

### Định nghĩa

**Địa chỉ IP** là một con số dùng để **gọi tên một card mạng** trên mạng IP, để gói tin biết phải đi tới đâu. Nó giống **địa chỉ nhà**: có tên đường (phần **mạng**) và số nhà (phần **máy**). Bưu tá đi tới đúng đường trước, rồi tìm đúng số nhà; router cũng vậy: đưa gói tới đúng mạng, rồi mạng đó đưa tới đúng máy ([NW6](/bai/dia-chi-ip)).

### IP gắn với card mạng, không phải với máy

Ghi chú của bạn viết đúng: IP được **gán cho card mạng** (network interface). Một máy có nhiều card thì có nhiều IP. Trên laptop:

```bash
ip -4 -br a
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng | [Bài 33](/bai/cau-hinh-mang) |
| `-4` | Chỉ địa chỉ IPv4 | [NW4](/bai/thiet-bi-mang) |
| `-br` | In gọn, mỗi card một dòng | [Bài 33](/bai/cau-hinh-mang) |
| `a` | Viết tắt của `address`: xem card và địa chỉ | [Bài 33](/bai/cau-hinh-mang) |

```text
lo               UNKNOWN        127.0.0.1/8
wlp1s0           UP             192.168.0.108/24
virbr0           DOWN           192.168.122.1/24
docker0          UP             172.17.0.1/16
```

Một máy, bốn card, bốn địa chỉ: `lo` (chính máy mình), `wlp1s0` (Wi-Fi thật), `virbr0` (mạng ảo cho máy ảo), `docker0` (mạng ảo của Docker). Card mạng được giải thích kỹ ở câu 10.

### IPv4 trông thế nào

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

Dòng `Address` cho thấy mỗi số thật ra là 8 bit: 192 = `11000000`, 168 = `10101000`, 1 = `00000001`, 10 = `00001010`. Dấu cách trong dãy bit là ranh giới: bên trái là phần **mạng**, bên phải là phần **máy**. Ranh giới đặt ở đâu do **subnet mask** quyết định (câu 3).

### Các loại địa chỉ cần phân biệt

| Loại | Dải | Nghĩa | Học ở |
|---|---|---|---|
| Private | `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16` | Dùng trong nhà, công ty; không đi được trên Internet; nhà nào cũng dùng lại được (RFC 1918) | [NW6](/bai/dia-chi-ip) |
| Public | Phần còn lại (trừ dải đặc biệt) | Duy nhất trên toàn Internet, do tổ chức cấp phát quản lý | [NW6](/bai/dia-chi-ip) |
| Loopback | `127.0.0.0/8` | Chính máy mình, hay dùng `127.0.0.1` | [NW4](/bai/thiet-bi-mang) |
| Link-local | `169.254.0.0/16` | Máy tự đặt khi không xin được DHCP | [NW11](/bai/arp-dhcp) |
| CGNAT | `100.64.0.0/10` | Nhà mạng dùng cho NAT cấp nhà mạng | [NW12](/bai/dns-nat) |

Một địa chỉ có thể do bạn **đặt tay** (tĩnh, [Bài 34](/bai/cau-hinh-dia-chi-ip)) hoặc do **DHCP cấp tự động** (động, [NW11](/bai/arp-dhcp)). Ngoài IPv4 còn **IPv6** dài 128 bit, viết dạng `2606:4700:10::6814:179a`, đủ địa chỉ cho mọi thiết bị ([NW6](/bai/dia-chi-ip)).

```nho
IP → địa chỉ của một card mạng, để gói tin tới đúng nơi
IPv4 → 32 bit, 4 số 0–255 cách nhau dấu chấm
phần mạng + phần máy → ranh giới do subnet mask quyết định
private (10., 172.16–31., 192.168.) → trong nhà; public → trên Internet
ip -4 -br a → máy này có những card nào, IP gì
```

## 3. Subnet: trình bày kỹ

### 3.1. Subnet là gì, vì sao cần

**Subnet** (mạng con) là một nhóm địa chỉ IP **chung phần mạng**. Các máy cùng subnet nói chuyện **thẳng** với nhau qua LAN; muốn tới máy khác subnet thì phải gửi qua **router** (default gateway, câu 3.6). Ví dụ trên mạng thử:

| Máy A `192.168.1.10/24` gửi tới | Cùng subnet? | Gửi thế nào |
|---|---|---|
| `192.168.1.20` | Có, cùng `192.168.1.0/24` | Gửi thẳng tới máy đó |
| `203.0.113.80` | Không | Gửi cho router `192.168.1.1` |

Chia mạng thành nhiều subnet để: nhóm máy theo phòng ban hay tầng nhà; giới hạn **broadcast** (gói gửi cho mọi máy, [NW11](/bai/arp-dhcp)) trong một nhóm nhỏ; đặt luật tường lửa giữa các nhóm; không phí địa chỉ ([NW7](/bai/subnet-mask-cidr)).

### 3.2. Subnet mask: đánh dấu phần mạng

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

### 3.3. CIDR: viết mask bằng một con số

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

### 3.4. Vì sao bỏ .0 và .255

Ghi chú hỏi "tìm hiểu lý do bỏ 0 và 255". Trong mỗi subnet có hai địa chỉ dành riêng, không đặt cho máy nào:

| Địa chỉ | Phần máy | Dùng để | Thấy ở đâu |
|---|---|---|---|
| `192.168.1.0` (đầu dải) | Toàn bit **0** | **Tên của cả mạng**, dùng trong bảng định tuyến | `ip route` in dòng `192.168.1.0/24 dev eth0 ...` ([NW9](/bai/default-gateway)) |
| `192.168.1.255` (cuối dải) | Toàn bit **1** | **Broadcast**: gửi tới địa chỉ này là gửi cho mọi máy trong subnet | `ip a` in `brd 192.168.1.255` ([NW7](/bai/subnet-mask-cidr)) |

Vì vậy `/24` có 256 địa chỉ nhưng chỉ **254** đặt cho máy (`.1` tới `.254`). Hai trường hợp đặc biệt: `/31` chỉ có 2 địa chỉ, dùng cho đường nối thẳng giữa hai router, cả hai đều dùng được (RFC 3021); `/32` là đúng một địa chỉ.

Chú ý: "bỏ .0 và .255" chỉ đúng với `/24`. Với subnet khác, hai địa chỉ bỏ ra là **đầu và cuối của subnet đó**, ví dụ `192.168.1.64/26` bỏ `.64` và `.127` (câu 3.8).

### 3.5. Vì sao gateway thường là .1

Địa chỉ dùng được nhỏ nhất của `192.168.1.0/24` là `.1`, và người ta **quen** đặt nó cho router: dễ nhớ, máy nào cũng đoán được. Đây là **thói quen, không phải luật**: có nơi đặt router ở `.254`. Điều bắt buộc duy nhất là gateway phải nằm **trong** subnet của máy ([NW9](/bai/default-gateway)).

### 3.6. Gateway nằm ở đâu trong chuyện này

Máy quyết định gửi thẳng hay gửi qua gateway như sau: lấy IP đích, so phần mạng với phần mạng của chính mình (theo mask). **Giống** thì gửi thẳng; **khác** thì gửi cho default gateway. Xem quyết định đó bằng `ip route get` ([NW9](/bai/default-gateway)).

### 3.7. Tính tay: phép AND, với địa chỉ trong ghi chú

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

### 3.8. Cách nhanh: bước nhảy

Số mask ở octet đang xét là `m` thì các subnet bắt đầu cách nhau **256 − m**:

| Mask | Bước nhảy | Các subnet bắt đầu tại |
|---|---|---|
| `/22` (octet ba là 252) | 256 − 252 = 4 | ..., 44, **48**, 52, ... ở octet ba → 50 nằm trong khoảng 48–51 |
| `/26` (octet bốn là 192) | 256 − 192 = 64 | .0, .64, .128, .192 |
| `/27` (octet bốn là 224) | 256 − 224 = 32 | .0, .32, .64, ..., .224 |

### 3.9. Chia subnet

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

```nho
subnet → nhóm IP chung phần mạng; cùng subnet gửi thẳng, khác subnet qua gateway
mask → bit 1 là mạng, bit 0 là máy; /n = số bit 1
/n → 2^(32−n) địa chỉ, 2^(32−n) − 2 máy
đầu dải → địa chỉ mạng; cuối dải → broadcast; không đặt cho máy
IP AND mask → địa chỉ mạng; bật hết bit máy → broadcast
bước nhảy → 256 − số mask ở octet đang xét
chia subnet → mượn k bit máy → 2^k subnet
```

## 4. Router Wi-Fi (note)

Cục "router Wi-Fi" ở nhà thật ra là **nhiều thiết bị gộp làm một** ([NW1](/bai/lan-wan-internet)):

| Phần bên trong | Làm gì | Học ở |
|---|---|---|
| Router | Nối LAN nhà bạn với mạng nhà mạng, chuyển gói giữa hai bên | [NW4](/bai/thiet-bi-mang) |
| Switch | Các cổng LAN cắm dây, chuyển khung theo MAC | [NW4](/bai/thiet-bi-mang) |
| Điểm phát Wi-Fi | Cho máy nối không dây vào cùng LAN | [NW1](/bai/lan-wan-internet) |
| Máy chủ DHCP | Cấp IP, gateway, DNS cho máy mới vào | [NW11](/bai/arp-dhcp) |
| DNS | Nhận câu hỏi tên miền của cả nhà, hỏi tiếp lên nhà mạng | [NW12](/bai/dns-nat) |
| NAT | Cho cả nhà dùng chung một IP phía nhà mạng | [NW12](/bai/dns-nat) |
| Tường lửa | Chặn kết nối lạ từ ngoài vào | [NW4](/bai/thiet-bi-mang) |

Nó có hai phía: phía **LAN** với địa chỉ trong nhà (laptop thấy nó là `192.168.0.1`, cũng là default gateway và DNS mà DHCP cấp, [NW11](/bai/arp-dhcp)), và phía **WAN** nối ra nhà mạng với một địa chỉ khác do nhà mạng cấp.

## 5. Nhà mạng ISP (note)

**ISP** (Internet Service Provider, nhà cung cấp dịch vụ Internet) là công ty kéo đường truyền tới nhà bạn và nối nó vào Internet ([NW1](/bai/lan-wan-internet)).

| ISP làm gì | Giải thích |
|---|---|
| Kéo đường truyền | Thường là cáp quang tới thiết bị ở nhà |
| Cấp địa chỉ phía WAN cho router | Có thể là IP public, hoặc địa chỉ sau NAT của nhà mạng (CGNAT, dải `100.64.0.0/10`, [NW12](/bai/dns-nat)) |
| Định tuyến | Mạng của ISP nối với mạng của các ISP khác, các trung tâm dữ liệu; gói tin của bạn đi qua đó để tới máy chủ |
| Máy chủ DNS | ISP thường có máy chủ DNS riêng, router nhà hỏi tiếp lên đó |

`traceroute` cho thấy gói tin đi qua router nhà rồi tới các router của ISP ([NW1](/bai/lan-wan-internet), [MR24](/bai/kiem-tra-mang)).

## 6. Google Server (note)

"Google Server" trong sơ đồ là **máy chủ** (server) phía cuối đường: máy chạy chương trình trả lời yêu cầu ([NW3](/bai/client-server)). Một dịch vụ lớn không chạy trên một máy mà trên rất nhiều máy, đặt ở nhiều nơi. Đường đi của một lần mở trang:

| Bước | Chuyện gì xảy ra | Học ở |
|---|---|---|
| 1 | Máy hỏi DNS: tên miền là IP nào | [NW12](/bai/dns-nat) |
| 2 | IP đó ở mạng khác → gửi cho default gateway (router nhà) | [NW9](/bai/default-gateway) |
| 3 | Router NAT đổi IP nguồn, gửi lên ISP | [NW12](/bai/dns-nat) |
| 4 | Các router trên Internet chuyển tiếp từng chặng tới mạng có máy chủ | [NW1](/bai/lan-wan-internet) |
| 5 | Máy chủ nhận yêu cầu ở cổng 443, trả lời bằng HTTPS | [NW10](/bai/port-tcp-udp), [NW13](/bai/http-https-ssh) |
| 6 | Câu trả lời đi ngược lại: Internet → ISP → router (NAT đổi ngược) → laptop | [NW12](/bai/dns-nat) |

## 7. Vì sao chia nhỏ gói tin lại nhanh hơn (note)

Chia nhỏ **không** làm tín hiệu chạy nhanh hơn trong dây. Nó làm **cả quá trình** nhanh và bền hơn ([NW2](/bai/goi-tin)):

| Lý do | Giải thích |
|---|---|
| Các chặng chạy song song | Router nhận xong gói nào chuyển tiếp ngay gói đó, trong khi gói sau đang tới. Gửi cả khối thì mỗi router phải nhận đủ cả khối rồi mới chuyển |
| Mất thì gửi lại phần nhỏ | Hỏng một gói 1448 byte chỉ gửi lại gói đó, không phải cả file |
| Dùng chung đường | Gói của nhiều máy, nhiều ứng dụng xen kẽ nhau; không ai phải chờ một người tải xong file lớn |
| Giới hạn MTU | Card và đường truyền chỉ nhận gói tới 1500 byte |

Tính tay trong [NW2](/bai/goi-tin): file 10 MB (80 Mbit) qua 3 đoạn đường, mỗi đoạn 100 Mbit/s. Gửi cả khối: mỗi đoạn 0,8 giây, đoạn sau chờ đoạn trước, tổng khoảng **2,4 giây**. Chia gói: ba đoạn chạy cùng lúc, tổng khoảng **0,8 giây**. Cái giá là header: trên mạng thử, tải 10 MB tốn thêm khoảng 4,5% cho header.

## 8. Switch chuyển khung theo MAC thế nào (note)

Switch giữ một **bảng MAC**: MAC nào nằm ở cổng nào. Bảng tự **học**: mỗi khung đi vào, switch ghi "MAC nguồn này ở cổng này". Khung tới một MAC đã biết thì chỉ gửi ra đúng cổng đó; MAC chưa biết hoặc broadcast thì gửi ra mọi cổng. Trên mạng thử, xem bảng đã học của switch ảo bằng `bridge fdb show` ([NW4](/bai/thiet-bi-mang)).

## 9. Địa chỉ MAC (link/ether) (note)

Dòng `link/ether xx:xx:xx:xx:xx:xx` trong `ip a` là **địa chỉ MAC** của card: 48 bit, viết thành 6 cặp số hệ 16 ([NW4](/bai/thiet-bi-mang)).

| Đặc điểm | Giải thích |
|---|---|
| Ai đặt | Hãng sản xuất ghi sẵn vào card. 3 byte đầu (OUI) là mã của hãng, do IEEE cấp |
| Đổi được không | Được: card ảo, máy ảo, Wi-Fi bật "MAC ngẫu nhiên" đều dùng MAC tự đặt. Chữ số thứ hai là 2, 6, A hoặc E nghĩa là MAC **tự đặt** (locally administered), không phải của hãng |
| Dùng ở đâu | Chỉ trong **một LAN**: switch dựa vào nó, ARP đổi IP ra nó ([NW11](/bai/arp-dhcp)) |

| | MAC | IP |
|---|---|---|
| Tầng | 2 (Data Link) | 3 (Network) |
| Phạm vi | Trong một LAN | Qua nhiều mạng, toàn Internet |
| Đổi khi chuyển mạng | Không | Có: sang mạng khác là IP khác |
| Gói đi qua router | MAC đổi ở mỗi chặng | IP nguồn, đích giữ nguyên (trừ khi NAT) |

## 10. Card mạng (Network Interface) (note)

**Card mạng** (network interface) là điểm máy nối vào một mạng: có thể là phần cứng thật (card Wi-Fi, cổng Ethernet) hoặc **ảo** (do phần mềm tạo). IP và MAC được gán cho **card**, không phải cho cả máy ([NW4](/bai/thiet-bi-mang)). Bốn card trên laptop ở câu 2:

| Card | Thật hay ảo | Là gì |
|---|---|---|
| `lo` | Ảo | Loopback: trỏ về chính máy, `127.0.0.1` |
| `wlp1s0` | Thật | Card Wi-Fi. Tên đọc là: `wl` = mạng không dây, `p1s0` = vị trí trên bus PCI (bus 1, khe 0). Card cắm dây thường bắt đầu bằng `en` |
| `virbr0` | Ảo | Switch ảo do libvirt tạo cho máy ảo; `DOWN` vì chưa có máy ảo nào bật |
| `docker0` | Ảo | Switch ảo Docker tạo cho các container |

Các chữ trong dấu `< >` của `ip a`, như `BROADCAST,MULTICAST,UP,LOWER_UP`: `UP` là card đã bật, `LOWER_UP` là có tín hiệu thật ở tầng dưới (cáp cắm, Wi-Fi đã nối), `NO-CARRIER` là chưa có tín hiệu ([NW4](/bai/thiet-bi-mang)).

## 11. Cổng và SSH ở cổng 22 (note)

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

## 12. NAT liên quan gì đến chuyện ít IP (note)

| Bước suy luận | Giải thích |
|---|---|
| IPv4 có hạn | 32 bit = 4.294.967.296 địa chỉ, ít hơn số dân thế giới, chưa kể mỗi người nhiều thiết bị |
| Đã hết | Ngày 3/2/2011, IANA phát nốt những khối `/8` cuối cùng; kho IPv4 chưa cấp cạn từ đó |
| Nên trong nhà dùng IP private | `192.168.x.x`... nhà nào cũng dùng lại được, không tốn địa chỉ public |
| Nhưng IP private không đi được trên Internet | Router trên Internet không chuyển gói mang địa chỉ private (RFC 1918) |
| Nên cần NAT | Router nhà thay IP nguồn private bằng IP của mình khi gói đi ra, ghi nhớ để đổi ngược gói trả về |
| Nhiều máy dùng chung một IP | Router phân biệt các kết nối bằng **cổng**, đổi cổng nếu trùng |

Trên mạng thử ([NW12](/bai/dns-nat)): A và B cùng dùng cổng nguồn 40000 tới cùng máy chủ; ra ngoài cả hai đều mang IP `203.0.113.2` của router, router giữ cổng 40000 cho A và đổi cổng của B thành `11422`. Cách giải quyết tận gốc chuyện thiếu địa chỉ là IPv6.

## 13. CERT (chứng chỉ) là gì (note)

**Chứng chỉ số** là "thẻ căn cước" của một máy chủ HTTPS ([NW13](/bai/http-https-ssh)): ghi **tên miền**, **khoá công khai** của máy chủ, **ai cấp** (CA), **hạn dùng**, và **chữ ký số** của CA. Trình duyệt chỉ tin khi: đúng tên miền, còn hạn, và chữ ký lần được về một CA gốc có sẵn trong máy (`/etc/ssl/certs`). Xem chứng chỉ của một trang:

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

## 14. TCP và UDP, ARP và DHCP: tóm tắt nhanh

| Giao thức | Một câu | Học ở |
|---|---|---|
| TCP | Bắt tay ba bước (SYN, SYN-ACK, ACK) rồi mới gửi; đánh số, xác nhận, gửi lại phần mất. Web, SSH, tải file | [NW10](/bai/port-tcp-udp) |
| UDP | Gửi luôn, không bắt tay, không gửi lại. DNS, DHCP, gọi video, HTTP/3 | [NW10](/bai/port-tcp-udp) |
| ARP | Hỏi cả LAN "IP này là MAC nào" bằng broadcast; kết quả xem bằng `ip neigh` | [NW11](/bai/arp-dhcp) |
| DHCP | Cấp tự động IP, mask, gateway, DNS qua 4 bước Discover, Offer, Request, Ack, cổng UDP 67/68 | [NW11](/bai/arp-dhcp) |

## Học kỹ hay biết qua

| Học kỹ: gặp hằng ngày | Biết qua: đủ để hiểu khi gặp |
|---|---|
| Vì sao có hai mô hình, bảng 7 tầng OSI ↔ 4 tầng TCP/IP (câu 1) | Lịch sử ARPANET, ISO 7498, mô hình 5 tầng (câu 1) |
| IP là gì, IP gắn với card, private và public (câu 2) | Các dải đặc biệt 169.254, 100.64; IPv6 (câu 2) |
| Mask, CIDR, địa chỉ mạng, broadcast, số máy, AND, bước nhảy, chia subnet (câu 3) | VLSM, `/31`, `/32` (câu 3) |
| Cùng subnet gửi thẳng, khác subnet qua gateway (câu 3) | Các phần bên trong router Wi-Fi, vai trò ISP (câu 4, 5) |
| Đọc `ip a`, `ss -tulnp`, cổng 22/53/80/443 (câu 10, 11) | Cách switch học MAC, OUI (câu 8, 9) |
| Vì sao có NAT, NAT đổi gì (câu 12) | Chuỗi CA, chứng chỉ ký chéo (câu 13) |
| Chứng chỉ chứa gì, vì sao bị từ chối (câu 13) | Chi tiết bắt tay TLS (câu 13) |

## Nguồn chính thức

Các câu trả lời trên đối chiếu với tài liệu gốc sau (tiếng Anh); mỗi bài Networking có danh sách nguồn chi tiết ở cuối bài:

- [ITU-T X.200 (1994)](https://www.itu.int/rec/T-REC-X.200-199407-I/en): mô hình tham chiếu OSI 7 tầng.
- [RFC 1085, mục tham khảo](https://www.rfc-editor.org/rfc/rfc1085.html): ISO 7498 (mô hình OSI) ban hành tháng 10/1984.
- [RFC 1122](https://www.rfc-editor.org/rfc/rfc1122.html): 4 tầng TCP/IP; máy gửi thẳng trong mạng mình, gửi qua gateway khi đích ở mạng khác.
- [RFC 801](https://www.rfc-editor.org/rfc/rfc801.html): ARPANET chuyển sang TCP/IP, mốc 1/1/1983.
- [Internet Society: A Brief History of the Internet](https://www.internetsociety.org/internet/history-internet/brief-history-internet/): lịch sử TCP/IP.
- [RFC 791](https://www.rfc-editor.org/rfc/rfc791.html): IPv4 32 bit.
- [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.html): địa chỉ private.
- [IANA: IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry/): các dải đặc biệt.
- [RFC 950](https://www.rfc-editor.org/rfc/rfc950.html): subnet và subnet mask.
- [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632.html): CIDR.
- [RFC 3021](https://www.rfc-editor.org/rfc/rfc3021.html): subnet /31.
- [RFC 7042, mục 2.1](https://www.rfc-editor.org/rfc/rfc7042.html): MAC, OUI, bit Local.
- [RFC 6335](https://www.rfc-editor.org/rfc/rfc6335.html): các dải cổng.
- [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html): TCP.
- [nginx: listen](https://nginx.org/en/docs/http/ngx_http_core_module.html#listen): backlog 511, ipv6only.
- [NRO: Free Pool of IPv4 Address Space Depleted](https://www.nro.net/ipv4-free-pool-depleted/): kho IPv4 cạn ngày 3/2/2011.
- [RFC 3022](https://www.rfc-editor.org/rfc/rfc3022.html): NAT và NAPT.
- [RFC 6598](https://www.rfc-editor.org/rfc/rfc6598.html): dải CGNAT 100.64.0.0/10.
- [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280.html): chứng chỉ X.509.
- [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html): TLS 1.3.
