---
summary: Địa chỉ IP là gì và để làm gì; IPv4 gồm 32 bit, 4 số từ 0 đến 255; đổi qua lại giữa số thập phân và nhị phân bằng tay và bằng bc; IP riêng và IP công cộng, vì sao phải có IP riêng; các dải đặc biệt (127, 169.254, 100.64, 0.0.0.0); lớp A, B, C ngày xưa; IP tĩnh và IP động; IPv6 cơ bản.
minutes: 45
commands: [ip -4 -br a, hostname -I, bc, ipcalc]
quiz:
  - q: "Địa chỉ IPv4 dài bao nhiêu bit, viết thế nào?"
    options: ["48 bit, 6 cặp số hexa", "32 bit, 4 số thập phân từ 0 đến 255 cách nhau bằng dấu chấm", "128 bit, 8 nhóm hexa", "16 bit, 2 số"]
    answer: 1
    explain: "IPv4 = 32 bit, chia 4 nhóm 8 bit (octet). Mỗi nhóm 8 bit có giá trị từ 0 (00000000) tới 255 (11111111)."
  - q: "Số 168 viết ở hệ nhị phân 8 bit là gì?"
    options: ["10101000", "11000000", "10100100", "00010101"]
    answer: 0
    explain: "168 = 128 + 32 + 8. Bật các bit 128, 32, 8: 1 0 1 0 1 0 0 0."
  - q: "Địa chỉ nào là IP riêng (private)?"
    options: ["8.8.8.8", "172.16.50.194", "172.32.0.1", "203.0.113.80"]
    answer: 1
    explain: "Ba dải riêng là 10.0.0.0/8, 172.16.0.0/12 (172.16.0.0 tới 172.31.255.255) và 192.168.0.0/16. 172.32.0.1 nằm ngoài dải 172.16–172.31."
  - q: "Máy tự có địa chỉ 169.254.x.x thì thường nghĩa là gì?"
    options: ["Máy đã ra Internet", "Máy không xin được IP từ DHCP nên tự đặt địa chỉ tạm, chỉ dùng trong LAN", "Đây là IP công cộng", "Đây là địa chỉ loopback"]
    answer: 1
    explain: "169.254.0.0/16 là dải tự gán (link-local, APIPA). Thấy nó là dấu hiệu máy không nhận được IP từ DHCP."
  - q: "Vì sao cần IP riêng?"
    options: ["Vì IP riêng nhanh hơn", "Vì IPv4 chỉ có khoảng 4,3 tỷ địa chỉ, không đủ cho mọi thiết bị; mạng nội bộ dùng lại dải riêng rồi ra Internet qua NAT", "Vì IP công cộng không an toàn", "Vì IP riêng miễn phí còn IP công cộng phải trả tiền"]
    answer: 1
    explain: "2^32 ≈ 4,3 tỷ địa chỉ, ít hơn số thiết bị trên thế giới. Mỗi nhà, mỗi công ty dùng lại cùng các dải riêng, và đi ra Internet bằng chung một IP công cộng nhờ NAT."
---

Các bài trước đã gặp địa chỉ IP rất nhiều lần: `192.168.1.10`, `203.0.113.80`. Bài này giải thích kỹ **IP là gì**, đọc nó thế nào ở dạng nhị phân, và các loại địa chỉ IP. Đây là nền để học subnet ở [NW7](/bai/subnet-mask-cidr) và [NW8](/bai/chia-subnet).

> Kết quả chạy trên máy A của mạng thử ở [NW1](/bai/lan-wan-internet).

## IP là gì

**Địa chỉ IP** (Internet Protocol address) là **địa chỉ của một card mạng** trong mạng, dùng ở tầng 3 (tầng Network của OSI, tầng Internet của TCP/IP, [NW5](/bai/mo-hinh-osi-tcp-ip)). Mỗi gói tin đều ghi **IP nguồn** (ai gửi) và **IP đích** (gửi cho ai). Router đọc IP đích để chuyển gói đi đúng hướng.

IP giống **địa chỉ nhà**: có phần chỉ khu vực (tỉnh, phường, đường) và phần chỉ căn nhà cụ thể (số nhà). Bưu cục chỉ nhìn phần khu vực để chuyển thư đi; tới đúng con đường rồi mới nhìn số nhà. IP cũng có hai phần như vậy:

