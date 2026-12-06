---
summary: Subnet là gì; subnet mask chia địa chỉ IP thành phần mạng (Network ID) và phần máy (Host ID) thế nào; cách viết CIDR /24, /22; tìm địa chỉ mạng bằng phép AND từng bit; địa chỉ mạng và broadcast là gì, vì sao không gán cho máy; công thức số máy; cách nhanh bằng "bước nhảy"; hai máy có cùng subnet không. Làm kỹ ví dụ 192.168.1.10/24 và 172.16.50.194/22, kiểm tra bằng ipcalc.
minutes: 55
commands: [ipcalc, ip -4 a]
quiz:
  - q: "Subnet mask 255.255.255.0 tương ứng CIDR nào?"
    options: ["/8", "/16", "/24", "/32"]
    answer: 2
    explain: "255.255.255.0 = 11111111.11111111.11111111.00000000: có 24 số 1, nên là /24."
  - q: "Địa chỉ mạng của 192.168.1.10/24 là gì?"
    options: ["192.168.1.10", "192.168.1.0", "192.168.0.0", "192.168.1.255"]
    answer: 1
    explain: "/24 giữ nguyên 3 octet đầu (phần mạng), cho octet cuối về 0: 192.168.1.0."
  - q: "Một mạng /22 có bao nhiêu địa chỉ gán được cho máy?"
    options: ["254", "510", "1022", "1024"]
    answer: 2
    explain: "Phần máy có 32 − 22 = 10 bit: 2^10 = 1024 địa chỉ, trừ địa chỉ mạng và broadcast còn 1022."
  - q: "172.16.50.194/22 thuộc mạng nào?"
    options: ["172.16.50.0/22", "172.16.48.0/22", "172.16.0.0/22", "172.16.52.0/22"]
    answer: 1
    explain: "Mask octet 3 là 252, bước nhảy 256 − 252 = 4: các mạng bắt đầu ở 0, 4, 8, …, 48, 52. Số 50 nằm trong khối 48–51, nên mạng là 172.16.48.0/22."
  - q: "Vì sao không gán địa chỉ broadcast (ví dụ 192.168.1.255 trong mạng /24) cho một máy?"
    options: ["Vì số 255 quá lớn", "Vì gửi tới địa chỉ đó nghĩa là gửi cho mọi máy trong mạng; nó không thuộc riêng máy nào", "Vì router không cho", "Vì nó là địa chỉ của DNS"]
    answer: 1
    explain: "Địa chỉ có phần máy toàn bit 1 là broadcast của mạng. Địa chỉ có phần máy toàn bit 0 là tên của chính mạng. Hai địa chỉ này dành cho mục đích chung."
  - q: "Máy 192.168.1.10/26 và máy 192.168.1.70/26 có cùng subnet không?"
    options: ["Có, vì cùng 192.168.1", "Không: một máy thuộc 192.168.1.0/26, máy kia thuộc 192.168.1.64/26", "Có, vì cùng mask", "Không xác định được"]
    answer: 1
    explain: "/26 chia octet cuối thành các khối 64: 0–63, 64–127… Số 10 thuộc khối 0, số 70 thuộc khối 64. Khác mạng thì phải đi qua router."
---

Bài [NW6](/bai/dia-chi-ip) nói mỗi địa chỉ IP có **phần mạng** và **phần máy**. Bài này trả lời: ranh giới giữa hai phần nằm ở đâu, và từ một địa chỉ IP làm sao biết **mạng của nó**, **địa chỉ broadcast**, **dải địa chỉ gán được cho máy**, và **có bao nhiêu máy**. Đây là phần quan trọng nhất của địa chỉ IP, nên đi từng bước.

> Kết quả chạy trên máy của mạng thử ở [NW1](/bai/lan-wan-internet). Cần `ipcalc` (`sudo apt install ipcalc`).

## Subnet là gì

