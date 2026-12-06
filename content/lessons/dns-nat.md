---
summary: Hai việc router nhà bạn làm ngầm. DNS đổi tên miền ra địa chỉ IP qua một cây máy chủ từ gốc xuống, có bộ nhớ đệm và thời hạn TTL, với các loại bản ghi A, AAAA, CNAME, MX, NS. NAT cho cả nhà dùng chung một IP công cộng bằng cách đổi IP và cổng nguồn, ra đời vì IPv4 không đủ địa chỉ. Xem tận mắt bằng dig +trace, tcpdump hai phía router, conntrack, và mở cổng từ ngoài vào bằng chuyển tiếp cổng.
minutes: 55
commands: [dig +trace, dig +short, conntrack -L, iptables -t nat -L, iptables -j DNAT, curl --local-port]
quiz:
  - q: "Vì sao file /etc/hosts trông giống DNS?"
    options: ["Vì /etc/hosts là máy chủ DNS", "Vì cả hai đều đổi tên ra IP. Trước khi có DNS, cả Internet dùng chung một file kiểu hosts; DNS ra đời để thay nó khi số máy tăng quá nhanh", "Vì DNS đọc /etc/hosts của mọi máy", "Không liên quan gì"]
    answer: 1
    explain: "RFC 1034 kể: trước DNS, bảng tên ↔ địa chỉ nằm trong một file HOSTS.TXT do NIC giữ, mọi máy tải về. /etc/hosts là di sản của cách đó, giờ chỉ có tác dụng trên một máy."
  - q: "dig cho kết quả TTL 300 rồi 3 giây sau TTL 296, thời gian hỏi từ 29 ms xuống 1 ms. Vì sao?"
    options: ["Máy chủ DNS chạy nhanh hơn", "Lần hai lấy từ bộ nhớ đệm (cache); TTL đếm ngược số giây còn được giữ bản ghi", "Mạng tự tăng tốc", "dig bị lỗi"]
    answer: 1
    explain: "Lần đầu phải hỏi ra ngoài. Lần sau bộ phân giải trên máy trả từ cache, TTL giảm dần; về 0 thì phải hỏi lại."
  - q: "NAT trên router nhà bạn làm gì với gói đi ra Internet?"
    options: ["Mã hoá gói", "Đổi IP nguồn private (192.168.x.x) thành IP public của router, nhớ lại để đổi ngược gói trả lời", "Đổi IP đích", "Chặn mọi gói"]
    answer: 1
    explain: "Địa chỉ private không được đi trên Internet. Router thay IP nguồn bằng IP của mình và ghi vào bảng theo dõi kết nối để trả gói về đúng máy."
  - q: "Hai máy trong nhà cùng mở kết nối tới cùng máy chủ, cùng cổng nguồn 40000. Router làm sao phân biệt gói trả về?"
    options: ["Không phân biệt được", "Router đổi cổng nguồn của một máy sang số khác, ví dụ 11422", "Router dùng địa chỉ MAC", "Máy chủ tự biết"]
    answer: 1
    explain: "Đây là NAT có đổi cổng (NAPT). Mỗi kết nối ra ngoài có một cặp IP public + cổng riêng, nên nhiều máy dùng chung được một IP."
  - q: "Router có địa chỉ WAN 100.72.15.9. Điều đó cho biết gì?"
    options: ["Router có IP public riêng", "Nhà mạng dùng NAT cấp nhà mạng (CGNAT): 100.64.0.0/10 là dải dùng chung của nhà mạng, bạn nằm sau thêm một lớp NAT", "Router hỏng", "Đó là IP của máy chủ DNS"]
    answer: 1
    explain: "RFC 6598 dành 100.64.0.0/10 cho CGNAT. Khi đó mở cổng trên router nhà cũng không giúp người ngoài vào được."
---

Router Wi-Fi nhà bạn ([NW1](/bai/lan-wan-internet)) ngoài việc chuyển gói còn làm hai việc ngầm mà gần như mọi lần lên mạng đều cần:

| Việc | Câu hỏi nó trả lời | Trong bài |
|---|---|---|
| **DNS** | `example.com` là địa chỉ IP nào? | Phần 1 |
| **NAT** | Cả nhà chỉ có một IP công cộng, sao mọi máy đều ra Internet được? | Phần 2 |

> Phần DNS có ví dụ chạy trên một laptop thật nối Internet. Phần NAT chạy trên mạng thử ở [NW1](/bai/lan-wan-internet): A `192.168.1.10`, B `192.168.1.20`, router có chân trong LAN `192.168.1.1` (`eth0`) và chân ngoài `203.0.113.2` (`eth1`), máy chủ web `203.0.113.80`.

## Phần 1. DNS

### Vì sao cần DNS

Máy tính gửi gói tin bằng **địa chỉ IP** ([NW6](/bai/dia-chi-ip)), nhưng người thì nhớ **tên**: `example.com` dễ nhớ hơn `104.20.23.154`. Hơn nữa, IP của một trang web có thể đổi (chuyển nhà cung cấp, thêm máy chủ), còn tên thì giữ nguyên.

