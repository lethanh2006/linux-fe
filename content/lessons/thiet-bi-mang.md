---
summary: Card mạng (network interface) là gì và đọc từng chữ trong ip a; các card lo, wlp1s0, virbr0, docker0 trên laptop; địa chỉ MAC khác địa chỉ IP thế nào; switch tự học bảng MAC ra sao (xem tận mắt bằng bridge fdb); router nối các mạng khác nhau; tường lửa chặn và cho phép kết nối (thử bằng ufw).
minutes: 45
commands: [ip -br a, ip a show, bridge fdb show, sysctl net.ipv4.ip_forward, ufw allow, ufw status verbose]
quiz:
  - q: "Địa chỉ MAC dùng để làm gì?"
    options: ["Định danh một card mạng trong cùng một mạng LAN; switch dựa vào nó để chuyển dữ liệu", "Đổi tên miền thành IP", "Chọn đường đi qua Internet", "Mã hoá dữ liệu"]
    answer: 0
    explain: "MAC là địa chỉ của card mạng, dùng trong một đoạn mạng (LAN). Ra khỏi LAN thì router dựa vào địa chỉ IP."
  - q: "Switch biết gửi dữ liệu tới cổng nào bằng cách nào?"
    options: ["Hỏi máy chủ DNS", "Tự học: ghi nhớ MAC nguồn của mỗi khung đi vào từ cổng nào, lưu thành bảng MAC", "Dựa vào địa chỉ IP đích", "Gửi ra mọi cổng mọi lúc"]
    answer: 1
    explain: "Mỗi khung đi vào, switch ghi lại 'MAC này ở cổng này'. Lần sau có khung gửi tới MAC đó thì chỉ đẩy ra đúng cổng đó."
  - q: "Thiết bị nào nối hai mạng khác nhau và chọn đường cho gói tin dựa trên địa chỉ IP?"
    options: ["Switch", "Router", "Card mạng", "Cáp mạng"]
    answer: 1
    explain: "Router có một chân (card) trong mỗi mạng nó nối, nhận gói từ mạng này và chuyển sang mạng kia theo địa chỉ IP đích."
  - q: "Sau `sudo ufw default deny incoming` và `sudo ufw allow 80/tcp`, máy khác gọi vào cổng 8080 của máy chủ thì sao?"
    options: ["Vào được", "Bị chặn: không có luật cho phép cổng 8080", "Tự chuyển sang cổng 80", "Máy chủ tắt"]
    answer: 1
    explain: "Mặc định chặn mọi kết nối vào, chỉ những cổng có luật allow mới vào được."
  - q: "Trong `ip a`, card có cờ `NO-CARRIER` và `state DOWN` nghĩa là gì?"
    options: ["Card hỏng", "Card đã bật nhưng chưa có gì cắm vào (chưa có liên kết)", "Card đang tải dữ liệu", "Card có IP sai"]
    answer: 1
    explain: "Card vẫn bật (UP) nhưng đầu kia chưa có thiết bị nào: cáp chưa cắm, hoặc bridge ảo chưa có máy ảo, container nào nối vào."
---

Mạng ở [NW1](/bai/lan-wan-internet) gồm máy tính, switch, router. Bài này đi vào từng thứ: card mạng trong máy, địa chỉ MAC của nó, switch nối các máy trong LAN, router nối các mạng với nhau, và tường lửa đứng chặn ở cửa.

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet), và trên một laptop Linux Mint 22.3 nối Wi-Fi.

## Card mạng (network interface)

**Card mạng** (network interface, viết tắt NIC) là bộ phận giúp máy nối vào mạng. Có card thật (cổng cắm dây, chip Wi-Fi) và card ảo do phần mềm tạo ra. **Mỗi địa chỉ IP được gán cho một card**, không phải cho cả máy: máy có hai card thì có thể có hai địa chỉ IP, mỗi địa chỉ thuộc một mạng.

Xem các card và địa chỉ IPv4 của chúng trên laptop:

```bash
ip -4 -br a
```

| Phần | Ý nghĩa |
|---|---|
| `ip` | Lệnh xem và đặt cấu hình mạng ([Bài 33](/bai/cau-hinh-mang)) |
| `-4` | Chỉ địa chỉ IPv4 |
| `-br` | In gọn, mỗi card một dòng (**br**ief) |
| `a` | Viết tắt của `address`: xem các card và địa chỉ |

