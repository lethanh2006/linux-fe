---
summary: Chia một mạng lớn thành nhiều subnet nhỏ - vì sao phải chia; mượn bit từ phần máy; chia theo số mạng cần có và theo số máy mỗi mạng cần; năm bước lập bảng subnet (địa chỉ mạng, máy đầu, máy cuối, broadcast); làm kỹ ví dụ /24 thành 4 mạng /26, /24 thành 8 mạng /27, /22 thành 4 mạng /24; chia mạng khác cỡ (VLSM); kiểm tra bằng ipcalc.
minutes: 50
commands: [ipcalc 192.168.1.0/24 26, ipcalc -s, ipcalc -b]
quiz:
  - q: "Chia 192.168.1.0/24 thành 4 subnet bằng nhau thì mỗi subnet là /mấy?"
    options: ["/25", "/26", "/27", "/28"]
    answer: 1
    explain: "Cần 4 mạng: mượn 2 bit (2^2 = 4). /24 + 2 = /26, mỗi mạng 64 địa chỉ, 62 máy."
  - q: "Mỗi phòng cần ít nhất 25 máy. Subnet nhỏ nhất đủ dùng là?"
    options: ["/28 (14 máy)", "/27 (30 máy)", "/26 (62 máy)", "/25 (126 máy)"]
    answer: 1
    explain: "Cần 2^h − 2 ≥ 25: h = 5 cho 30 máy. 32 − 5 = /27."
  - q: "Chia 192.168.1.0/24 thành các mạng /26. Subnet thứ ba bắt đầu ở đâu?"
    options: ["192.168.1.64", "192.168.1.128", "192.168.1.192", "192.168.1.3"]
    answer: 1
    explain: "/26 có bước nhảy 64: 0, 64, 128, 192. Subnet thứ ba bắt đầu ở 128."
  - q: "Subnet 192.168.1.64/26 có broadcast và dải máy là gì?"
    options: ["Broadcast .127, máy .65 – .126", "Broadcast .128, máy .64 – .127", "Broadcast .255, máy .65 – .254", "Broadcast .63, máy .1 – .62"]
    answer: 0
    explain: "Khối 64–127. Địa chỉ mạng .64, broadcast .127, máy từ .65 tới .126."
  - q: "Khi chia mạng khác cỡ (VLSM), nên cấp subnet nào trước?"
    options: ["Subnet nhỏ nhất", "Subnet lớn nhất", "Theo thứ tự chữ cái tên phòng", "Không quan trọng"]
    answer: 1
    explain: "Cấp subnet lớn trước để mỗi subnet đều bắt đầu đúng ở bội số bước nhảy của nó, không bị chồng lên nhau và không để lại lỗ khó dùng."
---

Bài [NW7](/bai/subnet-mask-cidr) đã tính được một địa chỉ IP thuộc subnet nào. Bài này làm việc ngược lại: có **một mạng lớn**, chia nó thành **nhiều subnet nhỏ**. Việc này gọi là **chia subnet** (subnetting).

> Cần `ipcalc` (`sudo apt install ipcalc`). Kết quả chạy trên Ubuntu 24.04, `ipcalc` bản 0.51.

## Vì sao phải chia subnet

Ví dụ một công ty được cấp mạng `192.168.1.0/24` (254 máy). Nếu để tất cả chung một mạng:

| Vấn đề khi để chung | Chia subnet thì |
|---|---|
| Máy kế toán, máy kỹ thuật, Wi-Fi khách nói chuyện thẳng với nhau | Mỗi nhóm một subnet; muốn sang nhóm khác phải qua router, đặt được **tường lửa** ở đó ([NW4](/bai/thiet-bi-mang)) |
| Gói broadcast (như câu hỏi ARP, [NW11](/bai/arp-dhcp)) đi tới **mọi** máy | Broadcast chỉ đi trong subnet của nó: ít máy bị làm phiền hơn |
| Khó biết máy nào thuộc phòng nào | Nhìn địa chỉ là biết: `.0–.63` là kế toán, `.64–.127` là kỹ thuật… |
| Phí địa chỉ khi cấp cho những nơi chỉ cần ít máy | Cấp đúng cỡ cần dùng |