**DNS** (Domain Name System, hệ thống tên miền) là hệ thống đổi **tên miền** ra **địa chỉ IP**. Nó giống danh bạ điện thoại: tra tên ra số. Cách máy Linux tra tên (đọc `/etc/hosts`, hỏi `127.0.0.53`, lệnh `getent`, `resolvectl`) đã học ở [MR25](/bai/dns-phia-may-khach). Bài này xem phần còn lại: **ai trên Internet trả lời**.

### /etc/hosts và DNS: vì sao giống nhau

Ghi chú của bạn hỏi vì sao `/etc/hosts` "giống DNS". Vì cả hai đều làm cùng một việc: **đổi tên ra IP**. Và đó không phải trùng hợp:

Trước khi có DNS, cả Internet dùng chung **một file** tên `HOSTS.TXT` do trung tâm thông tin mạng (NIC) giữ. Máy nào muốn biết tên ↔ địa chỉ thì tải file đó về. Số máy tăng quá nhanh, một file không theo kịp, nên DNS được thiết kế để thay (RFC 1034, 1987). File `/etc/hosts` trên Linux là phần còn lại của cách làm cũ ấy.

| | `/etc/hosts` | DNS |
|---|---|---|
| Nằm ở đâu | Một file trên **một máy** | Hàng triệu máy chủ trên khắp Internet |
| Ai sửa | Người quản trị máy đó | Chủ tên miền, qua nhà cung cấp DNS |
| Ảnh hưởng | Chỉ máy đó | Mọi người trên Internet |
| Dùng khi | Đặt tên cho vài máy trong nhà, thử nghiệm, chặn một trang | Mọi tên miền thật |

Trên Linux, `/etc/hosts` được tra **trước** DNS ([MR25](/bai/dns-phia-may-khach)), nên một dòng trong đó có thể "ghi đè" kết quả DNS trên máy mình.

### Tên miền là một cây

DNS không phải một danh bạ khổng lồ ở một chỗ. Nó chia thành **cây**, mỗi tầng do một nơi quản lý, đọc tên **từ phải sang trái**:

```minhhoa
                      . (gốc, root)
          ┌───────────┼────────────┐
         com          org          vn        ← tên miền cấp cao (TLD)
          │            │
       example     wikipedia                 ← tên miền
          │            │
         www           vi                    ← tên con (subdomain)

   www.example.com.  =  www  .  example  .  com  .  (gốc)
   vi.wikipedia.org. =  vi   .  wikipedia .  org  .  (gốc)
```

| Tầng | Ví dụ | Ai quản lý | Biết gì |
|---|---|---|---|
| Gốc (root) | `.` | 12 tổ chức, vận hành 13 tên máy chủ gốc `a` đến `m.root-servers.net` | Máy chủ nào giữ từng TLD (`com`, `vn`...) |
| TLD | `com` | Nhà quản lý TLD đó | Máy chủ nào giữ từng tên miền trong `com` |
| Tên miền | `example.com` | Chủ tên miền, qua nhà cung cấp DNS họ chọn | IP thật của `example.com`, `www.example.com`... |

Máy chủ ở tầng cuối, nơi giữ bản ghi gốc của một tên miền, gọi là **máy chủ có thẩm quyền** (authoritative) cho tên miền đó. Tầng trên chỉ "chỉ đường" xuống tầng dưới; việc này gọi là **uỷ quyền** (delegation), ghi bằng bản ghi `NS`.

### Xem tận mắt: dig +trace

`dig +trace` tự đi từ gốc xuống như một bộ phân giải, in từng bước:

```bash
dig -4 +trace +nodnssec example.com
```

| Phần | Ý nghĩa |
|---|---|
| `dig` | Công cụ hỏi DNS ([MR25](/bai/dns-phia-may-khach)) |
| `-4` | Chỉ dùng IPv4. Máy này không có Internet IPv6, bỏ `-4` thì dig thử IPv6 trước và in lỗi `network unreachable` |
| `+trace` | Hỏi lần lượt từ máy chủ gốc xuống, in từng bước |
| `+nodnssec` | Bỏ phần chữ ký số DNSSEC cho kết quả gọn |
| `example.com` | Tên cần tra |

Kết quả (đã bỏ dòng trống và dòng giới thiệu ở đầu):