```text
lo               UNKNOWN        127.0.0.1/8
wlp1s0           UP             192.168.0.108/24
virbr0           DOWN           192.168.122.1/24
docker0          UP             172.17.0.1/16
```

| Card | Là gì | Trạng thái và địa chỉ |
|---|---|---|
| `lo` | **Loopback**: card ảo trỏ về chính máy này. Chương trình trên máy nói chuyện với nhau qua đây | `127.0.0.1`, luôn có |
| `wlp1s0` | Card **Wi-Fi** thật. `wl` = wireless (không dây), `p1s0` = vị trí khe cắm trên bo mạch | `UP`, có IP `192.168.0.108` do router nhà cấp |
| `virbr0` | Card ảo do phần mềm máy ảo (libvirt, KVM) tạo, làm **switch ảo** cho các máy ảo | `DOWN`: chưa có máy ảo nào đang chạy nối vào |
| `docker0` | Card ảo do Docker tạo, làm switch ảo cho các container | `UP`: đang có container chạy. Khi không có container nào, nó cũng `DOWN` như `virbr0` |

Tên card trên Linux cho biết loại card: `en…` là mạng dây, `wl…` là Wi-Fi, `lo` là loopback ([Bài 33](/bai/cau-hinh-mang)).

### Đọc từng chữ trong ip a

Xem đầy đủ một card (máy A của mạng thử):

```bash
ip a show eth0
```

```text
5: eth0@if6: <BROADCAST,MULTICAST,UP,LOWER_UP> mtu 1500 qdisc noqueue state UP group default qlen 1000
    link/ether 52:50:65:7f:5f:cc brd ff:ff:ff:ff:ff:ff link-netnsid 0
    inet 192.168.1.10/24 scope global eth0
       valid_lft forever preferred_lft forever
    inet6 fe80::5050:65ff:fe7f:5fcc/64 scope link
       valid_lft forever preferred_lft forever
```

| Phần | Nghĩa |
|---|---|
| `5:` | Số thứ tự của card trong máy |
| `eth0@if6` | Tên card. `@if6` chỉ gặp ở card ảo nối theo cặp: đầu kia của nó là card số 6 |
| `BROADCAST` | Card gửi được gói **cho tất cả** máy trong LAN cùng lúc |
| `MULTICAST` | Card gửi được gói cho **một nhóm** máy |
| `UP` | Card đã được bật (bằng phần mềm) |
| `LOWER_UP` | Có liên kết thật ở dưới: cáp đã cắm, Wi-Fi đã kết nối. Thiếu chữ này mà có `NO-CARRIER` là chưa cắm gì |
| `mtu 1500` | Gói IP to tối đa 1500 byte ([NW2](/bai/goi-tin)) |
| `qdisc noqueue` | Cách xếp hàng gói tin chờ gửi (biết qua) |
| `state UP` | Trạng thái liên kết: `UP` đang chạy, `DOWN` không chạy |
| `link/ether 52:50:65:7f:5f:cc` | **Địa chỉ MAC** của card |
| `brd ff:ff:ff:ff:ff:ff` | Địa chỉ MAC broadcast: gửi tới đây là gửi cho mọi máy trong LAN |
| `inet 192.168.1.10/24` | Địa chỉ **IPv4** và độ dài phần mạng `/24` ([NW7](/bai/subnet-mask-cidr)) |
| `scope global` | Địa chỉ dùng được để nói chuyện với máy khác (khác `scope host` của `127.0.0.1` chỉ dùng trong máy) |
| `valid_lft forever` | Địa chỉ dùng mãi. Địa chỉ xin bằng DHCP thì có số giây còn lại ([NW11](/bai/arp-dhcp)) |
| `inet6 fe80::…/64 scope link` | Địa chỉ **IPv6** tự sinh, chỉ dùng trong LAN ([NW6](/bai/dia-chi-ip)) |

## Địa chỉ MAC

**Địa chỉ MAC** (Media Access Control) là địa chỉ của một card mạng, dài 48 bit, viết thành 6 cặp số thập lục phân: `52:50:65:7f:5f:cc`.