## Mượn bit: ý tưởng chính

Một mạng `/24` có 8 bit phần máy. Chia subnet là **lấy bớt vài bit đầu của phần máy chuyển sang phần mạng** (gọi là **mượn bit**). Mượn `k` bit thì:

| | Công thức | Mượn 2 bit từ /24 |
|---|---|---|
| Phần mạng mới | /n + k | /26 |
| Số subnet | 2^k | 2^2 = 4 |
| Bit máy còn lại | 32 − (n + k) | 6 |
| Địa chỉ mỗi subnet | 2^(bit máy) | 2^6 = 64 |
| Máy mỗi subnet | 2^(bit máy) − 2 | 62 |

```minhhoa
Trước:  11000000.10101000.00000001. ________   /24
                                    └ 8 bit máy

Sau:    11000000.10101000.00000001. __ ______  /26
                                    │  └ 6 bit máy
                                    └ 2 bit mượn: 00, 01, 10, 11
                                      = 4 subnet
```

Hai bit mượn có 4 cách đặt: `00`, `01`, `10`, `11`. Mỗi cách là một subnet.

## Năm bước lập bảng subnet

1. **Viết mạng gốc** và số `/n` của nó.
2. **Tìm số bit cần mượn**: theo số mạng cần có, hoặc theo số máy mỗi mạng cần (xem hai kiểu ở dưới).
3. **Tính `/` mới** và **mask mới**.
4. **Tính bước nhảy** = 256 − giá trị mask ở octet bị cắt ([NW7](/bai/subnet-mask-cidr)).
5. **Lập bảng**: mỗi subnet bắt đầu ở bội số của bước nhảy. Với mỗi subnet: địa chỉ mạng, máy đầu (+1), broadcast (subnet kế tiếp − 1), máy cuối (broadcast − 1).

Có hai kiểu đề:

| Đề cho | Tìm | Điều kiện |
|---|---|---|
| Cần **N mạng** | Số bit mượn `k` | 2^k ≥ N |
| Mỗi mạng cần **H máy** | Số bit máy `h` còn lại | 2^h − 2 ≥ H, rồi `/` mới = 32 − h |

## Ví dụ 1: chia 192.168.1.0/24 thành 4 mạng bằng nhau

1. Mạng gốc: `192.168.1.0/24`.
2. Cần 4 mạng: 2^k ≥ 4 → **k = 2**.
3. `/` mới = 24 + 2 = **/26**. Mask: 26 bit 1 = `255.255.255.192`.
4. Octet bị cắt là octet 4, mask 192 → bước nhảy 256 − 192 = **64**.
5. Bảng:

| Subnet | Bit mượn | Địa chỉ mạng | Máy đầu | Máy cuối | Broadcast | Số máy |
|---|---|---|---|---|---|---|
| 1 | `00` | `192.168.1.0/26` | `.1` | `.62` | `.63` | 62 |
| 2 | `01` | `192.168.1.64/26` | `.65` | `.126` | `.127` | 62 |
| 3 | `10` | `192.168.1.128/26` | `.129` | `.190` | `.191` | 62 |
| 4 | `11` | `192.168.1.192/26` | `.193` | `.254` | `.255` | 62 |

Mẹo kiểm tra: broadcast của subnet này luôn đứng ngay trước địa chỉ mạng của subnet sau (63 rồi 64, 127 rồi 128…). Subnet cuối kết thúc đúng ở broadcast của mạng gốc (`.255`).

Kiểm tra bằng `ipcalc`: ghi mạng gốc, rồi ghi mask mới ở sau.

```bash
ipcalc -n 192.168.1.0/24 26
```