```text
.			7192	IN	NS	l.root-servers.net.
.			7192	IN	NS	b.root-servers.net.
.			7192	IN	NS	m.root-servers.net.
.			7192	IN	NS	j.root-servers.net.
.			7192	IN	NS	a.root-servers.net.
.			7192	IN	NS	e.root-servers.net.
.			7192	IN	NS	g.root-servers.net.
.			7192	IN	NS	h.root-servers.net.
.			7192	IN	NS	d.root-servers.net.
.			7192	IN	NS	c.root-servers.net.
.			7192	IN	NS	f.root-servers.net.
.			7192	IN	NS	k.root-servers.net.
.			7192	IN	NS	i.root-servers.net.
;; Received 239 bytes from 127.0.0.53#53(127.0.0.53) in 0 ms
com.			172800	IN	NS	d.gtld-servers.net.
com.			172800	IN	NS	g.gtld-servers.net.
com.			172800	IN	NS	j.gtld-servers.net.
com.			172800	IN	NS	e.gtld-servers.net.
com.			172800	IN	NS	b.gtld-servers.net.
com.			172800	IN	NS	a.gtld-servers.net.
com.			172800	IN	NS	h.gtld-servers.net.
com.			172800	IN	NS	m.gtld-servers.net.
com.			172800	IN	NS	c.gtld-servers.net.
com.			172800	IN	NS	k.gtld-servers.net.
com.			172800	IN	NS	f.gtld-servers.net.
com.			172800	IN	NS	i.gtld-servers.net.
com.			172800	IN	NS	l.gtld-servers.net.
;; Received 864 bytes from 192.112.36.4#53(g.root-servers.net) in 103 ms
example.com.		172800	IN	NS	hera.ns.cloudflare.com.
example.com.		172800	IN	NS	elliott.ns.cloudflare.com.
;; Received 359 bytes from 192.26.92.30#53(c.gtld-servers.net) in 65 ms
example.com.		300	IN	A	172.66.147.243
example.com.		300	IN	A	104.20.23.154
;; Received 72 bytes from 172.64.32.162#53(hera.ns.cloudflare.com) in 30 ms
```

Mỗi khối kết thúc bằng dòng `;; Received ... from <máy chủ>` cho biết ai vừa trả lời:

| Bước | Hỏi ai | Được trả lời |
|---|---|---|
| 1 | Bộ phân giải trên máy `127.0.0.53` | Danh sách 13 máy chủ gốc `a` … `m.root-servers.net` |
| 2 | Máy chủ gốc `g.root-servers.net` | "Tôi không biết `example.com`, nhưng `com` do các máy `*.gtld-servers.net` giữ" |
| 3 | Máy chủ của `com`: `c.gtld-servers.net` | "`example.com` do `hera` và `elliott.ns.cloudflare.com` giữ" |
| 4 | Máy chủ có thẩm quyền `hera.ns.cloudflare.com` | **Câu trả lời**: hai địa chỉ IPv4 |

Đọc một dòng bản ghi:

| Cột | Ví dụ | Nghĩa |
|---|---|---|
| Tên | `example.com.` | Tên được hỏi. Dấu chấm cuối là gốc của cây |
| TTL | `300` | Số giây được phép **nhớ** bản ghi này (5 phút) |
| Lớp | `IN` | Internet, gần như luôn là `IN` |
| Loại | `A`, `NS` | Loại bản ghi (bảng ở dưới) |
| Giá trị | `104.20.23.154` | Nội dung bản ghi |

Một tên có hai bản ghi `A`: trình duyệt có thể dùng địa chỉ nào cũng được, nhờ vậy tải được chia ra nhiều máy chủ.

### Bộ phân giải và bộ nhớ đệm

Bình thường máy bạn **không** tự đi từ gốc như `+trace`. Nó hỏi một **bộ phân giải** (resolver, máy chủ DNS đệ quy): router nhà, máy chủ DNS của nhà mạng, hoặc `8.8.8.8`, `1.1.1.1`. Bộ phân giải đi các bước trên **thay** bạn, rồi **nhớ** kết quả trong thời gian TTL. Người sau hỏi cùng tên thì trả ngay từ bộ nhớ đệm (cache).

Ubuntu và Linux Mint có thêm một bộ nhớ đệm ngay trên máy: `systemd-resolved` ở `127.0.0.53` ([MR25](/bai/dns-phia-may-khach)). Hỏi cùng một tên hai lần, cách nhau 3 giây:

```bash
dig -4 example.com | grep -E 'IN\s+A\s|Query time|SERVER'
```

`grep -E` lọc lấy dòng bản ghi `A`, dòng thời gian hỏi và dòng máy chủ đã trả lời ([Bài 15](/bai/bieu-thuc-chinh-quy)); `\s+` là một hay nhiều khoảng trắng.

Lần 1:

```text
example.com.		300	IN	A	172.66.147.243
example.com.		300	IN	A	104.20.23.154
;; Query time: 29 msec
;; SERVER: 127.0.0.53#53(127.0.0.53) (UDP)
```

Lần 2:

```text
example.com.		296	IN	A	172.66.147.243
example.com.		296	IN	A	104.20.23.154
;; Query time: 1 msec
;; SERVER: 127.0.0.53#53(127.0.0.53) (UDP)
```

| | Lần 1 | Lần 2 |
|---|---|---|
| Thời gian | 29 ms: phải hỏi ra ngoài | 1 ms: lấy từ cache trên máy |
| TTL | 300 | 296: đã nhớ được 4 giây, còn 296 giây |

TTL về 0 thì bản ghi bị quên, lần sau phải hỏi lại. Đây là lý do khi đổi IP của một tên miền, có người thấy IP mới ngay, có người vài phút (hoặc lâu hơn, tuỳ TTL) sau mới thấy.

### Đọc kết quả dig đầy đủ

Trên mạng thử, router chạy dịch vụ DNS và biết tên `web.lab`. Hỏi thẳng nó (đã gặp dạng `+short` ở [NW10](/bai/port-tcp-udp)):