| Phần | Ví dụ | Nghĩa |
|---|---|---|
| 3 cặp đầu | `52:50:65` | Với card thật: mã hãng sản xuất, do tổ chức IEEE cấp (gọi là OUI) |
| 3 cặp sau | `7f:5f:cc` | Số riêng hãng đặt cho từng card |

Card thật được hãng ghi sẵn MAC lúc sản xuất. MAC do phần mềm tự đặt thì có **chữ số thứ hai là 2, 6, A hoặc E**: đó là dấu "địa chỉ tự quản lý", không thuộc hãng nào. Card ảo thường dùng loại này, như `52:…` của máy A, `82:…` của máy B, `fa:…` của router trong mạng thử. Điện thoại và laptop đời mới cũng hay dùng MAC ngẫu nhiên khi bắt Wi-Fi, để khó bị theo dõi.

### MAC khác IP thế nào

| | Địa chỉ MAC | Địa chỉ IP |
|---|---|---|
| Gắn với | Card mạng | Card mạng, nhưng **tuỳ mạng** đang nối |
| Ai đặt | Hãng sản xuất (hoặc phần mềm) | Người quản trị, hoặc DHCP cấp tự động ([NW11](/bai/arp-dhcp)) |
| Đổi khi chuyển mạng | Không | Có: ở nhà một IP, ra quán cà phê IP khác |
| Dùng ở đâu | Trong **một LAN**: switch dựa vào MAC | **Giữa các mạng**: router dựa vào IP |
| Giống | Số căn cước của một người | Địa chỉ nhà đang ở |

Gói tin đi qua nhiều mạng thì **IP nguồn và đích giữ nguyên** từ đầu tới cuối, còn **MAC thay đổi ở mỗi chặng**: mỗi đoạn LAN dùng MAC của máy gửi và máy nhận trên đoạn đó. Máy tìm MAC từ IP bằng giao thức ARP ([NW11](/bai/arp-dhcp)).

## Switch: nối các máy trong một LAN

**Switch** (bộ chuyển mạch) có nhiều cổng, mỗi cổng cắm một máy (hoặc một switch khác). Nhiệm vụ: chuyển dữ liệu tới **đúng cổng** của máy nhận, dựa vào địa chỉ MAC.

Switch không cần cấu hình gì: nó **tự học**. Mỗi khi một khung (frame, gói tin ở tầng MAC) đi vào cổng nào, switch ghi lại "MAC nguồn này nằm ở cổng này" vào **bảng MAC**.

| Tình huống | Switch làm gì |
|---|---|
| MAC đích đã có trong bảng | Chỉ đẩy khung ra đúng cổng đó |
| MAC đích chưa có trong bảng | Đẩy ra **mọi cổng** trừ cổng vào (gọi là flood), máy nào đúng thì nhận |
| MAC đích là `ff:ff:ff:ff:ff:ff` (broadcast) | Đẩy ra mọi cổng |

Trong mạng thử, switch là một **bridge** của Linux tên `sw-lan` (bridge là switch làm bằng phần mềm, giống `virbr0`, `docker0` ở trên). Lệnh `bridge` xem được bảng MAC của nó. Các cổng của switch này tên là `may-a-eth0`, `may-b-eth0`… theo máy cắm vào.

Xem bảng khi switch vừa được xoá trí nhớ, cho máy A ping máy B, rồi xem lại:

```bash
bridge fdb show br sw-lan | grep -v permanent
```

| Phần | Ý nghĩa |
|---|---|
| `bridge` | Lệnh xem và cấu hình bridge (switch ảo) của Linux, cùng gói với lệnh `ip` |
| `fdb` | Bảng chuyển tiếp (**f**orwarding **d**ata**b**ase), chính là bảng MAC của switch |
| `show br sw-lan` | Xem bảng của bridge tên `sw-lan` |
| `\|` | Đường ống: đưa kết quả sang lệnh sau ([Bài 13](/bai/chuyen-huong-va-pipe)) |
| `grep -v permanent` | Bỏ các dòng `permanent` (địa chỉ cố định của chính switch), chỉ giữ địa chỉ switch tự học ([Bài 14](/bai/lenh-grep)) |