| Phần | Ý nghĩa |
|---|---|
| `ipcalc` | Máy tính địa chỉ IP ([NW6](/bai/dia-chi-ip)) |
| `-n` | Không tô màu |
| `192.168.1.0/24` | Mạng gốc |
| `26` | Mask mới: chia mạng gốc thành các subnet `/26` |

```text
Address:   192.168.1.0          11000000.10101000.00000001. 00000000
Netmask:   255.255.255.0 = 24   11111111.11111111.11111111. 00000000
Wildcard:  0.0.0.255            00000000.00000000.00000000. 11111111
=>
Network:   192.168.1.0/24       11000000.10101000.00000001. 00000000
HostMin:   192.168.1.1          11000000.10101000.00000001. 00000001
HostMax:   192.168.1.254        11000000.10101000.00000001. 11111110
Broadcast: 192.168.1.255        11000000.10101000.00000001. 11111111
Hosts/Net: 254                   Class C, Private Internet

Subnets after transition from /24 to /26

Netmask:   255.255.255.192 = 26 11111111.11111111.11111111.11 000000
Wildcard:  0.0.0.63             00000000.00000000.00000000.00 111111

 1.
Network:   192.168.1.0/26       11000000.10101000.00000001.00 000000
HostMin:   192.168.1.1          11000000.10101000.00000001.00 000001
HostMax:   192.168.1.62         11000000.10101000.00000001.00 111110
Broadcast: 192.168.1.63         11000000.10101000.00000001.00 111111
Hosts/Net: 62                    Class C, Private Internet

 2.
Network:   192.168.1.64/26      11000000.10101000.00000001.01 000000
HostMin:   192.168.1.65         11000000.10101000.00000001.01 000001
HostMax:   192.168.1.126        11000000.10101000.00000001.01 111110
Broadcast: 192.168.1.127        11000000.10101000.00000001.01 111111
Hosts/Net: 62                    Class C, Private Internet

 3.
Network:   192.168.1.128/26     11000000.10101000.00000001.10 000000
HostMin:   192.168.1.129        11000000.10101000.00000001.10 000001
HostMax:   192.168.1.190        11000000.10101000.00000001.10 111110
Broadcast: 192.168.1.191        11000000.10101000.00000001.10 111111
Hosts/Net: 62                    Class C, Private Internet

 4.
Network:   192.168.1.192/26     11000000.10101000.00000001.11 000000
HostMin:   192.168.1.193        11000000.10101000.00000001.11 000001
HostMax:   192.168.1.254        11000000.10101000.00000001.11 111110
Broadcast: 192.168.1.255        11000000.10101000.00000001.11 111111
Hosts/Net: 62                    Class C, Private Internet


Subnets:   4
Hosts:     248
```

| Phần kết quả | Nghĩa |
|---|---|
| Khối đầu (trước `Subnets after transition`) | Thông tin mạng gốc `/24` |
| `Subnets after transition from /24 to /26` | Từ đây là các subnet sau khi chia |
| `11111111.11111111.11111111.11 000000` | Hai bit sau dấu chấm cuối là **bit mượn** (in sát phần mạng), sáu bit sau dấu cách là phần máy |
| `00`, `01`, `10`, `11` ở dòng `Network` | Hai bit mượn của từng subnet, khớp cột "Bit mượn" trong bảng tính tay |
| `Subnets: 4` | Có 4 subnet |
| `Hosts: 248` | Tổng số máy của cả 4 subnet: 4 × 62. Ít hơn 254 của mạng gốc vì mỗi subnet mất 2 địa chỉ (mạng và broadcast) |

Cái giá của chia subnet: mỗi subnet mất 2 địa chỉ, nên chia càng nhỏ càng tốn địa chỉ.

## Ví dụ 2: mỗi phòng cần 25 máy

Công ty có `192.168.1.0/24`, mỗi phòng cần **ít nhất 25 máy**. Chia thành các subnet bằng nhau, càng nhiều phòng càng tốt.