| Phần | Giống | Nghĩa |
|---|---|---|
| **Phần mạng** (Network ID) | Tên đường | Máy thuộc mạng nào. Các máy cùng LAN có phần này giống nhau |
| **Phần máy** (Host ID) | Số nhà | Máy nào trong mạng đó |

Ranh giới giữa hai phần do **subnet mask** quyết định, học ở [NW7](/bai/subnet-mask-cidr).

| So với | Khác nhau |
|---|---|
| Địa chỉ MAC ([NW4](/bai/thiet-bi-mang)) | MAC gắn với card, chỉ dùng trong một LAN. IP đổi theo mạng đang nối, dùng được xuyên qua nhiều mạng |
| Tên miền ([NW12](/bai/dns-nat)) | Tên miền như `google.com` để người dễ nhớ. Máy tính kết nối bằng IP; DNS đổi tên ra IP |
| Cổng ([NW10](/bai/port-tcp-udp)) | IP chỉ tới **máy**, cổng chỉ tới **chương trình** trên máy đó |

Xem IP của máy:

```bash
ip -4 -br a
hostname -I
```

| Phần | Ý nghĩa |
|---|---|
| `ip -4 -br a` | Liệt kê card và địa chỉ IPv4, mỗi card một dòng ([NW4](/bai/thiet-bi-mang)) |
| `hostname -I` | In mọi địa chỉ IP của máy (trừ loopback) trên một dòng. `-I` là chữ i hoa |

```text
lo               UNKNOWN        127.0.0.1/8
eth0@if6         UP             192.168.1.10/24
192.168.1.10
```

## IPv4: 32 bit, 4 số từ 0 đến 255

Địa chỉ **IPv4** là một số dài **32 bit** (32 chữ số 0 hoặc 1). Viết cả 32 chữ số thì khó đọc, nên người ta chia thành **4 nhóm 8 bit** (mỗi nhóm gọi là một **octet**, hay một byte), đổi mỗi nhóm sang số thập phân, rồi nối bằng dấu chấm:

```minhhoa
    192   .   168   .    1    .   10        ← cách người đọc
 11000000 . 10101000 . 00000001 . 00001010  ← cách máy lưu (32 bit)
 └ octet 1┘ └ octet 2┘ └ octet 3┘ └ octet 4┘
```

Một nhóm 8 bit nhỏ nhất là `00000000` = **0**, lớn nhất là `11111111` = **255**. Vì vậy mỗi số trong IPv4 chỉ từ **0 đến 255**; `192.168.1.256` là địa chỉ sai.

Cả không gian IPv4 có 2^32 địa chỉ:

```bash
echo "2^32" | bc
```

| Phần | Ý nghĩa |
|---|---|
| `echo "2^32"` | In phép tính 2 mũ 32 |
| `\|` | Chuyển sang lệnh sau ([Bài 13](/bai/chuyen-huong-va-pipe)) |
| `bc` | Máy tính dòng lệnh ([MR10](/bai/bash-tinh-toan-tham-so)) |

```text
4294967296
```

Khoảng **4,3 tỷ** địa chỉ. Nghe nhiều nhưng ít hơn số người và số thiết bị trên thế giới. Đây là lý do có IP riêng và NAT, nói ở dưới.

### Đổi thập phân sang nhị phân

8 bit trong một octet có **giá trị** từ trái sang phải là:

| Bit thứ | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 |
|---|---|---|---|---|---|---|---|---|
| Giá trị | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |

Đổi một số sang nhị phân: đi từ trái sang phải, **lấy được giá trị nào thì bật bit đó (ghi 1) và trừ đi**, không lấy được thì ghi 0.

Ví dụ đổi **168**:

| Giá trị | 128 | 64 | 32 | 16 | 8 | 4 | 2 | 1 |
|---|---|---|---|---|---|---|---|---|
| Còn lại trước khi xét | 168 | 40 | 40 | 8 | 8 | 0 | 0 | 0 |
| Lấy được không? | có, còn 40 | không | có, còn 8 | không | có, còn 0 | không | không | không |
| Bit | **1** | **0** | **1** | **0** | **1** | **0** | **0** | **0** |

168 = 128 + 32 + 8 → `10101000`.

Đổi ngược nhị phân sang thập phân: **cộng giá trị của các bit bằng 1**. `11000000` = 128 + 64 = **192**.

Kiểm tra bằng `bc`:

```bash
echo "obase=2; 168" | bc
echo "ibase=2; 10101000" | bc
```