Trước khi ping, bảng trống (không in dòng nào). Sau khi máy A ping máy B:

```text
52:50:65:7f:5f:cc dev may-a-eth0 master sw-lan
82:53:13:39:ff:14 dev may-b-eth0 master sw-lan
```

| Dòng | Nghĩa |
|---|---|
| `52:50:65:7f:5f:cc dev may-a-eth0` | Switch học được: MAC của máy A nằm ở cổng nối máy A |
| `82:53:13:39:ff:14 dev may-b-eth0` | MAC của máy B nằm ở cổng nối máy B |
| `master sw-lan` | Bảng của switch `sw-lan` |

Gói đầu tiên của máy A là câu hỏi broadcast "ai có IP 192.168.1.20?" (ARP, [NW11](/bai/arp-dhcp)): switch chưa biết B ở đâu nên đẩy ra mọi cổng, đồng thời ghi nhớ cổng của A. B trả lời, switch ghi nhớ cổng của B. Từ đó dữ liệu giữa A và B chỉ đi đúng hai cổng đó, máy khác không nhận được.

Ngày xưa có **hub**: thiết bị đẩy mọi dữ liệu ra tất cả các cổng, máy nào cũng nhận được hết. Switch thay hẳn hub vì nhanh hơn và kín đáo hơn.

## Router: nối các mạng với nhau

**Router** (bộ định tuyến) nối **các mạng khác nhau** và chọn đường cho gói tin dựa vào **địa chỉ IP đích**. Router có **một card trong mỗi mạng** nó nối. Router của mạng thử:

```bash
ip -br a
ip route
```

```text
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0@if12        UP             192.168.1.1/24 fe80::f896:2aff:fe6d:1bec/64
eth1@if14        UP             203.0.113.2/24 fe80::14ef:e8ff:fefb:374a/64
192.168.1.0/24 dev eth0 proto kernel scope link src 192.168.1.1
203.0.113.0/24 dev eth1 proto kernel scope link src 203.0.113.2
```

| Phần | Nghĩa |
|---|---|
| `eth0 … 192.168.1.1/24` | Chân trong mạng LAN `192.168.1.0/24`. Các máy trong LAN gửi gói ra ngoài cho địa chỉ này |
| `eth1 … 203.0.113.2/24` | Chân ở mạng phía ngoài |
| `192.168.1.0/24 dev eth0` | Bảng định tuyến: gói tới LAN thì đẩy ra `eth0` |
| `203.0.113.0/24 dev eth1` | Gói tới mạng ngoài thì đẩy ra `eth1` |

Gói từ máy A (`192.168.1.10`) tới máy chủ web (`203.0.113.80`) đi vào router qua `eth0`. Router xem IP đích, tra bảng, thấy thuộc `203.0.113.0/24`, đẩy ra `eth1`. Bảng định tuyến học kỹ ở [NW9](/bai/default-gateway).

Một máy Linux bình thường **không** chuyển gói hộ máy khác. Muốn nó làm router phải bật chức năng chuyển tiếp:

```bash
sysctl net.ipv4.ip_forward
```

| Phần | Ý nghĩa |
|---|---|
| `sysctl` | Xem và đổi các thông số của kernel đang chạy |
| `net.ipv4.ip_forward` | Thông số "có chuyển tiếp gói IPv4 giữa các card không" |

```text
net.ipv4.ip_forward = 1
```

`1` là bật (router), `0` là tắt. Kernel mặc định là `0`. Máy có cài Docker hoặc phần mềm máy ảo thường thấy `1`, vì chúng bật lên để container, máy ảo đi ra ngoài được qua máy đó.

### Switch và router khác nhau thế nào

| | Switch | Router |
|---|---|---|
| Nối | Các máy trong **cùng một** mạng | **Các mạng khác nhau** |
| Dựa vào | Địa chỉ MAC | Địa chỉ IP |
| Bảng | Bảng MAC (tự học) | Bảng định tuyến |
| Tầng (mô hình OSI, [NW5](/bai/mo-hinh-osi-tcp-ip)) | Tầng 2 | Tầng 3 |
| Ở nhà | Các cổng LAN trên hộp Wi-Fi | Phần nối LAN nhà bạn với mạng nhà mạng |

## Tường lửa (firewall)