1. Mạng gốc `/24`.
2. Tìm bit máy `h`: 2^h − 2 ≥ 25. Thử h = 4: 14, chưa đủ. h = 5: **30**, đủ.
3. `/` mới = 32 − 5 = **/27**, mask `255.255.255.224`. Bit mượn = 27 − 24 = 3, nên có 2^3 = **8 subnet**.
4. Bước nhảy = 256 − 224 = **32**.
5. Bảng: các subnet bắt đầu ở 0, 32, 64, 96, 128, 160, 192, 224.

`ipcalc` có `-b` để bỏ phần nhị phân cho gọn; lọc lấy địa chỉ mạng và broadcast:

```bash
ipcalc -n -b 192.168.1.0/24 27 | grep -E "^(Network|Broadcast|Subnets|Hosts:)"
```

| Phần | Ý nghĩa |
|---|---|
| `-b` | Không in dãy bit (**b**inary) |
| `27` | Chia thành các subnet `/27` |
| `grep -E "^(Network\|Broadcast\|Subnets\|Hosts:)"` | Chỉ giữ dòng bắt đầu bằng một trong các chữ đó ([Bài 15](/bai/bieu-thuc-chinh-quy)) |

```text
Network:   192.168.1.0/24
Broadcast: 192.168.1.255
Subnets after transition from /24 to /27
Network:   192.168.1.0/27
Broadcast: 192.168.1.31
Network:   192.168.1.32/27
Broadcast: 192.168.1.63
Network:   192.168.1.64/27
Broadcast: 192.168.1.95
Network:   192.168.1.96/27
Broadcast: 192.168.1.127
Network:   192.168.1.128/27
Broadcast: 192.168.1.159
Network:   192.168.1.160/27
Broadcast: 192.168.1.191
Network:   192.168.1.192/27
Broadcast: 192.168.1.223
Network:   192.168.1.224/27
Broadcast: 192.168.1.255
Subnets:   8
Hosts:     240
```

8 subnet, mỗi subnet 30 máy (tổng 240). Ví dụ phòng thứ ba nhận `192.168.1.64/27`: máy dùng từ `.65` tới `.94`, broadcast `.95`.

## Ví dụ 3: ranh giới nằm ở octet thứ ba

Chia `172.16.48.0/22` (1022 máy, ví dụ ở [NW7](/bai/subnet-mask-cidr)) thành các subnet `/24`.

1. Mạng gốc `/22`.
2. Mượn 24 − 22 = **2 bit** → **4 subnet**.
3. Mask mới `255.255.255.0`.
4. Octet bị cắt của **mạng gốc** là octet 3 (mask 252): các subnet `/24` lần lượt tăng 1 ở octet 3.
5. Bảng:

```bash
ipcalc -n -b 172.16.48.0/22 24 | grep -E "^(Network|Broadcast|Subnets|Hosts:)"
```

```text
Network:   172.16.48.0/22
Broadcast: 172.16.51.255
Subnets after transition from /22 to /24
Network:   172.16.48.0/24
Broadcast: 172.16.48.255
Network:   172.16.49.0/24
Broadcast: 172.16.49.255
Network:   172.16.50.0/24
Broadcast: 172.16.50.255
Network:   172.16.51.0/24
Broadcast: 172.16.51.255
Subnets:   4
Hosts:     1016
```

| Subnet | Địa chỉ mạng | Dải máy | Broadcast |
|---|---|---|---|
| 1 | `172.16.48.0/24` | `172.16.48.1` – `172.16.48.254` | `172.16.48.255` |
| 2 | `172.16.49.0/24` | `172.16.49.1` – `172.16.49.254` | `172.16.49.255` |
| 3 | `172.16.50.0/24` | `172.16.50.1` – `172.16.50.254` | `172.16.50.255` |
| 4 | `172.16.51.0/24` | `172.16.51.1` – `172.16.51.254` | `172.16.51.255` |