**Subnet** (mạng con) là một **dải địa chỉ IP liền nhau**, dùng cho một nhóm máy nói chuyện trực tiếp với nhau (thường là một LAN). Ví dụ mạng thử có subnet `192.168.1.0/24`: các máy A `192.168.1.10`, B `192.168.1.20`, router `192.168.1.1` đều nằm trong đó.

Quy tắc cốt lõi, dùng suốt phần còn lại:

| Tình huống | Máy làm gì |
|---|---|
| Máy đích **cùng subnet** | Gửi thẳng tới máy đó qua LAN |
| Máy đích **khác subnet** | Gửi cho router (default gateway) để router chuyển tiếp ([NW9](/bai/default-gateway)) |

Vì vậy máy phải tự tính được: "địa chỉ kia có cùng subnet với mình không?". Muốn tính phải biết **subnet mask**.

## Subnet mask

**Subnet mask** (mặt nạ mạng) là một dãy 32 bit đặt cạnh địa chỉ IP:

- bit **1** đánh dấu vị trí thuộc **phần mạng** (Network ID),
- bit **0** đánh dấu vị trí thuộc **phần máy** (Host ID),
- các bit 1 luôn đứng **liền nhau ở bên trái**, các bit 0 liền nhau ở bên phải.

```minhhoa
IP:    192      .168      .1        .10
       11000000 .10101000 .00000001 .00001010
Mask:  255      .255      .255      .0
       11111111 .11111111 .11111111 .00000000
       └──────── 24 bit 1: phần mạng ───────┘└ 8 bit 0: máy ┘
```

| Phần | Bit | Giá trị ở ví dụ | Nghĩa |
|---|---|---|---|
| Network ID (phần mạng) | 24 bit đầu, ứng với các bit 1 của mask | `192.168.1` | Máy thuộc mạng `192.168.1.x` |
| Host ID (phần máy) | 8 bit cuối, ứng với các bit 0 của mask | `10` | Máy số 10 trong mạng đó |

Vì các bit 1 liền nhau, mỗi octet của mask chỉ có thể là một trong 9 giá trị sau:

| Số bit 1 trong octet | Nhị phân | Giá trị | Bước nhảy (256 − giá trị) |
|---|---|---|---|
| 0 | `00000000` | 0 | 256 |
| 1 | `10000000` | 128 | 128 |
| 2 | `11000000` | 192 | 64 |
| 3 | `11100000` | 224 | 32 |
| 4 | `11110000` | 240 | 16 |
| 5 | `11111000` | 248 | 8 |
| 6 | `11111100` | 252 | 4 |
| 7 | `11111110` | 254 | 2 |
| 8 | `11111111` | 255 | 1 |

Bảng này dùng mãi, nên thuộc: 128, 192, 224, 240, 248, 252, 254, 255 (mỗi số là số trước cộng một nửa phần còn thiếu tới 256). Cột **bước nhảy** dùng cho cách tính nhanh ở dưới. `255.255.255.100` không phải mask hợp lệ, vì 100 = `01100100` có bit 1 không liền nhau.

## CIDR: viết gọn bằng /số

Thay vì viết cả mask, người ta ghi **số bit 1 của mask** sau dấu `/`. Cách viết này gọi là **CIDR** (Classless Inter-Domain Routing, có từ năm 1993 thay cho cách chia lớp A, B, C ở [NW6](/bai/dia-chi-ip)).

`192.168.1.10/24` = địa chỉ `192.168.1.10`, mask có 24 bit 1 = `255.255.255.0`.