**Tường lửa** kiểm soát kết nối đi vào và đi ra theo các **luật** đặt trước: cho phép hay chặn, dựa vào địa chỉ IP, cổng, giao thức.

| Loại | Đặt ở đâu | Ví dụ |
|---|---|---|
| Tường lửa của máy | Ngay trên máy chủ, bảo vệ chính máy đó | `ufw`, `firewalld` trên Linux |
| Tường lửa mạng | Ở cửa ngõ, bảo vệ cả mạng phía sau | Trong router nhà bạn, thiết bị tường lửa riêng của công ty |

Thử trên máy chủ web của mạng thử. Máy chủ có hai dịch vụ: nginx ở cổng 80 và một web Python ở cổng 8080 ([NW3](/bai/client-server)). Trước khi bật tường lửa, máy A gọi được cả hai (`200` là thành công).

Đặt luật bằng `ufw`, tường lửa đơn giản của Ubuntu:

```bash
sudo ufw default deny incoming
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw enable
```

| Phần | Ý nghĩa |
|---|---|
| `ufw` | Tường lửa đơn giản (**u**ncomplicated **f**ire**w**all) của Ubuntu ([MR27](/bai/bao-mat-may-chu)) |
| `default deny incoming` | Luật mặc định: **chặn** mọi kết nối **đi vào** |
| `allow 22/tcp` | Cho phép kết nối vào cổng 22, giao thức TCP (SSH). Máy chủ ở xa thì phải mở cổng này **trước** khi bật, kẻo tự khoá mình ở ngoài |
| `allow 80/tcp` | Cho phép cổng 80 TCP (web) |
| `enable` | Bật tường lửa, tự bật lại sau mỗi lần khởi động máy |

```bash
sudo ufw status verbose
```

| Phần | Ý nghĩa |
|---|---|
| `status` | Xem tường lửa có bật không và các luật |
| `verbose` | Kèm luật mặc định và chế độ ghi nhật ký |

```text
Status: active
Logging: on (low)
Default: deny (incoming), allow (outgoing), deny (routed)
New profiles: skip

To                         Action      From
--                         ------      ----
22/tcp                     ALLOW IN    Anywhere
80/tcp                     ALLOW IN    Anywhere
22/tcp (v6)                ALLOW IN    Anywhere (v6)
80/tcp (v6)                ALLOW IN    Anywhere (v6)
```

| Phần | Nghĩa |
|---|---|
| `Status: active` | Tường lửa đang bật |
| `deny (incoming)` | Kết nối đi vào: chặn, trừ những cổng có luật cho phép |
| `allow (outgoing)` | Kết nối máy này đi ra: cho phép hết |
| `deny (routed)` | Gói đi xuyên qua máy (khi máy làm router): chặn |
| `22/tcp ALLOW IN Anywhere` | Cho phép vào cổng 22 TCP từ bất kỳ đâu |
| `(v6)` | Luật tương tự cho IPv6, ufw tự thêm |