```bash
dig @192.168.1.1 web.lab
```

```text
; <<>> DiG 9.18.39-0ubuntu0.24.04.9-Ubuntu <<>> @192.168.1.1 web.lab
; (1 server found)
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 57924
;; flags: qr aa rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; OPT PSEUDOSECTION:
; EDNS: version: 0, flags:; udp: 1232
;; QUESTION SECTION:
;web.lab.			IN	A

;; ANSWER SECTION:
web.lab.		0	IN	A	203.0.113.80

;; Query time: 1 msec
;; SERVER: 192.168.1.1#53(192.168.1.1) (UDP)
;; WHEN: Sun Dec 06 15:51:18 +07 2026
;; MSG SIZE  rcvd: 52
```

| Chỗ | Nghĩa |
|---|---|
| `status: NOERROR` | Tra được. Tên không tồn tại thì là `NXDOMAIN`; máy chủ lỗi thì `SERVFAIL` |
| `id: 57924` | Số hiệu câu hỏi, câu trả lời mang cùng số |
| `flags: qr` | Đây là câu **trả lời** (**q**uery **r**esponse) |
| `aa` | Trả lời **có thẩm quyền** (**a**uthoritative **a**nswer): máy này giữ bản ghi gốc của tên |
| `rd` | Máy hỏi xin "hỏi hộ tới cùng" (**r**ecursion **d**esired) |
| `ra` | Máy chủ nhận hỏi hộ (**r**ecursion **a**vailable) |
| `QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1` | Số mục trong từng phần: 1 câu hỏi, 1 trả lời, 0 bản ghi thẩm quyền, 1 bản ghi thêm |
| `OPT PSEUDOSECTION` | Bản ghi thêm đó: phần mở rộng EDNS, báo nhận được gói UDP tới 1232 byte. Biết qua |
| `QUESTION SECTION` | Câu đã hỏi: bản ghi `A` của `web.lab.` |
| `ANSWER SECTION` | Câu trả lời. TTL `0` vì dịch vụ DNS trong mạng thử đặt vậy |
| `SERVER: 192.168.1.1#53 (UDP)` | Ai trả lời, cổng 53, qua UDP |
| `MSG SIZE rcvd: 52` | Gói trả lời 52 byte |

Giờ đọc được hai dòng tcpdump của cùng kiểu câu hỏi ở [NW10](/bai/port-tcp-udp):

```text
15:36:39.879093 IP 192.168.1.10.36640 > 192.168.1.1.53: 1502+ [1au] A? web.lab. (48)
15:36:39.879392 IP 192.168.1.1.53 > 192.168.1.10.36640: 1502* 1/0/1 A 203.0.113.80 (52)
```

| Ký hiệu | Nghĩa (theo trang hướng dẫn tcpdump) |
|---|---|
| `1502+` | Câu hỏi số 1502, dấu `+` là cờ `rd` (xin hỏi hộ tới cùng) |
| `[1au]` | Có 1 bản ghi thêm (chính là phần EDNS ở trên) |
| `1502*` | Trả lời câu 1502, dấu `*` là cờ `aa` (có thẩm quyền) |
| `1/0/1` | 1 trả lời / 0 bản ghi thẩm quyền / 1 bản ghi thêm |

### Các loại bản ghi hay gặp

Hỏi một loại cụ thể bằng cách ghi tên loại sau tên miền, ví dụ:

```bash
dig +short gmail.com MX
```

`+short` chỉ in giá trị; `MX` là loại bản ghi cần hỏi.

```text
30 alt3.gmail-smtp-in.l.google.com.
20 alt2.gmail-smtp-in.l.google.com.
10 alt1.gmail-smtp-in.l.google.com.
5 gmail-smtp-in.l.google.com.
40 alt4.gmail-smtp-in.l.google.com.
```

Thư gửi tới `@gmail.com` đi tới các máy này; số **nhỏ** được thử **trước** (5, rồi 10, 20...).

| Loại | Chứa gì | Ví dụ thật (`dig +short TÊN LOẠI`) |
|---|---|---|
| `A` | Địa chỉ IPv4 | `example.com` → `104.20.23.154`, `172.66.147.243` |
| `AAAA` | Địa chỉ IPv6 | `example.com` → `2606:4700:10::6814:179a`, `2606:4700:10::ac42:93f3` |
| `CNAME` | "Tên này là tên khác" | `www.github.com` → `github.com.` |
| `MX` | Máy chủ nhận thư, kèm độ ưu tiên | `gmail.com` → như trên |
| `NS` | Máy chủ DNS có thẩm quyền của tên miền | `example.com` → `hera.ns.cloudflare.com.`, `elliott.ns.cloudflare.com.` |
| `TXT` | Đoạn chữ tuỳ ý: xác minh chủ tên miền, chống giả mạo thư | |

DNS dùng **cổng 53**, chủ yếu qua **UDP**, chuyển sang TCP khi câu trả lời quá lớn ([NW10](/bai/port-tcp-udp)).