| CIDR | Mask | Số bit máy | Tổng địa chỉ (2^bit máy) | Gán được cho máy | Hay gặp ở |
|---|---|---|---|---|---|
| /8 | 255.0.0.0 | 24 | 16.777.216 | 16.777.214 | `10.0.0.0/8` |
| /16 | 255.255.0.0 | 16 | 65.536 | 65.534 | `172.17.0.0/16` (Docker) |
| /22 | 255.255.252.0 | 10 | 1.024 | 1.022 | Wi-Fi trường học, văn phòng lớn |
| /23 | 255.255.254.0 | 9 | 512 | 510 | |
| /24 | 255.255.255.0 | 8 | 256 | 254 | Mạng gia đình |
| /25 | 255.255.255.128 | 7 | 128 | 126 | |
| /26 | 255.255.255.192 | 6 | 64 | 62 | |
| /27 | 255.255.255.224 | 5 | 32 | 30 | |
| /28 | 255.255.255.240 | 4 | 16 | 14 | |
| /29 | 255.255.255.248 | 3 | 8 | 6 | |
| /30 | 255.255.255.252 | 2 | 4 | 2 | Nối hai router |
| /31 | 255.255.255.254 | 1 | 2 | 2 (trường hợp riêng) | Đường nối điểm-điểm |
| /32 | 255.255.255.255 | 0 | 1 | 1 | Đúng một máy, dùng trong luật tường lửa |

Đổi CIDR ra mask: viết số bit 1, chia thành từng nhóm 8. Ví dụ `/22` = 8 + 8 + 6 + 0 → `11111111.11111111.11111100.00000000` → `255.255.252.0`.

Số bit phần mạng **càng lớn** thì subnet **càng nhỏ** (ít địa chỉ hơn): mỗi khi `/` tăng 1, số địa chỉ giảm một nửa.

## Địa chỉ mạng, broadcast và dải máy

Trong mỗi subnet có hai địa chỉ đặc biệt:

| Địa chỉ | Phần máy | Dùng cho |
|---|---|---|
| **Địa chỉ mạng** (network address) | Toàn bit **0** | **Tên của cả subnet**. Dùng trong bảng định tuyến: dòng `192.168.1.0/24 dev eth0` ở [NW1](/bai/lan-wan-internet) nghĩa là "cả mạng này đi ra eth0" |
| **Địa chỉ broadcast** | Toàn bit **1** | Gửi tới địa chỉ này là **gửi cho mọi máy** trong subnet |

Hai địa chỉ này dành cho cả mạng, không thuộc riêng máy nào, nên **không gán cho máy**. Các địa chỉ còn lại ở giữa gán được cho máy. Vì vậy:

```minhhoa
Số máy = 2^(32 − n) − 2        (n là số sau dấu /)
         └─ tổng địa chỉ ─┘ └ trừ địa chỉ mạng và broadcast
```

Với `/24` ở nhà: tổng 256 địa chỉ `192.168.1.0` – `192.168.1.255`. Bỏ `.0` (địa chỉ mạng) và `.255` (broadcast), còn **254 máy** từ `.1` tới `.254`. Đó là lý do dải LAN ở nhà dùng từ `.1` tới `.254`. Router thường lấy địa chỉ đầu tiên `.1` (đôi khi `.254`): đây là **thói quen**, không phải quy định ([NW9](/bai/default-gateway)).

Hai trường hợp riêng: `/31` có 2 địa chỉ và dùng được cả 2 cho đường nối thẳng giữa hai router (theo RFC 3021, vì đường nối chỉ có hai đầu nên không cần broadcast); `/32` là đúng một địa chỉ.

Máy biết địa chỉ broadcast của mạng mình. Xem trên máy C của mạng thử (máy này xin IP bằng DHCP):

```bash
ip -4 a show eth0
```

| Phần | Ý nghĩa |
|---|---|
| `ip -4 a` | Xem địa chỉ IPv4 của card ([NW4](/bai/thiet-bi-mang)) |
| `show eth0` | Chỉ xem card `eth0` |

```text
9: eth0@if10: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default qlen 1000 link-netnsid 0
    inet 192.168.1.124/24 brd 192.168.1.255 scope global dynamic eth0
       valid_lft 42191sec preferred_lft 42191sec
```

`brd 192.168.1.255` là địa chỉ broadcast của subnet `192.168.1.0/24`: phần máy toàn bit 1.

## Tìm địa chỉ mạng bằng phép AND