Gọi lại từ máy A:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://203.0.113.80/
curl -s -o /dev/null --max-time 5 -w "%{http_code}\n" http://203.0.113.80:8080/
echo "Mã thoát: $?"
```

| Phần | Ý nghĩa |
|---|---|
| `--max-time 5` | Chờ tối đa 5 giây rồi bỏ |
| `echo "Mã thoát: $?"` | In mã thoát của lệnh trước (`$?`, [MR11](/bai/bash-dieu-kien)) |

```text
200
000
Mã thoát: 28
```

| Kết quả | Nghĩa |
|---|---|
| `200` | Cổng 80 có luật cho phép: vào được |
| `000` | Cổng 8080 không có luật: curl không nhận được trả lời nào nên không có mã |
| `Mã thoát: 28` | Mã 28 của curl là hết giờ chờ. Tường lửa **lặng lẽ bỏ** gói, không báo lại gì, nên curl đứng chờ tới hết 5 giây |

Tường lửa cũng làm `traceroute` ([NW1](/bai/lan-wan-internet)) chỉ hiện `* * *` từ chặng có tường lửa trở đi, vì nó bỏ các gói thăm dò. Gặp `* * *` hay hết giờ chờ, hãy nghĩ tới tường lửa trước khi nghĩ mạng hỏng.

```nho
ip -br a → máy có những card mạng nào, mỗi card IP gì
link/ether → địa chỉ MAC của card
switch → nối máy trong một LAN, chuyển theo MAC, tự học bảng MAC
router → nối các mạng khác nhau, chuyển theo IP
tường lửa → cho phép hoặc chặn kết nối theo luật
sudo ufw allow 22/tcp → mở cổng SSH trên tường lửa
```

## Thực hành

1. Chạy `ip -br a` và `ip link` trên máy bạn. Card nào là Wi-Fi, card nào là dây? Địa chỉ MAC của card Wi-Fi là gì?

   <details>
   <summary>Xem đáp án</summary>

   Card tên `wl…` là Wi-Fi, `en…` là dây. MAC nằm sau chữ `link/ether` của card đó trong `ip link`. Nếu chữ số thứ hai của MAC là 2, 6, A hoặc E thì đó là MAC ngẫu nhiên do phần mềm đặt.

   </details>

2. Laptop chuyển từ Wi-Fi nhà sang Wi-Fi quán cà phê. Địa chỉ MAC và địa chỉ IP của card Wi-Fi, cái nào đổi?

   <details>
   <summary>Xem đáp án</summary>

   Địa chỉ IP đổi (quán cấp địa chỉ trong mạng của quán). MAC giữ nguyên, trừ khi máy bật chế độ MAC ngẫu nhiên cho từng mạng Wi-Fi.

   </details>

3. Bạn bật `ufw` trên một máy chủ ở xa bằng `sudo ufw default deny incoming` rồi `sudo ufw enable`, quên `allow 22/tcp`. Chuyện gì xảy ra?

   <details>
   <summary>Xem đáp án</summary>

   Kết nối SSH mới vào cổng 22 bị chặn: bạn không đăng nhập lại được. Phải vào bằng màn hình console của nhà cung cấp máy chủ để mở cổng. Vì vậy luôn `allow 22/tcp` (hoặc `allow OpenSSH`) trước khi `enable` ([MR27](/bai/bao-mat-may-chu)).

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Card mạng | Bộ phận nối máy vào mạng. IP gán cho card, không gán cho cả máy |
| `lo`, `wl…`, `en…` | Loopback, Wi-Fi, mạng dây. `virbr0`, `docker0` là switch ảo |
| MAC | 48 bit, của card, dùng trong LAN. Không đổi khi chuyển mạng |
| Switch | Một LAN, chuyển theo MAC, tự học bảng MAC (`bridge fdb show`) |
| Router | Nối mạng khác nhau, chuyển theo IP, mỗi mạng một chân |
| `net.ipv4.ip_forward` | `1` thì máy Linux chuyển gói hộ máy khác (làm router) |
| Tường lửa | Cho phép hoặc chặn theo luật. `ufw default deny incoming`, `ufw allow 80/tcp` |

**Học kỹ:** IP gắn với card mạng; tên card `lo`, `wl…`, `en…`; MAC khác IP thế nào; switch chuyển theo MAC trong một LAN, router chuyển theo IP giữa các mạng; tường lửa cho hoặc chặn theo luật.

**Biết qua:** `bridge fdb show`, `net.ipv4.ip_forward`, mã hãng (OUI) và MAC tự đặt.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [ip-address(8)](https://man7.org/linux/man-pages/man8/ip-address.8.html): `ip a`, các cờ `UP`, `LOWER_UP`.
- [RFC 7042, mục 2.1](https://www.rfc-editor.org/rfc/rfc7042.html): MAC 48 bit, 3 byte đầu là mã hãng (OUI), bit Local đánh dấu MAC tự đặt.
- [systemd.net-naming-scheme](https://www.freedesktop.org/software/systemd/man/latest/systemd.net-naming-scheme.html): cách đặt tên card `en…`, `wl…`.
- [bridge(8)](https://man7.org/linux/man-pages/man8/bridge.8.html): `bridge fdb show`.
- [Tài liệu nhân Linux: ip-sysctl](https://docs.kernel.org/networking/ip-sysctl.html): `ip_forward`, mặc định 0.
- [ufw(8)](https://manpages.ubuntu.com/manpages/noble/man8/ufw.8.html): tường lửa ufw.