Để ý: trong mạng gốc `/22`, `172.16.48.255` là một máy bình thường; sau khi chia `/24` nó thành **broadcast** của subnet 1. Cùng một địa chỉ, vai trò tuỳ vào mask.

## Chia mạng khác cỡ (VLSM)

Thực tế các phòng cần số máy khác nhau. Chia mỗi subnet một cỡ gọi là **VLSM** (Variable Length Subnet Mask). Quy tắc: **cấp subnet lớn trước**, mỗi subnet bắt đầu ở bội số bước nhảy của chính nó.

Đề: từ `192.168.1.0/24`, cấp cho phòng A 100 máy, phòng B 50 máy, phòng C 20 máy, và một đường nối giữa hai router (2 địa chỉ).

| Nhu cầu | Bit máy h (2^h − 2 ≥ nhu cầu) | Subnet | Cấp |
|---|---|---|---|
| A: 100 máy | 7 (126 máy) | /25 | `192.168.1.0/25` (.0 – .127) |
| B: 50 máy | 6 (62 máy) | /26 | `192.168.1.128/26` (.128 – .191) |
| C: 20 máy | 5 (30 máy) | /27 | `192.168.1.192/27` (.192 – .223) |
| Đường nối: 2 | 2 (2 máy) | /30 | `192.168.1.224/30` (.224 – .227) |

`ipcalc -s` làm đúng việc này: ghi các cỡ cần dùng sau `-s`.

```bash
ipcalc -n -b 192.168.1.0/24 -s 100 50 20 2
```

| Phần | Ý nghĩa |
|---|---|
| `-s 100 50 20 2` | Chia (**s**plit) mạng thành các subnet đủ cho 100, 50, 20 và 2 máy |

Phần cuối kết quả:

```text
4. Requested size: 2 hosts
Netmask:   255.255.255.252 = 30
Network:   192.168.1.224/30
HostMin:   192.168.1.225
HostMax:   192.168.1.226
Broadcast: 192.168.1.227
Hosts/Net: 2                     Class C, Private Internet

Needed size:  228 addresses.
Used network: 192.168.1.0/24
Unused:
192.168.1.228/30
192.168.1.232/29
192.168.1.240/28
```

| Phần | Nghĩa |
|---|---|
| `Requested size: 2 hosts` … `192.168.1.224/30` | Subnet thứ tư, khớp bảng tính tay. Ba subnet trước in phía trên, cũng khớp (`.0/25`, `.128/26`, `.192/27`) |
| `Needed size: 228 addresses` | Tổng địa chỉ đã dùng: 128 + 64 + 32 + 4 |
| `Unused` | Các khối còn trống để cấp sau: `.228/30`, `.232/29`, `.240/28` |

VLSM là phần nâng cao, gặp nhiều khi thiết kế mạng doanh nghiệp. Người mới cần nắm chắc ba ví dụ chia đều ở trên trước.

## Lỗi hay gặp

| Lỗi | Ví dụ | Đúng |
|---|---|---|
| Quên trừ 2 | Nói `/27` có 32 máy | 32 địa chỉ, **30 máy** |
| Subnet không bắt đầu ở bội số bước nhảy | `192.168.1.50/26` là một subnet | Địa chỉ mạng `/26` chỉ là .0, .64, .128, .192. `.50/26` thuộc mạng `.0/26` |
| Hai subnet chồng lên nhau | Cấp `.0/25` rồi lại cấp `.64/26` | `.64/26` nằm trong `.0/25`. Cấp lớn trước, tiếp ngay sau khối đã cấp |
| Gán địa chỉ mạng hoặc broadcast cho máy | Đặt máy là `192.168.1.64` trong `.64/26` | Máy dùng `.65` – `.126` |