Máy tính tìm địa chỉ mạng bằng phép **AND từng bit** giữa IP và mask. Quy tắc AND: chỉ khi **cả hai bit đều là 1** thì kết quả là 1.

| Bit IP | Bit mask | IP AND mask |
|---|---|---|
| 0 | 0 | 0 |
| 1 | 0 | 0 |
| 0 | 1 | 0 |
| 1 | 1 | 1 |

Nói cách khác: chỗ mask là 1 thì **giữ nguyên** bit của IP (phần mạng), chỗ mask là 0 thì **xoá thành 0** (phần máy).

### Ví dụ 1: 192.168.1.10/24

```minhhoa
IP          11000000.10101000.00000001.00001010   192.168.1.10
Mask    AND 11111111.11111111.11111111.00000000   255.255.255.0
            ───────────────────────────────────
Mạng        11000000.10101000.00000001.00000000   192.168.1.0
Broadcast   11000000.10101000.00000001.11111111   192.168.1.255
```

| Kết quả | Cách tìm | Giá trị |
|---|---|---|
| Địa chỉ mạng | IP AND mask (phần máy về 0) | `192.168.1.0` |
| Broadcast | Phần máy toàn 1 | `192.168.1.255` |
| Máy đầu (HostMin) | Địa chỉ mạng + 1 | `192.168.1.1` |
| Máy cuối (HostMax) | Broadcast − 1 | `192.168.1.254` |
| Số máy | 2^8 − 2 | 254 |

Khi mask là `/8`, `/16`, `/24` (ranh giới trùng dấu chấm), làm nhẩm rất dễ: giữ nguyên các octet ứng với 255, các octet ứng với 0 thì cho về 0 (mạng) hoặc 255 (broadcast).

### Ví dụ 2: 172.16.50.194/22

Địa chỉ này lấy từ `ip a` của một laptop khi nối vào một mạng Wi-Fi lớn (dòng `inet 172.16.50.194/22`). Ranh giới `/22` **không trùng dấu chấm**: nó cắt ngang octet thứ ba. Phải làm từng bit ở octet đó.

1. `/22` = 22 bit 1 → mask `11111111.11111111.11111100.00000000` = `255.255.252.0`.
2. Octet 1, 2 ứng với 255: giữ nguyên `172.16`. Octet 4 ứng với 0: phần máy hoàn toàn.
3. Octet 3 là chỗ bị cắt: 50 = `00110010`, mask 252 = `11111100`.

```minhhoa
Octet 3 của IP    0 0 1 1 0 0 │ 1 0    = 50
Octet 3 của mask  1 1 1 1 1 1 │ 0 0    = 252
                  ── phần mạng ─┘└ máy ┘
AND               0 0 1 1 0 0 │ 0 0    = 48   → địa chỉ mạng
Phần máy toàn 1   0 0 1 1 0 0 │ 1 1    = 51   → octet 3 của broadcast
```

4. Ghép lại:

| Kết quả | Octet 3 | Octet 4 | Địa chỉ |
|---|---|---|---|
| Địa chỉ mạng | 48 | 0 | `172.16.48.0/22` |
| Broadcast | 51 | 255 | `172.16.51.255` |
| Máy đầu | 48 | 1 | `172.16.48.1` |
| Máy cuối | 51 | 254 | `172.16.51.254` |
| Số máy | | | 2^10 − 2 = **1022** |

Một subnet `/22` trải qua 4 giá trị ở octet thứ ba (48, 49, 50, 51), mỗi giá trị đủ 256 địa chỉ ở octet cuối. Cho nên `172.16.48.255` hay `172.16.49.0` vẫn là địa chỉ máy bình thường trong mạng này: chỉ `172.16.48.0` và `172.16.51.255` là đặc biệt.

Kiểm tra bằng `ipcalc`:

```bash
ipcalc -n 172.16.50.194/22
```

| Phần | Ý nghĩa |
|---|---|
| `ipcalc` | Tính địa chỉ mạng, broadcast, dải máy ([NW6](/bai/dia-chi-ip)) |
| `-n` | Không tô màu |
| `172.16.50.194/22` | Địa chỉ cần tính, viết kiểu CIDR |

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