```nho
DNS → đổi tên miền ra IP, như danh bạ
/etc/hosts → danh bạ riêng của một máy, tra trước DNS
cây DNS → gốc (.) → TLD (com) → tên miền (example.com)
dig +trace TÊN → xem từng bước từ gốc xuống
TTL → số giây được nhớ bản ghi; cache làm lần hỏi sau nhanh
A / AAAA / CNAME / MX / NS → IPv4 / IPv6 / tên khác / thư / máy chủ DNS
```

## Phần 2. NAT

### Vấn đề: IPv4 không đủ địa chỉ

Ghi chú của bạn hỏi NAT "liên quan gì đến số lượng IP ít". Đây là lý do chính NAT có mặt ở khắp nơi.

| Sự thật | Giải thích |
|---|---|
| IPv4 dài 32 bit | Có tất cả 2^32 = 4.294.967.296 địa chỉ, chưa trừ các dải dành riêng ([NW6](/bai/dia-chi-ip)) |
| Không đủ | Ít hơn cả số dân thế giới (hơn 8 tỷ người), chưa kể mỗi người có điện thoại, laptop, TV, camera... |
| Đã hết | Ngày 3/2/2011, IANA phát nốt 5 khối `/8` cuối cùng cho 5 tổ chức cấp địa chỉ khu vực. Kho IPv4 chưa cấp của thế giới cạn từ đó |
| Giải pháp tạm | Trong nhà dùng địa chỉ **private** (RFC 1918: `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`). Nhà nào cũng dùng lại được, không tốn địa chỉ public |
| Nhưng | RFC 1918 quy định gói mang địa chỉ private **không được chuyển** qua Internet. Máy `192.168.1.10` không thể tự nói chuyện với máy chủ ngoài Internet |

Cần một thứ đứng ở cửa, đổi địa chỉ private thành địa chỉ public khi gói đi ra. Thứ đó là **NAT**.

### NAT là gì

**NAT** (Network Address Translation, biên dịch địa chỉ mạng) là việc router **sửa địa chỉ** trong gói tin khi nó đi qua:

- Gói **đi ra**: thay IP nguồn private (`192.168.1.10`) bằng IP public của router (`203.0.113.2`), ghi lại vào một **bảng theo dõi kết nối**.
- Gói **trả về**: tra bảng, đổi IP đích `203.0.113.2` ngược lại thành `192.168.1.10`, chuyển vào LAN.

Ví dụ dễ nhớ: một công ty có một địa chỉ chung. Nhân viên gửi thư ra ngoài đều ghi người gửi là "Công ty X". Lễ tân ghi sổ thư nào của ai. Thư trả lời gửi về "Công ty X", lễ tân xem sổ rồi đưa đúng người.

### Xem tận mắt: cùng một gói, hai phía router

Trên router bắt gói SYN (gói mở kết nối TCP, [NW10](/bai/port-tcp-udp)) cùng lúc ở chân trong và chân ngoài; trên A gọi web:

```bash
sudo tcpdump -i eth0 -n "tcp[tcpflags] == tcp-syn"
sudo tcpdump -i eth1 -n "tcp[tcpflags] == tcp-syn"
curl -s http://203.0.113.80/
```

| Phần | Ý nghĩa |
|---|---|
| `-i eth0` / `-i eth1` | Chân LAN / chân ra ngoài của router |
| `"tcp[tcpflags] == tcp-syn"` | Chỉ bắt gói TCP mà cờ **chỉ** có SYN: gói đầu tiên của mỗi kết nối |

Chân **LAN** (`eth0`), trước khi qua NAT:

```text
15:50:45.459187 IP 192.168.1.10.59282 > 203.0.113.80.80: Flags [S], seq 2295908853, win 64240, options [mss 1460,sackOK,TS val 75066360 ecr 0,nop,wscale 10], length 0
```

Chân **ngoài** (`eth1`), sau khi qua NAT, 14 micro giây sau:

```text
15:50:45.459201 IP 203.0.113.2.59282 > 203.0.113.80.80: Flags [S], seq 2295908853, win 64240, options [mss 1460,sackOK,TS val 75066360 ecr 0,nop,wscale 10], length 0
```

| | Trong LAN | Ra ngoài |
|---|---|---|
| IP nguồn | `192.168.1.10` | **`203.0.113.2`** (IP của router) |
| Cổng nguồn | `59282` | `59282` (giữ nguyên vì không trùng ai) |
| IP, cổng đích | `203.0.113.80.80` | như cũ |
| `seq 2295908853` | như nhau | như nhau: cùng một gói, chỉ sửa địa chỉ |

Vì thế máy chủ web chỉ thấy router: log nginx ở [NW3](/bai/client-server) ghi `203.0.113.2`, không phải `192.168.1.10`.

### Bảng theo dõi kết nối: conntrack

Router nhớ "kết nối nào của ai" trong bảng **conntrack** (connection tracking). Xem bằng:

```bash
sudo conntrack -L
```

`conntrack` là lệnh xem, sửa bảng theo dõi kết nối của nhân Linux; `-L` là liệt kê (**L**ist).