| Phần | Ý nghĩa |
|---|---|
| `obase=2` | In kết quả ở hệ cơ số 2 (**o**utput **base**) |
| `ibase=2` | Hiểu số nhập vào là hệ cơ số 2 (**i**nput **base**) |
| `;` | Ngăn hai câu lệnh của `bc` trên cùng một dòng |

```text
10101000
168
```

Bốn số của `192.168.1.10`:

| Số | Tách thành | Nhị phân 8 bit |
|---|---|---|
| 192 | 128 + 64 | `11000000` |
| 168 | 128 + 32 + 8 | `10101000` |
| 1 | 1 | `00000001` |
| 10 | 8 + 2 | `00001010` |

`bc` in `1` và `1010` (không có số 0 ở đầu); trong IP luôn viết đủ 8 bit, thêm số 0 bên trái cho đủ.

Lệnh `ipcalc` (cài bằng `sudo apt install ipcalc`, [MR23](/bai/mang-can-ban)) in sẵn dạng nhị phân:

```bash
ipcalc -n 192.168.1.10
```

| Phần | Ý nghĩa |
|---|---|
| `ipcalc` | Máy tính địa chỉ IP: in địa chỉ, mạng, dải máy, ở cả dạng nhị phân |
| `-n` | Không tô màu kết quả |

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

Dòng `Address` khớp đúng bảng tính tay ở trên. Các dòng còn lại (Netmask, Network, Broadcast…) học ở [NW7](/bai/subnet-mask-cidr). Không ghi mask thì `ipcalc` tự coi là `/24`.

## IP riêng và IP công cộng

| | IP công cộng (public) | IP riêng (private) |
|---|---|---|
| Dùng ở đâu | Trên Internet | Trong mạng nội bộ: nhà, văn phòng, trường |
| Trùng nhau được không | Không: mỗi địa chỉ chỉ thuộc một nơi trên cả thế giới | Được: nhà nào cũng có thể dùng `192.168.1.x` |
| Ai cấp | Các tổ chức quản lý địa chỉ cấp cho nhà mạng, nhà mạng cấp cho khách | Tự đặt, hoặc router cấp bằng DHCP |
| Đi thẳng ra Internet | Được | Không: router trên Internet không chuyển gói tới IP riêng (nhà nào cũng có, biết chuyển về nhà nào?). Phải qua **NAT** ([NW12](/bai/dns-nat)) |
| Ví dụ | `8.8.8.8` (DNS của Google) | `192.168.0.108` (laptop ở nhà), `10.0.2.15` |

Ba dải **IP riêng** (theo chuẩn RFC 1918), cần thuộc:

| Dải | Từ … đến | Hay gặp ở |
|---|---|---|
| `10.0.0.0/8` | `10.0.0.0` – `10.255.255.255` | Công ty lớn, mạng trên đám mây |
| `172.16.0.0/12` | `172.16.0.0` – `172.31.255.255` | Văn phòng, mạng của Docker (`172.17.0.1` ở [NW4](/bai/thiet-bi-mang)) |
| `192.168.0.0/16` | `192.168.0.0` – `192.168.255.255` | Mạng gia đình |

Bẫy hay gặp: `172.16.x.x` tới `172.31.x.x` mới là riêng. `172.32.0.1` hay `172.15.0.1` là IP công cộng.

**Vì sao phải có IP riêng?** Vì IPv4 chỉ có khoảng 4,3 tỷ địa chỉ. Ngày 3/2/2011, tổ chức IANA đã phát hết kho địa chỉ IPv4 còn lại cho các tổ chức quản lý địa chỉ ở từng khu vực. Cách xoay xở: trong mỗi nhà, mỗi công ty, các máy dùng **IP riêng** (dùng lại được ở khắp nơi), còn cả mạng ra Internet bằng **chung một IP công cộng** của router nhờ NAT. Về lâu dài, cách giải quyết tận gốc là IPv6 (cuối bài).

## Các địa chỉ đặc biệt