| Dòng | Nghĩa | Khớp tính tay |
|---|---|---|
| `Address` | Địa chỉ đưa vào. Dấu cách trong dãy bit là ranh giới mạng/máy, sau bit thứ 22 | |
| `Netmask: 255.255.252.0 = 22` | Mask và số bit 1 | Bước 1 |
| `Wildcard: 0.0.3.255` | Mask đảo ngược (0 thành 1, 1 thành 0). Dùng trong luật của một số thiết bị mạng; biết qua | |
| `Network: 172.16.48.0/22` | Địa chỉ mạng: phần máy toàn 0 | 48, 0 |
| `HostMin`, `HostMax` | Máy đầu, máy cuối | `.48.1`, `.51.254` |
| `Broadcast: 172.16.51.255` | Phần máy toàn 1 | 51, 255 |
| `Hosts/Net: 1022` | Số máy | 2^10 − 2 |

## Cách nhanh: bước nhảy

Không cần đổi nhị phân mỗi lần. Tìm **octet bị cắt** (octet có giá trị mask khác 0 và 255), rồi:

1. **Bước nhảy** = 256 − giá trị mask ở octet đó (bảng ở trên).
2. Các subnet bắt đầu ở các bội số của bước nhảy: 0, bước, 2×bước, …
3. Số của IP ở octet đó rơi vào khối nào thì đó là mạng. Broadcast là số bắt đầu của khối kế tiếp trừ 1.

Ví dụ `172.16.50.194/22`: octet 3 có mask 252, bước nhảy 256 − 252 = **4**. Các khối: 0, 4, 8, …, 44, **48**, 52. Số 50 nằm trong khối **48–51**. Mạng `172.16.48.0`, broadcast `172.16.51.255`. Khớp với cách tính bit.

Ví dụ `192.168.1.70/26`: octet 4 có mask 192, bước nhảy **64**. Các khối: 0, **64**, 128, 192. Số 70 thuộc khối **64–127**. Mạng `192.168.1.64`, broadcast `192.168.1.127`, máy từ `.65` tới `.126`.

## Hai máy có cùng subnet không

Hai địa chỉ **cùng subnet** khi chúng có **cùng địa chỉ mạng** (cùng kết quả IP AND mask). Kiểm tra bằng `ipcalc`, chỉ giữ hai dòng cần xem:

```bash
ipcalc -n 172.16.49.7/22 | grep -E '^(Address|Network)'
```

| Phần | Ý nghĩa |
|---|---|
| `grep -E '^(Address\|Network)'` | Chỉ giữ dòng bắt đầu (`^`) bằng `Address` hoặc `Network` ([Bài 15](/bai/bieu-thuc-chinh-quy)) |

Chạy cho bốn địa chỉ:

```text
Address:   172.16.49.7          10101100.00010000.001100 01.00000111
Network:   172.16.48.0/22       10101100.00010000.001100 00.00000000
Address:   172.16.52.1          10101100.00010000.001101 00.00000001
Network:   172.16.52.0/22       10101100.00010000.001101 00.00000000
Address:   192.168.1.10         11000000.10101000.00000001.00 001010
Network:   192.168.1.0/26       11000000.10101000.00000001.00 000000
Address:   192.168.1.70         11000000.10101000.00000001.01 000110
Network:   192.168.1.64/26      11000000.10101000.00000001.01 000000
```

| So sánh | Địa chỉ mạng | Cùng subnet? |
|---|---|---|
| `172.16.50.194/22` và `172.16.49.7/22` | Cùng `172.16.48.0` | **Có**: nói chuyện trực tiếp |
| `172.16.50.194/22` và `172.16.52.1/22` | `172.16.48.0` khác `172.16.52.0` | **Không**: phải qua router |
| `192.168.1.10/26` và `192.168.1.70/26` | `192.168.1.0` khác `192.168.1.64` | **Không**, dù cùng bắt đầu bằng `192.168.1` |