```text
tcp      6 114 TIME_WAIT src=192.168.1.10 dst=203.0.113.80 sport=59282 dport=80 src=203.0.113.80 dst=203.0.113.2 sport=80 dport=59282 [ASSURED] mark=0 use=1
```

| Phần | Nghĩa |
|---|---|
| `tcp 6` | Giao thức TCP (số hiệu 6) |
| `114` | Còn 114 giây nữa thì xoá dòng này nếu không có gói mới |
| `TIME_WAIT` | Trạng thái TCP: kết nối vừa đóng, giữ thêm một lúc |
| `src=192.168.1.10 dst=203.0.113.80 sport=59282 dport=80` | Chiều **đi**, đúng như A gửi |
| `src=203.0.113.80 dst=203.0.113.2 sport=80 dport=59282` | Chiều **về** mà router chờ: gói tới `203.0.113.2:59282` thì đổi thành `192.168.1.10:59282` |
| `[ASSURED]` | Đã thấy gói cả hai chiều |

Quy tắc NAT trên router Linux này chỉ là một dòng `iptables` (router Wi-Fi nhà làm sẵn việc này):

```bash
sudo iptables -t nat -L POSTROUTING -n -v
```

| Phần | Ý nghĩa |
|---|---|
| `iptables` | Lệnh đặt luật lọc và sửa gói của nhân Linux |
| `-t nat` | Xem bảng `nat`: các luật sửa địa chỉ |
| `-L POSTROUTING` | Liệt kê chuỗi `POSTROUTING`: luật áp cho gói **sắp rời** router |
| `-n` | In số, không tra tên |
| `-v` | In thêm bộ đếm gói, byte và tên card |

```text
Chain POSTROUTING (policy ACCEPT 0 packets, 0 bytes)
 pkts bytes target     prot opt in     out     source               destination         
    1    60 MASQUERADE  0    --  *      eth1    0.0.0.0/0            0.0.0.0/0
```

| Cột | Nghĩa |
|---|---|
| `MASQUERADE` | "Đội lốt": thay IP nguồn bằng IP hiện có của card ra (`eth1`). Dùng khi IP public do nhà mạng cấp và có thể đổi |
| `out eth1` | Chỉ áp cho gói ra qua `eth1` (chân ngoài) |
| `source 0.0.0.0/0` | Mọi IP nguồn |
| `pkts 1`, `bytes 60` | Mới khớp **1 gói** 60 byte, dù kết nối có hàng chục gói |

Chỉ 1 gói vì bảng `nat` chỉ được xét với **gói đầu tiên** của mỗi kết nối (gói SYN 60 byte). Các gói sau, router tra thẳng bảng conntrack.

### Nhiều máy dùng chung một IP: đổi cổng

Nếu A và B cùng gọi cùng máy chủ, ra ngoài cả hai đều mang IP `203.0.113.2`. Gói trả về phân biệt nhau bằng **cổng**. Thử ép A và B dùng **cùng** cổng nguồn 40000, chạy cùng lúc:

```bash
curl -s --local-port 40000 --limit-rate 100k -o /dev/null http://203.0.113.80/file10mb.bin &
```

| Phần | Ý nghĩa |
|---|---|
| `--local-port 40000` | Bắt curl dùng cổng nguồn 40000 thay vì để máy chọn cổng tạm |
| `--limit-rate 100k` | Tải chậm để kết nối mở đủ lâu mà xem ([NW10](/bai/port-tcp-udp)) |
| `&` | Chạy nền ([MR15](/bai/tien-trinh)) |

`ss -tn` trên A (dòng đầu) và trên B (dòng sau), ghép lại và bỏ dòng tiêu đề cho gọn. Cả hai đều dùng cổng nguồn 40000:

```text
ESTAB 101328 0       192.168.1.10:40000 203.0.113.80:80
ESTAB 139080 0       192.168.1.20:40000 203.0.113.80:80
```

Trên router (`-p tcp --dport 80`: chỉ kết nối TCP tới cổng 80):

```bash
sudo conntrack -L -p tcp --dport 80
```

```text
tcp      6 431999 ESTABLISHED src=192.168.1.10 dst=203.0.113.80 sport=40000 dport=80 src=203.0.113.80 dst=203.0.113.2 sport=80 dport=40000 [ASSURED] mark=0 use=1
tcp      6 299 ESTABLISHED src=192.168.1.20 dst=203.0.113.80 sport=40000 dport=80 src=203.0.113.80 dst=203.0.113.2 sport=80 dport=11422 [ASSURED] mark=0 use=1
```

Trên máy chủ web, `ss -tn` (bỏ dòng tiêu đề):

```text
ESTAB 0      949336   203.0.113.80:80    203.0.113.2:40000       
ESTAB 0      1306944  203.0.113.80:80    203.0.113.2:11422
```

A tới trước, lấy được `203.0.113.2:40000`. B tới sau; nếu giữ cổng 40000 thì hai kết nối giống hệt nhau khi nhìn từ máy chủ. Router đổi cổng nguồn của B thành **11422**, ghi vào conntrack: gói về `203.0.113.2:11422` là của `192.168.1.20:40000`.