| Địa chỉ, dải | Dùng cho |
|---|---|
| `127.0.0.0/8`, thường dùng `127.0.0.1` | **Loopback**: chính máy này (`localhost`). Gói gửi tới đây không ra khỏi máy |
| `0.0.0.0` | Khi một server chờ kết nối: "mọi địa chỉ của máy" ([NW3](/bai/client-server)). Khi máy chưa có IP: "chưa có địa chỉ" (gặp trong DHCP, [NW11](/bai/arp-dhcp)) |
| `255.255.255.255` | Gửi cho **mọi máy** trong LAN đang đứng (broadcast) |
| `169.254.0.0/16` | Máy **tự gán** khi không xin được IP từ DHCP. Chỉ nói chuyện được trong LAN. Thấy địa chỉ này là mạng có vấn đề |
| `100.64.0.0/10` | Nhà mạng dùng cho NAT nhiều tầng (CGNAT, [NW12](/bai/dns-nat)) |
| `203.0.113.0/24`, `198.51.100.0/24`, `192.0.2.0/24` | Dành riêng để viết tài liệu, ví dụ. Mạng thử của bài này dùng `203.0.113.0/24` |
| `224.0.0.0/4` | Multicast: gửi cho một nhóm máy |

Kiểm tra bằng `ipcalc`: dòng cuối cho biết loại địa chỉ.

```bash
ipcalc -n 169.254.10.20 | grep Hosts/Net
```

| Phần | Ý nghĩa |
|---|---|
| `grep Hosts/Net` | Chỉ giữ dòng có chữ `Hosts/Net`, là dòng ghi loại địa chỉ ([Bài 14](/bai/lenh-grep)) |

Chạy với nhiều địa chỉ, dòng đó in ra:

| Địa chỉ | `ipcalc` ghi | Nghĩa |
|---|---|---|
| `192.168.1.10` | `Class C, Private Internet` | IP riêng |
| `172.16.50.194` | `Class B, Private Internet` | IP riêng |
| `10.1.2.3` | `Class A, Private Internet` | IP riêng |
| `8.8.8.8` | `Class A` | IP công cộng |
| `127.0.0.1` | `Class A, Loopback` | Loopback |
| `169.254.10.20` | `Class B, APIPA` | Tự gán khi không có DHCP |

Bản `ipcalc` trên Ubuntu khá cũ nên không nhận ra dải `100.64.0.0/10` hay dải tài liệu `203.0.113.0/24`; với chúng nó chỉ ghi lớp.

### Lớp A, B, C là gì

Trước năm 1993, IPv4 chia theo **lớp** (class): nhìn số đầu tiên là biết phần mạng dài bao nhiêu.

| Lớp | Số đầu | Phần mạng mặc định | Mỗi mạng có |
|---|---|---|---|
| A | 1 – 126 | 8 bit đầu (`/8`) | khoảng 16,7 triệu địa chỉ |
| B | 128 – 191 | 16 bit đầu (`/16`) | 65.536 địa chỉ |
| C | 192 – 223 | 24 bit đầu (`/24`) | 256 địa chỉ |
| D | 224 – 239 | | Multicast |
| E | 240 – 255 | | Để dành |

Chia theo lớp rất phí: công ty cần 300 địa chỉ thì lớp C (256) không đủ, phải lấy cả lớp B (65.536). Năm 1993 người ta chuyển sang **CIDR**: độ dài phần mạng ghi rõ bằng `/số`, không phụ thuộc lớp ([NW7](/bai/subnet-mask-cidr)). Ngày nay "lớp" chỉ còn là tên gọi cũ, như chữ `Class C` mà `ipcalc` in ra.

## IP tĩnh và IP động

| | IP tĩnh (static) | IP động (dynamic) |
|---|---|---|
| Ai đặt | Người quản trị đặt tay ([Bài 34](/bai/cau-hinh-dia-chi-ip)) | Máy chủ DHCP cấp tự động ([NW11](/bai/arp-dhcp)) |
| Có đổi không | Không đổi | Có thể đổi mỗi lần kết nối lại |
| Dùng cho | Máy chủ, router, máy in: máy khác cần tìm thấy ở một địa chỉ cố định | Laptop, điện thoại |

## IPv6

**IPv6** dùng **128 bit**, viết thành 8 nhóm số hệ 16 (hexa), mỗi nhóm 16 bit. Số địa chỉ là 2^128, khoảng 3,4 × 10^38, đủ cho mọi thiết bị.

Địa chỉ IPv6 của máy A trong `ip a` ([NW4](/bai/thiet-bi-mang)): `fe80::5050:65ff:fe7f:5fcc/64`

| Phần | Nghĩa |
|---|---|
| `fe80::` | Đầu `fe80` là địa chỉ **link-local**: mọi card IPv6 tự sinh, chỉ dùng trong LAN |
| `::` | Viết gọn một dãy các nhóm toàn số 0. Đầy đủ là `fe80:0000:0000:0000:5050:65ff:fe7f:5fcc` |
| `/64` | 64 bit đầu là phần mạng |