```nho
chia subnet → mượn bit phần máy chuyển sang phần mạng
mượn k bit → 2^k subnet; /mới = /cũ + k
cần H máy → tìm h nhỏ nhất với 2^h − 2 ≥ H; /mới = 32 − h
bước nhảy → các subnet bắt đầu ở 0, bước, 2×bước…
ipcalc -n MẠNG/n MASK_MỚI → liệt kê các subnet
ipcalc -n MẠNG/n -s 100 50 20 → chia khác cỡ (VLSM)
```

## Thực hành

1. Chia `10.0.0.0/24` thành 8 subnet bằng nhau. Mỗi subnet là /mấy, bao nhiêu máy? Liệt kê địa chỉ mạng và broadcast của subnet thứ 5.

   <details>
   <summary>Xem đáp án</summary>

   8 = 2^3, mượn 3 bit → `/27`, 30 máy mỗi subnet, bước nhảy 32. Các subnet: .0, .32, .64, .96, **.128**, .160, .192, .224. Subnet thứ 5: mạng `10.0.0.128/27`, broadcast `10.0.0.159`, máy `.129` – `.158`. Kiểm tra: `ipcalc -n -b 10.0.0.0/24 27`.

   </details>

2. Mạng `192.168.50.0/24`, mỗi subnet cần ít nhất 60 máy. Dùng /mấy? Được bao nhiêu subnet?

   <details>
   <summary>Xem đáp án</summary>

   2^6 − 2 = 62 ≥ 60, nên h = 6 → `/26`. Mượn 2 bit → 4 subnet: `.0/26`, `.64/26`, `.128/26`, `.192/26`.

   </details>

3. Máy `192.168.1.100` đặt mask `/27`. Nó thuộc subnet nào, gateway nên đặt là địa chỉ nào nếu theo thói quen lấy máy đầu tiên?

   <details>
   <summary>Xem đáp án</summary>

   Bước nhảy 32: 0, 32, 64, **96**, 128. Số 100 thuộc khối 96–127. Subnet `192.168.1.96/27`, máy đầu `192.168.1.97` (thường đặt cho router), broadcast `192.168.1.127`.

   </details>

4. Từ `192.168.10.0/24` cấp cho: phòng A 60 máy, phòng B 30 máy, phòng C 10 máy. Làm theo VLSM, rồi kiểm tra bằng `ipcalc -s`.

   <details>
   <summary>Xem đáp án</summary>

   | Phòng | Subnet | Dải |
   |---|---|---|
   | A (60) | `/26`: `192.168.10.0/26` | .0 – .63 |
   | B (30) | `/27`: `192.168.10.64/27` | .64 – .95 |
   | C (10) | `/28`: `192.168.10.96/28` | .96 – .111 |

   Lệnh: `ipcalc -n -b 192.168.10.0/24 -s 60 30 10`.

   </details>

## Tóm tắt

| Bước | Cần nhớ |
|---|---|
| 1. Mạng gốc | Ví dụ `192.168.1.0/24` |
| 2. Bit mượn | N mạng: 2^k ≥ N. H máy: 2^h − 2 ≥ H |
| 3. Mask mới | `/n + k` hoặc `32 − h` |
| 4. Bước nhảy | 256 − mask ở octet bị cắt |
| 5. Bảng | Mạng = bội số bước nhảy; broadcast = mạng sau − 1; máy ở giữa |
| Kiểm tra | `ipcalc -n MẠNG/n MASK_MỚI`; khác cỡ thì `-s` |

**Học kỹ:** năm bước chia subnet, chia theo số mạng cần có và theo số máy cần có, lập bảng các subnet.

**Biết qua:** chia khác cỡ (VLSM) bằng `ipcalc -s`.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 950](https://www.rfc-editor.org/rfc/rfc950.html): chia subnet.
- [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632.html): CIDR.
- [RFC 1878](https://www.rfc-editor.org/rfc/rfc1878.html): bảng các cỡ subnet IPv4.
- [ipcalc(1)](https://manpages.ubuntu.com/manpages/noble/man1/ipcalc.1.html): `ipcalc`, tuỳ chọn `-s`, `-b`.