Kiểu NAT đổi cả IP lẫn cổng này gọi là **NAPT** hay **PAT**, và đây là kiểu router nhà nào cũng dùng. Mỗi kết nối ra ngoài chiếm một **cổng** trên IP public chứ không chiếm cả một IP, nên một IP public phục vụ được cả nhà, cả quán cà phê.

### Từ ngoài vào trong: chuyển tiếp cổng

NAT chỉ biết đổi ngược gói **trả lời** cho kết nối từ trong mở ra. Một máy ngoài Internet tự gõ cửa `203.0.113.2` thì router không biết đưa cho máy nào trong nhà. Muốn mở một dịch vụ trong nhà cho bên ngoài (camera, máy chủ game), phải đặt **chuyển tiếp cổng** (port forwarding).

Trên mạng thử, máy B chạy web Python ở cổng 8000 (`python3 -m http.server 8000`, [NW3](/bai/client-server)). Từ máy chủ web bên ngoài gọi cổng 8080 của router:

```bash
curl -sS http://203.0.113.2:8080/
```

```text
curl: (7) Failed to connect to 203.0.113.2 port 8080 after 0 ms: Couldn't connect to server
```

Router không có chương trình nào nghe cổng 8080, nên trả RST ([NW10](/bai/port-tcp-udp)). Thêm luật chuyển tiếp trên router:

```bash
sudo iptables -t nat -A PREROUTING -i eth1 -p tcp --dport 8080 -j DNAT --to-destination 192.168.1.20:8000
```

| Phần | Ý nghĩa |
|---|---|
| `-t nat` | Bảng sửa địa chỉ |
| `-A PREROUTING` | Thêm (**A**ppend) luật vào chuỗi `PREROUTING`: áp cho gói **vừa tới** router, trước khi chọn đường |
| `-i eth1` | Gói đi vào từ chân ngoài |
| `-p tcp --dport 8080` | Gói TCP tới cổng 8080 |
| `-j DNAT` | Việc cần làm (**j**ump): đổi địa chỉ **đích** (**D**estination NAT) |
| `--to-destination 192.168.1.20:8000` | Đổi đích thành máy B, cổng 8000 |

Gọi lại:

```text
Day la may B trong LAN
```

Log của web Python trên B:

```text
203.0.113.80 - - [06/Dec/2026 15:51:08] "GET / HTTP/1.1" 200 -
```

B thấy đúng IP thật của máy gọi (`203.0.113.80`): DNAT chỉ sửa **đích**, không sửa nguồn.

| Kiểu | Sửa gì | Dùng cho |
|---|---|---|
| NAT nguồn (MASQUERADE) | IP, cổng **nguồn** của gói đi ra | Cả nhà ra Internet bằng một IP |
| NAT đích (DNAT, port forwarding) | IP, cổng **đích** của gói đi vào | Mở dịch vụ trong nhà cho bên ngoài |

### Nhà mạng cũng NAT: CGNAT

Nhà mạng cũng thiếu IPv4, nên nhiều nhà mạng không cấp cho mỗi router một IP public. Họ đặt cả nghìn khách sau **một lớp NAT nữa** ở phía nhà mạng, gọi là **CGNAT** (Carrier-Grade NAT, NAT cấp nhà mạng). Địa chỉ giữa router nhà bạn và NAT của nhà mạng thường thuộc dải `100.64.0.0/10` (`100.64.0.0` tới `100.127.255.255`), dải dành riêng cho việc này (RFC 6598).

Cách nhận ra: vào trang quản trị router xem địa chỉ WAN. Nếu nó thuộc `100.64.x.x` – `100.127.x.x`, hoặc là một địa chỉ private, bạn đang ở sau CGNAT. Khi đó chuyển tiếp cổng trên router nhà **không đủ** để người ngoài vào được.

### NAT không phải tường lửa, và IPv6

- NAT vô tình chặn kết nối lạ từ ngoài vào (không có dòng conntrack thì không biết đưa cho ai), nhưng nó **không phải** tường lửa. Vẫn cần tường lửa ([MR27](/bai/bao-mat-may-chu)).
- NAT là cách **chữa cháy**. Cách giải quyết tận gốc là **IPv6**: địa chỉ dài 128 bit ([NW6](/bai/dia-chi-ip)), đủ cho mỗi thiết bị một địa chỉ public riêng, không cần NAT.

```nho
IPv4 thiếu → trong nhà dùng IP private → không đi được trên Internet → cần NAT
NAT nguồn → đổi IP private thành IP public của router khi đi ra
conntrack → bảng router nhớ kết nối nào của máy nào
đổi cổng (NAPT) → nhiều máy chung một IP public, phân biệt bằng cổng
port forwarding (DNAT) → mở cổng từ ngoài vào một máy trong nhà
100.64.0.0/10 → CGNAT của nhà mạng
IPv6 → đủ địa chỉ, không cần NAT
```

## Thực hành

1. Chạy `dig -4 +trace +nodnssec` cho một tên miền `.vn` bạn hay dùng. Ở bước 2, máy chủ gốc chỉ bạn tới những máy chủ nào?

   <details>
   <summary>Xem đáp án</summary>

   Tới các máy chủ giữ TLD `vn` (bản ghi `vn. ... IN NS ...`). Bước 3 các máy đó chỉ tới máy chủ của tên miền, bước 4 mới có câu trả lời.

   </details>