Cách viết gọn và các loại địa chỉ IPv6 học thêm ở [MR23](/bai/mang-can-ban).

```nho
IP → địa chỉ của card mạng, dùng để chuyển gói qua các mạng (tầng 3)
IPv4 → 32 bit, 4 octet, mỗi số 0–255
đổi sang nhị phân → giá trị 128 64 32 16 8 4 2 1, lấy được thì ghi 1
IP riêng → 10/8, 172.16/12, 192.168/16; ra Internet qua NAT
169.254.x.x → không xin được IP từ DHCP
ipcalc -n IP → xem địa chỉ ở dạng nhị phân và loại địa chỉ
```

## Thực hành

1. Đổi sang nhị phân 8 bit bằng tay, rồi kiểm tra bằng `bc`: 172, 16, 50, 194.

   <details>
   <summary>Xem đáp án</summary>

   | Số | Tách | Nhị phân |
   |---|---|---|
   | 172 | 128 + 32 + 8 + 4 | `10101100` |
   | 16 | 16 | `00010000` |
   | 50 | 32 + 16 + 2 | `00110010` |
   | 194 | 128 + 64 + 2 | `11000010` |

   Kiểm tra: `echo "obase=2; 172" | bc` in `10101100`.

   </details>

2. Địa chỉ nào sai, vì sao: `192.168.1.300`, `10.0.0.255`, `256.1.1.1`, `172.16.0.0`?

   <details>
   <summary>Xem đáp án</summary>

   `192.168.1.300` và `256.1.1.1` sai vì có số lớn hơn 255. `10.0.0.255` và `172.16.0.0` viết đúng; còn gán cho máy được hay không thì tuỳ subnet ([NW7](/bai/subnet-mask-cidr)).

   </details>

3. Phân loại riêng hay công cộng: `10.20.30.40`, `172.31.255.1`, `172.32.0.1`, `192.168.100.5`, `1.1.1.1`.

   <details>
   <summary>Xem đáp án</summary>

   Riêng: `10.20.30.40`, `172.31.255.1`, `192.168.100.5`. Công cộng: `172.32.0.1` (ngoài dải 172.16–172.31), `1.1.1.1`.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Địa chỉ IP | Địa chỉ của card mạng ở tầng 3; gồm phần mạng và phần máy |
| IPv4 | 32 bit = 4 octet, mỗi số 0–255, khoảng 4,3 tỷ địa chỉ |
| Nhị phân | 128 64 32 16 8 4 2 1; `echo "obase=2; 168" \| bc` |
| IP riêng | `10/8`, `172.16/12`, `192.168/16`; không đi thẳng ra Internet |
| Đặc biệt | `127.0.0.1` loopback, `169.254.x.x` thiếu DHCP, `0.0.0.0` mọi địa chỉ |
| Lớp A, B, C | Cách chia cũ trước 1993, nay thay bằng CIDR |
| IPv6 | 128 bit, hexa, `::` thay dãy số 0, `fe80::` là link-local |

**Học kỹ:** IP là gì, IPv4 32 bit, đổi số 0–255 sang nhị phân, IP private và public, các địa chỉ đặc biệt `127.0.0.1`, `169.254.x.x`, `0.0.0.0`.

**Biết qua:** lớp A–E, chi tiết IPv6, các dải đặc biệt hiếm gặp.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 791](https://www.rfc-editor.org/rfc/rfc791.html): chuẩn IPv4, địa chỉ 32 bit.
- [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.html): ba dải địa chỉ private.
- [IANA: IPv4 Special-Purpose Address Registry](https://www.iana.org/assignments/iana-ipv4-special-registry/): các dải đặc biệt (127/8, 169.254/16, 100.64/10…).
- [IANA: IPv4 Address Space Registry](https://www.iana.org/assignments/ipv4-address-space/): năm khối /8 cuối cùng cấp tháng 2/2011.
- [NRO: Free Pool of IPv4 Address Space Depleted](https://www.nro.net/ipv4-free-pool-depleted/): kho IPv4 của IANA cạn ngày 3/2/2011.
- [RFC 8200](https://www.rfc-editor.org/rfc/rfc8200.html): IPv6, địa chỉ 128 bit.
- [ipcalc(1)](https://manpages.ubuntu.com/manpages/noble/man1/ipcalc.1.html): lệnh `ipcalc`.