Ví dụ cuối là bẫy hay gặp: nhìn "cùng 192.168.1" chưa đủ, phải xét mask.

```nho
subnet mask → bit 1 là phần mạng, bit 0 là phần máy
/n → số bit 1 của mask; /24 = 255.255.255.0
địa chỉ mạng → phần máy toàn 0 (IP AND mask)
broadcast → phần máy toàn 1, gửi cho cả mạng
số máy → 2^(32−n) − 2
bước nhảy → 256 − giá trị mask ở octet bị cắt
cùng subnet → cùng địa chỉ mạng
```

## Thực hành

Tính bằng tay (dùng bước nhảy), rồi kiểm tra bằng `ipcalc`.

1. `10.20.30.40/16`: địa chỉ mạng, broadcast, số máy?

   <details>
   <summary>Xem đáp án</summary>

   Ranh giới trùng dấu chấm: giữ `10.20`, hai octet sau là phần máy. Mạng `10.20.0.0`, broadcast `10.20.255.255`, máy từ `10.20.0.1` tới `10.20.255.254`, số máy 2^16 − 2 = 65.534.

   </details>

2. `192.168.10.77/27`: địa chỉ mạng, broadcast, dải máy?

   <details>
   <summary>Xem đáp án</summary>

   Mask octet 4 là 224, bước nhảy 32. Các khối 0, 32, **64**, 96. Số 77 thuộc khối 64–95. Mạng `192.168.10.64`, broadcast `192.168.10.95`, máy `.65` – `.94` (30 máy).

   </details>

3. `10.1.130.5/18`: mạng và broadcast?

   <details>
   <summary>Xem đáp án</summary>

   `/18` = 8 + 8 + 2: octet 3 bị cắt, mask 192, bước nhảy 64. Các khối 0, 64, **128**, 192. Số 130 thuộc khối 128–191. Mạng `10.1.128.0`, broadcast `10.1.191.255`, số máy 2^14 − 2 = 16.382.

   </details>

4. Hai máy `172.16.50.194/22` và `172.16.51.20/22` có nói chuyện trực tiếp được không?

   <details>
   <summary>Xem đáp án</summary>

   Được. Cả hai thuộc khối 48–51 ở octet 3, cùng mạng `172.16.48.0/22`.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Subnet | Dải địa chỉ liền nhau cho một nhóm máy nói chuyện trực tiếp |
| Subnet mask | 32 bit, các bit 1 liền nhau bên trái là phần mạng |
| Giá trị octet mask | 0, 128, 192, 224, 240, 248, 252, 254, 255 |
| CIDR `/n` | Số bit 1 của mask. Tăng 1 thì subnet nhỏ đi một nửa |
| Địa chỉ mạng / broadcast | Phần máy toàn 0 / toàn 1; không gán cho máy |
| Số máy | 2^(32−n) − 2 |
| Bước nhảy | 256 − mask ở octet bị cắt; tìm khối chứa IP |
| `ipcalc -n IP/n` | Kiểm tra mạng, broadcast, HostMin, HostMax, số máy |

**Học kỹ:** cả bài: mask, CIDR, địa chỉ mạng, broadcast, số máy, phép AND, bước nhảy, kiểm tra hai địa chỉ có cùng subnet không.

**Biết qua:** `/31`, `/32`, dòng `Wildcard` của `ipcalc`.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 950](https://www.rfc-editor.org/rfc/rfc950.html): chuẩn chia subnet và subnet mask.
- [RFC 4632](https://www.rfc-editor.org/rfc/rfc4632.html): CIDR, cách viết /n (thay RFC 1519 năm 1993).
- [RFC 3021](https://www.rfc-editor.org/rfc/rfc3021.html): dùng subnet /31 cho đường nối hai điểm.
- [ipcalc(1)](https://manpages.ubuntu.com/manpages/noble/man1/ipcalc.1.html): lệnh `ipcalc`.