2. Chạy `dig -4 example.com` hai lần liền. Cột TTL và dòng `Query time` thay đổi thế nào? Vì sao?

   <details>
   <summary>Xem đáp án</summary>

   Lần hai TTL nhỏ hơn và `Query time` gần 0: kết quả lấy từ bộ nhớ đệm, TTL đếm ngược thời gian còn được nhớ.

   </details>

3. Ba máy trong nhà cùng mở web tới `1.2.3.4:443`, cùng chọn cổng nguồn 50000. Máy chủ `1.2.3.4` thấy mấy IP nguồn, mấy cổng nguồn khác nhau?

   <details>
   <summary>Xem đáp án</summary>

   Một IP nguồn (IP public của router) và ba cổng nguồn khác nhau: một kết nối giữ 50000, hai kết nối còn lại bị router đổi sang cổng khác.

   </details>

4. Bạn chạy web ở cổng 3000 trên máy `192.168.1.50` trong nhà và muốn bạn bè ngoài Internet vào xem. Cần gì? Khi nào làm vậy cũng không được?

   <details>
   <summary>Xem đáp án</summary>

   Cần đặt chuyển tiếp cổng trên router: cổng ngoài (ví dụ 3000) → `192.168.1.50:3000`, và tường lửa trên máy cho cổng 3000 vào. Không được khi router đang ở sau CGNAT (WAN là `100.64.x.x` – `100.127.x.x` hoặc private).

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| DNS | Đổi tên ra IP; cây gốc → TLD → tên miền; cổng 53 |
| `/etc/hosts` | Danh bạ riêng một máy, tra trước DNS; di sản của file HOSTS.TXT trước khi có DNS |
| Bộ phân giải, cache, TTL | Hỏi hộ, nhớ kết quả trong TTL giây |
| Bản ghi | A, AAAA, CNAME, MX, NS, TXT |
| Vì sao có NAT | IPv4 chỉ 2^32 địa chỉ, hết từ 2011; IP private không đi được trên Internet |
| NAT nguồn | Đổi IP (và cổng) nguồn khi ra; conntrack nhớ để đổi ngược |
| Port forwarding | DNAT: mở cổng từ ngoài vào máy trong nhà |
| CGNAT | Nhà mạng NAT thêm một lớp; dải 100.64.0.0/10 |

**Học kỹ:** DNS để làm gì, khác `/etc/hosts` thế nào, đọc được kết quả `dig` (status, ANSWER, TTL, SERVER), loại bản ghi A/CNAME/MX/NS; vì sao có NAT, NAT đổi gì, vì sao nhiều máy dùng chung được một IP, port forwarding.

**Biết qua:** chi tiết `+trace`, EDNS, các cờ `aa`/`rd`/`ra`, lệnh `conntrack` và `iptables` (router nhà làm sẵn), CGNAT.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 1034](https://www.rfc-editor.org/rfc/rfc1034.html): khái niệm DNS; mục 2.1 kể chuyện file HOSTS.TXT trước khi có DNS.
- [RFC 1035](https://www.rfc-editor.org/rfc/rfc1035.html): các loại bản ghi A, NS, CNAME, MX, TXT.
- [RFC 3596](https://www.rfc-editor.org/rfc/rfc3596.html): bản ghi AAAA cho IPv6.
- [root-servers.org](https://root-servers.org/): 13 máy chủ gốc do 12 tổ chức vận hành.
- [BIND 9: dig](https://bind9.readthedocs.io/en/latest/manpages.html): lệnh `dig`, `+trace`, `+short`.
- [tcpdump(1)](https://www.tcpdump.org/manpages/tcpdump.1.html): cách tcpdump in gói DNS (`+`, `*`, số bản ghi).
- [RFC 1918](https://www.rfc-editor.org/rfc/rfc1918.html): địa chỉ private không được chuyển qua Internet.
- [NRO: Free Pool of IPv4 Address Space Depleted](https://www.nro.net/ipv4-free-pool-depleted/): kho IPv4 cạn ngày 3/2/2011.
- [RFC 3022](https://www.rfc-editor.org/rfc/rfc3022.html): NAT truyền thống và NAPT (đổi cả cổng).
- [RFC 6598](https://www.rfc-editor.org/rfc/rfc6598.html): dải 100.64.0.0/10 cho CGNAT.
- [iptables(8)](https://man7.org/linux/man-pages/man8/iptables.8.html): bảng `nat` chỉ xét gói đầu tiên của kết nối.
- [iptables-extensions(8)](https://man7.org/linux/man-pages/man8/iptables-extensions.8.html): `MASQUERADE`, `DNAT`.
- [conntrack(8)](https://manpages.ubuntu.com/manpages/noble/man8/conntrack.8.html): lệnh `conntrack`.
- [Liên Hợp Quốc: Day of Eight Billion](https://www.un.org/en/dayof8billion): dân số thế giới đạt 8 tỷ người.
