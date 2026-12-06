---
summary: Cổng (port) là gì và vì sao cần nó bên cạnh địa chỉ IP; các dải cổng, cổng tạm của máy khách, vì sao cổng dưới 1024 cần root; đọc từng cột của ss -tulnp; TCP bắt tay ba bước xem bằng tcpdump, số thứ tự và xác nhận, đóng kết nối, cổng đóng thì nhận RST; UDP gửi ngay không bắt tay qua ví dụ DNS; khi nào dùng TCP, khi nào dùng UDP.
minutes: 50
commands: [ss -tulnp, ss -tn, tcpdump, curl, dig, ufw allow 22/tcp]
quiz:
  - q: "Một máy chủ chạy cả nginx (web) và sshd (SSH). Gói tin tới máy, làm sao hệ điều hành biết đưa cho chương trình nào?"
    options: ["Theo địa chỉ MAC", "Theo số cổng đích trong header TCP/UDP: 80 cho nginx, 22 cho sshd", "Theo địa chỉ IP nguồn", "Đưa cho cả hai"]
    answer: 1
    explain: "IP đưa gói tới đúng máy. Số cổng đích đưa gói tới đúng chương trình đang nghe ở cổng đó."
  - q: "Trong `ss -tln`, dòng `LISTEN 0 511 0.0.0.0:80`: số 511 là gì?"
    options: ["Số kết nối đang mở", "Độ dài tối đa của hàng chờ kết nối (backlog)", "Số byte đã gửi", "PID của nginx"]
    answer: 1
    explain: "Với socket LISTEN, cột Send-Q là backlog: số kết nối đã bắt tay xong được phép xếp hàng chờ chương trình nhận. 511 là mặc định của nginx trên Linux."
  - q: "Ba gói đầu tiên của một kết nối TCP có cờ gì, theo thứ tự?"
    options: ["ACK, SYN, FIN", "SYN, SYN-ACK, ACK", "SYN, FIN, RST", "GET, 200, FIN"]
    answer: 1
    explain: "Bắt tay ba bước: máy khách gửi SYN, máy chủ đáp SYN-ACK, máy khách gửi ACK. Sau đó mới gửi dữ liệu."
  - q: "`curl` tới một cổng không có chương trình nào nghe trả lỗi ngay lập tức. Máy chủ đã gửi lại gì?"
    options: ["Không gửi gì", "Gói TCP có cờ RST: từ chối kết nối", "Gói SYN-ACK", "Một trang lỗi 404"]
    answer: 1
    explain: "Không có socket nào nghe ở cổng đó nên nhân Linux bên máy chủ trả RST. Còn nếu tường lửa chặn và vứt gói thì curl phải chờ tới hết giờ."
  - q: "Vì sao truy vấn DNS thường dùng UDP?"
    options: ["UDP mã hoá dữ liệu", "Câu hỏi và câu trả lời đều nhỏ, gửi ngay một gói, không tốn ba gói bắt tay; mất thì gửi lại câu hỏi", "UDP đảm bảo thứ tự", "TCP không chạy được cổng 53"]
    answer: 1
    explain: "Một truy vấn DNS chỉ cần 2 gói qua UDP. Qua TCP phải thêm bắt tay và đóng kết nối. DNS vẫn dùng TCP khi câu trả lời quá lớn."
  - q: "Máy khách mở hai tab tới cùng một trang web. Hai kết nối phân biệt nhau bằng gì?"
    options: ["Địa chỉ IP đích", "Cổng nguồn (cổng tạm) phía máy khách khác nhau", "Địa chỉ MAC", "Không phân biệt được"]
    answer: 1
    explain: "IP nguồn, IP đích, cổng đích giống nhau; hệ điều hành chọn cho mỗi kết nối một cổng nguồn riêng trong dải 32768–60999."
---

Bài [NW6](/bai/dia-chi-ip) nói địa chỉ IP giúp gói tin tới đúng **máy**. Nhưng trên một máy chạy rất nhiều chương trình cùng dùng mạng: máy chủ web, SSH, DNS, trình duyệt... Gói tin tới nơi rồi thì đưa cho **chương trình nào**? Bài này trả lời bằng **cổng** (port). Sau đó xem hai cách gửi dữ liệu ở tầng Transport ([NW5](/bai/mo-hinh-osi-tcp-ip)): **TCP** và **UDP**.

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet): máy A `192.168.1.10`, router `192.168.1.1` (chạy dịch vụ DNS và DHCP), máy chủ web `203.0.113.80` (nginx ở cổng 80, một web Python ở cổng 8080).

## Cổng (port) là gì

**Cổng** là một con số từ **0 đến 65535**, ghi trong header TCP hoặc UDP của gói tin. Nó chỉ ra gói tin thuộc về **chương trình nào** trên máy.

Ví dụ dễ nhớ: địa chỉ IP là địa chỉ toà chung cư, số cổng là số phòng. Bưu tá tìm đúng toà nhờ địa chỉ, tìm đúng người nhờ số phòng.

| | Chỉ ra | Ví dụ |
|---|---|---|
| Địa chỉ IP | Máy nào (đúng hơn: card mạng nào) | `203.0.113.80` |
| Cổng | Chương trình nào trên máy đó | `80` |
| Giao thức | Nói chuyện theo luật nào | `tcp` hay `udp` |

Một chương trình muốn nhận kết nối thì xin hệ điều hành cho nó **nghe** (listen) ở một cổng. Từ đó gói tin tới cổng ấy được đưa cho chương trình ấy. Thông thường mỗi cổng (trên cùng địa chỉ và cùng giao thức) chỉ một chương trình được nghe.

### Cùng một IP, khác cổng là khác chương trình

Máy chủ web `203.0.113.80` có hai chương trình web: nginx ở cổng 80, một web Python ở cổng 8080. Gọi thử cả hai bằng `curl -sI` ([MR24](/bai/kiem-tra-mang)), lọc lấy dòng đầu và dòng `Server` bằng `grep` ([Bài 14](/bai/lenh-grep)):

```bash
curl -sI http://203.0.113.80/ | grep -i -E "^(HTTP|Server)"
curl -sI http://203.0.113.80:8080/ | grep -i -E "^(HTTP|Server)"
```

| Phần | Ý nghĩa |
|---|---|
| `http://203.0.113.80/` | Không ghi cổng: `http://` thì trình duyệt và curl tự dùng cổng **80** |
| `:8080` | Ghi rõ cổng sau dấu hai chấm: gõ cửa cổng 8080 |
| `grep -i -E "^(HTTP\|Server)"` | Chỉ giữ dòng bắt đầu bằng `HTTP` hoặc `Server`; `-i` không phân biệt hoa thường, `-E` cho phép dùng `( \| )` ([Bài 15](/bai/bieu-thuc-chinh-quy)) |

```text
HTTP/1.1 200 OK
Server: nginx/1.24.0 (Ubuntu)
HTTP/1.0 200 OK
Server: SimpleHTTP/0.6 Python/3.12.3
```

Cùng một địa chỉ IP nhưng hai câu trả lời đến từ hai chương trình khác nhau: dòng `Server` cho thấy cổng 80 là nginx, cổng 8080 là Python. URL không ghi cổng thì dùng cổng mặc định: `http://` là **80**, `https://` là **443**.

### Các cổng hay gặp

Linux ghi tên các cổng quen thuộc trong file `/etc/services`. Lọc vài dòng ra xem:

```bash
grep -E '^(ssh|domain|http|https|bootps|bootpc)\s' /etc/services
```

`\s` trong mẫu là "một khoảng trắng hoặc tab", để `http` không khớp nhầm `http-alt`.

```text
ssh		22/tcp				# SSH Remote Login Protocol
domain		53/tcp				# Domain Name Server
domain		53/udp
bootps		67/udp
bootpc		68/udp
http		80/tcp		www		# WorldWideWeb HTTP
https		443/tcp				# http protocol over TLS/SSL
https		443/udp				# HTTP/3
```

| Cổng | Dịch vụ | Học ở |
|---|---|---|
| 22/tcp | SSH: đăng nhập từ xa | [MR28](/bai/ssh-va-ma-hoa), [NW13](/bai/http-https-ssh) |
| 53/udp và 53/tcp | DNS: đổi tên miền ra IP | [MR25](/bai/dns-phia-may-khach), [NW12](/bai/dns-nat) |
| 67/udp, 68/udp | DHCP: máy chủ nghe 67, máy khách nghe 68 | [NW11](/bai/arp-dhcp) |
| 80/tcp | HTTP: web không mã hoá | [NW13](/bai/http-https-ssh) |
| 443/tcp, 443/udp | HTTPS; bản UDP dùng cho HTTP/3 | [NW13](/bai/http-https-ssh) |
| 3306, 5432 | MySQL, PostgreSQL (cơ sở dữ liệu) | |

File này chỉ là **bảng tra tên**: ghi `http 80/tcp` không có nghĩa máy đang chạy web. Cổng nào đang thật sự mở thì xem bằng `ss` ở phần dưới.

Chú ý cổng **53 có cả tcp và udp**: TCP và UDP là hai bộ cổng **riêng**. Cổng 53/tcp và cổng 53/udp là hai cửa khác nhau, có thể do hai chương trình khác nhau nghe.

### Ba dải cổng

| Dải | Tên | Dùng cho |
|---|---|---|
| 0 – 1023 | Cổng hệ thống (well-known) | Dịch vụ phổ biến: 22, 53, 80, 443... |
| 1024 – 49151 | Cổng đăng ký (registered) | Phần mềm đăng ký với IANA: 3306 MySQL, 5432 PostgreSQL, 8080... |
| 49152 – 65535 | Cổng động (dynamic) | Không đăng ký cho ai, dành cho cổng tạm |

Đây là cách chia của IANA, tổ chức quản lý số hiệu trên Internet (RFC 6335).

### Cổng dưới 1024 cần quyền root

Trên Linux, chỉ root mới được nghe ở cổng nhỏ hơn 1024. Thử chạy web Python ở cổng 80 bằng user thường (lệnh `python3 -m http.server` đã gặp ở [NW3](/bai/client-server)):

```bash
python3 -m http.server 80
```

```text
    self.socket.bind(self.server_address)
PermissionError: [Errno 13] Permission denied
```

`bind` là bước xin hệ điều hành cho nghe ở cổng 80, và bị từ chối. Mốc 1024 do tham số nhân `net.ipv4.ip_unprivileged_port_start` quyết định, đọc bằng `sysctl` ([NW4](/bai/thiet-bi-mang)):

```bash
sysctl net.ipv4.ip_unprivileged_port_start
```

```text
net.ipv4.ip_unprivileged_port_start = 1024
```

Vì vậy nginx phải khởi động bằng root để mở cổng 80. Đổi sang `python3 -m http.server 8000` thì user thường chạy được (như ở [NW3](/bai/client-server)).

```nho
cổng → số 0–65535, chỉ ra gói tin thuộc chương trình nào
IP + cổng → đúng máy + đúng chương trình
http:// → cổng 80; https:// → cổng 443; ghi :8080 để đổi cổng
/etc/services → bảng tên cổng, không phải danh sách cổng đang mở
cổng < 1024 → phải là root mới nghe được
```

## Máy khách cũng có cổng: cổng tạm

Khi A gọi `curl http://203.0.113.80/`, gói tin có **cổng đích** 80. Nó cũng phải có **cổng nguồn**, để máy chủ biết trả lời về đâu. Cổng nguồn do hệ điều hành của A tự chọn, gọi là **cổng tạm** (ephemeral port), dùng xong kết nối thì trả lại.

Linux chọn cổng tạm trong dải sau:

```bash
cat /proc/sys/net/ipv4/ip_local_port_range
```

```text
32768	60999
```

Dải này của Linux khác dải "cổng động" 49152–65535 của IANA ở trên. Hai cách chia cùng tồn tại; Linux dùng dải của mình.

### Năm thứ xác định một kết nối

Mở hai lượt tải cùng lúc từ A tới cùng một máy chủ, rồi xem các kết nối TCP đang mở bằng `ss -tn`:

```bash
curl -s --limit-rate 200k -o /dev/null http://203.0.113.80/file10mb.bin &
curl -s --limit-rate 200k -o /dev/null http://203.0.113.80/file10mb.bin &
ss -tn
```

| Phần | Ý nghĩa |
|---|---|
| `--limit-rate 200k` | Tải chậm lại, tối đa 200 KB mỗi giây, để kết nối còn mở đủ lâu mà xem |
| `-o /dev/null` | Vứt file tải về ([MR24](/bai/kiem-tra-mang)) |
| `&` cuối dòng | Chạy lệnh ở nền, trả dấu nhắc ngay để gõ lệnh tiếp ([MR15](/bai/tien-trinh)) |
| `ss -tn` | `-t` chỉ TCP, `-n` in số; không có `-l` nên in các kết nối **đang mở**, không in cổng đang nghe |

Trên máy A:

```text
State Recv-Q Send-Q Local Address:Port  Peer Address:PortProcess
ESTAB 331984 0       192.168.1.10:58542 203.0.113.80:80         
ESTAB 569864 0       192.168.1.10:58544 203.0.113.80:80         
```

Hai kết nối chỉ khác nhau ở **cổng nguồn** (`58542` và `58544`). Một kết nối được nhận ra bằng đủ năm thứ:

| Thứ | Kết nối 1 | Kết nối 2 |
|---|---|---|
| Giao thức | TCP | TCP |
| IP nguồn | 192.168.1.10 | 192.168.1.10 |
| **Cổng nguồn** | **58542** | **58544** |
| IP đích | 203.0.113.80 | 203.0.113.80 |
| Cổng đích | 80 | 80 |

Bộ năm này gọi là **socket** của kết nối. Gói trả lời từ máy chủ mang cổng đích 58542 hay 58544, nhờ đó A biết đưa nó cho curl nào.

Phía máy chủ nhìn cùng hai kết nối ấy:

```text
State Recv-Q Send-Q  Local Address:Port Peer Address:Port Process
ESTAB 0      1061808  203.0.113.80:80    203.0.113.2:58544       
ESTAB 0      1976520  203.0.113.80:80    203.0.113.2:58542
```

Cả hai đều ở **cổng 80** của máy chủ. Một cổng phục vụ được hàng nghìn khách cùng lúc, vì mỗi kết nối khác nhau ở phía bên kia. (Địa chỉ bên kia là `203.0.113.2` của router chứ không phải `192.168.1.10`, như đã thấy trong log nginx ở [NW3](/bai/client-server). Lý do là NAT, học ở [NW12](/bai/dns-nat).)

Hai cột Recv-Q và Send-Q với kết nối đang mở (ESTAB) nghĩa là:

| Cột | Nghĩa khi ESTAB | Ở đây |
|---|---|---|
| Recv-Q | Số byte đã tới máy nhưng chương trình **chưa đọc** | Bên A lớn vì `--limit-rate` bắt curl đọc chậm |
| Send-Q | Số byte đã gửi nhưng bên kia **chưa xác nhận** đã nhận | Bên máy chủ lớn: nginx gửi nhanh hơn A chịu nhận |

```nho
cổng tạm → cổng nguồn máy khách tự chọn, dải 32768–60999
socket → giao thức + IP nguồn + cổng nguồn + IP đích + cổng đích
một cổng 80 → phục vụ nhiều khách, mỗi khách khác nhau ở IP/cổng nguồn
ss -tn → các kết nối TCP đang mở
```

## Xem cổng đang nghe: ss -tulnp

Lệnh trong ghi chú của bạn, chạy trên router của mạng thử. Thêm `-4` để chỉ in IPv4 cho gọn:

```bash
sudo ss -4 -tulnp
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root; cần để `-p` thấy chương trình của user khác | [Bài 8](/bai/sudo-va-root) |
| `ss` | **S**ocket **s**tatistics: liệt kê socket | [MR24](/bai/kiem-tra-mang) |
| `-4` | Chỉ IPv4 | |
| `-t` | Socket TCP | [MR24](/bai/kiem-tra-mang) |
| `-u` | Socket UDP | [MR24](/bai/kiem-tra-mang) |
| `-l` | Chỉ socket đang **nghe** (chờ người khác tới) | [MR24](/bai/kiem-tra-mang) |
| `-n` | In số IP, số cổng; không đổi `53` thành `domain` | [MR24](/bai/kiem-tra-mang) |
| `-p` | In chương trình nào giữ socket | [MR24](/bai/kiem-tra-mang) |

```text
Netid State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess                         
udp   UNCONN 0      0        192.168.1.1:53        0.0.0.0:*    users:(("dnsmasq",pid=95,fd=6))
udp   UNCONN 0      0       0.0.0.0%eth0:67        0.0.0.0:*    users:(("dnsmasq",pid=95,fd=4))
tcp   LISTEN 0      32       192.168.1.1:53        0.0.0.0:*    users:(("dnsmasq",pid=95,fd=7))
```

Router chạy một chương trình `dnsmasq` làm cả DNS (cổng 53) lẫn DHCP (cổng 67).

| Cột | Ví dụ | Nghĩa |
|---|---|---|
| Netid | `udp`, `tcp` | Giao thức |
| State | `LISTEN` | TCP đang nghe, chờ kết nối |
| | `UNCONN` | UDP không có kết nối (UDP không bắt tay nên không có trạng thái "nghe" như TCP, xem phần UDP) |
| Recv-Q | `0` | Với LISTEN: số kết nối đã bắt tay xong, đang **xếp hàng** chờ chương trình nhận. `0` là không ai phải chờ |
| Send-Q | `32` | Với LISTEN: **hàng chờ tối đa** (backlog). Hàng đầy thì kết nối mới không được nhận ngay |
| Local Address:Port | `192.168.1.1:53` | Nghe ở địa chỉ nào, cổng nào. Chỉ nhận gói gửi tới đúng `192.168.1.1` |
| | `0.0.0.0%eth0:67` | `0.0.0.0` là **mọi địa chỉ** của máy; `%eth0` là chỉ trên card `eth0` |
| Peer Address:Port | `0.0.0.0:*` | Bên kia: chưa có ai, ai tới cũng được |
| Process | `users:(("dnsmasq",pid=95,fd=6))` | Tên chương trình, mã tiến trình ([MR15](/bai/tien-trinh)), số `fd` là "số hiệu file" chương trình dùng để đọc/ghi socket này |

Ba dòng cho thấy rõ ý ở trên: `53` xuất hiện **hai lần**, một lần UDP, một lần TCP. DNS dùng UDP là chính, dùng TCP khi câu trả lời quá lớn.

### Dòng nginx trong ghi chú

Trên máy chủ web:

```bash
sudo ss -tlnp
```

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess                                                                                                               
LISTEN 0      511          0.0.0.0:80        0.0.0.0:*    users:(("nginx",pid=92,fd=5),("nginx",pid=91,fd=5),("nginx",pid=90,fd=5),("nginx",pid=89,fd=5),("nginx",pid=88,fd=5))
LISTEN 0      5            0.0.0.0:8080      0.0.0.0:*    users:(("python3",pid=339,fd=3))                                                                                     
LISTEN 0      511             [::]:80           [::]:*    users:(("nginx",pid=92,fd=6),("nginx",pid=91,fd=6),("nginx",pid=90,fd=6),("nginx",pid=89,fd=6),("nginx",pid=88,fd=6))
```

| Chỗ | Nghĩa |
|---|---|
| Send-Q `511` | Backlog nginx xin. 511 là mặc định của nginx trên Linux |
| Send-Q `5` | Web Python xin backlog 5 (mặc định của thư viện `http.server`). So với 511 thấy ngay mỗi chương trình tự chọn |
| `0.0.0.0:80` | Nhận kết nối IPv4 tới mọi địa chỉ của máy, cổng 80 |
| `[::]:80` | Như trên nhưng cho **IPv6**. `[::]` là "mọi địa chỉ IPv6" |
| 5 lần `nginx` | Nginx có một tiến trình chính và vài tiến trình con (worker); tất cả cùng dùng socket này |

Ghi chú của bạn viết `[::]` "thường bao gồm cả IPv4". Điều đó đúng với một số chương trình, nhưng **không đúng với nginx ở đây**: nginx mặc định cho socket `[::]` chỉ nhận IPv6, nên phải có thêm dòng `0.0.0.0:80` cho IPv4. Nếu `[::]:80` đã nhận cả IPv4 thì dòng `0.0.0.0:80` không mở được, vì cổng 80 IPv4 đã bị chiếm.

Chỗ khác cần nhớ: `0.0.0.0` khác `127.0.0.1`. Nghe ở `127.0.0.1` thì **chỉ chính máy đó** gọi được; máy khác trong mạng không vào được ([MR24](/bai/kiem-tra-mang)).

```nho
sudo ss -tulnp → cổng nào đang mở, TCP hay UDP, chương trình nào
LISTEN → TCP đang chờ kết nối; UNCONN → socket UDP
Send-Q của LISTEN → backlog (nginx 511)
0.0.0.0 / [::] → mọi địa chỉ IPv4 / IPv6; 127.0.0.1 → chỉ máy mình
```

## TCP: có kết nối, đảm bảo đủ và đúng thứ tự

**TCP** (Transmission Control Protocol) là cách gửi **có kết nối**: hai bên chào hỏi trước, rồi mới gửi dữ liệu, và mỗi phần dữ liệu đều được xác nhận đã nhận. Giống gọi điện thoại: bấm gọi, bên kia nhấc máy, "alo" qua lại xong mới nói chuyện.

TCP hứa ba điều:

| TCP đảm bảo | Bằng cách |
|---|---|
| Không mất | Bên nhận gửi **ACK** (xác nhận). Gửi mà lâu không thấy ACK thì gửi lại |
| Đúng thứ tự | Mỗi byte có **số thứ tự** (seq). Gói tới lộn xộn thì bên nhận xếp lại theo số |
| Không dồn quá sức bên nhận | Bên nhận báo còn nhận được bao nhiêu (cửa sổ, `win`); bên gửi không gửi quá mức đó |

### Xem tận mắt một kết nối TCP

Trên máy A, bắt các gói TCP cổng 80 bằng `tcpdump` ([NW2](/bai/goi-tin)) ở một terminal, rồi gọi web ở terminal khác:

```bash
sudo tcpdump -i eth0 -n -c 10 "tcp port 80"
curl -s http://203.0.113.80/
```

| Phần | Ý nghĩa |
|---|---|
| `-i eth0` | Bắt trên card `eth0` |
| `-n` | In số IP, số cổng |
| `-c 10` | Bắt đủ 10 gói rồi dừng |
| `"tcp port 80"` | Bộ lọc: chỉ gói TCP có cổng nguồn hoặc cổng đích là 80 |

Mười gói bắt được (đánh số ở đầu cho dễ nói, tcpdump không in số này):

```text
1 15:36:28.166902 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [S], seq 683445783, win 64240, options [mss 1460,sackOK,TS val 4129125247 ecr 0,nop,wscale 10], length 0
2 15:36:28.167142 IP 203.0.113.80.80 > 192.168.1.10.59028: Flags [S.], seq 331086486, ack 683445784, win 65160, options [mss 1460,sackOK,TS val 3758884751 ecr 4129125247,nop,wscale 10], length 0
3 15:36:28.167193 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [.], ack 1, win 63, options [nop,nop,TS val 4129125247 ecr 3758884751], length 0
4 15:36:28.167416 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [P.], seq 1:76, ack 1, win 63, options [nop,nop,TS val 4129125247 ecr 3758884751], length 75: HTTP: GET / HTTP/1.1
5 15:36:28.167522 IP 203.0.113.80.80 > 192.168.1.10.59028: Flags [.], ack 76, win 64, options [nop,nop,TS val 3758884752 ecr 4129125247], length 0
6 15:36:28.168248 IP 203.0.113.80.80 > 192.168.1.10.59028: Flags [P.], seq 1:279, ack 76, win 64, options [nop,nop,TS val 3758884752 ecr 4129125247], length 278: HTTP: HTTP/1.1 200 OK
7 15:36:28.168301 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [.], ack 279, win 63, options [nop,nop,TS val 4129125248 ecr 3758884752], length 0
8 15:36:28.168748 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [F.], seq 76, ack 279, win 63, options [nop,nop,TS val 4129125249 ecr 3758884752], length 0
9 15:36:28.168902 IP 203.0.113.80.80 > 192.168.1.10.59028: Flags [F.], seq 279, ack 77, win 64, options [nop,nop,TS val 3758884753 ecr 4129125249], length 0
10 15:36:28.168922 IP 192.168.1.10.59028 > 203.0.113.80.80: Flags [.], ack 280, win 63, options [nop,nop,TS val 4129125249 ecr 3758884753], length 0
```

Đọc một dòng, lấy dòng 1:

| Phần | Nghĩa |
|---|---|
| `15:36:28.166902` | Giờ bắt được gói |
| `192.168.1.10.59028` | IP nguồn `192.168.1.10`, **cổng nguồn** `59028` (số cuối sau dấu chấm là cổng). Đây là cổng tạm |
| `>` | Chiều gửi |
| `203.0.113.80.80` | IP đích, **cổng đích** `80` |
| `Flags [S]` | Các cờ TCP bật trong gói (bảng dưới) |
| `seq 683445783` | Số thứ tự bắt đầu, mỗi bên tự chọn ngẫu nhiên |
| `win 64240` | Cửa sổ: còn nhận được bao nhiêu byte |
| `mss 1460` | Mỗi gói chở tối đa 1460 byte dữ liệu = 1500 (MTU, [NW2](/bai/goi-tin)) − 20 (header IP) − 20 (header TCP) |
| `length 0` | Gói này không chở dữ liệu, chỉ có header |

Phần `options [...]` còn lại là các tuỳ chọn kỹ thuật của TCP, người mới bỏ qua được.

Các cờ tcpdump in ra:

| tcpdump in | Cờ | Nghĩa |
|---|---|---|
| `S` | SYN | Xin mở kết nối, báo số thứ tự bắt đầu |
| `.` | ACK | Xác nhận đã nhận tới đâu |
| `S.` | SYN + ACK | Đồng ý mở, kèm xác nhận |
| `P.` | PUSH + ACK | Có dữ liệu, đưa ngay cho chương trình |
| `F.` | FIN + ACK | Tôi gửi xong rồi, xin đóng |
| `R.` | RST + ACK | Từ chối hoặc huỷ kết nối ngay |

### Từng bước của kết nối

```minhhoa
  Máy A (curl)                          Máy chủ (nginx)
      |                                       |
  1   |--- SYN  seq=683445783 -------------->|  xin mở kết nối
  2   |<-- SYN-ACK  ack=683445784 -----------|  đồng ý
  3   |--- ACK ----------------------------->|  xong bắt tay
      |                                       |
  4   |--- GET / (75 byte) ----------------->|  gửi yêu cầu
  5   |<-- ACK 76 ---------------------------|  đã nhận 75 byte
  6   |<-- 200 OK (278 byte) ----------------|  gửi trả lời
  7   |--- ACK 279 ------------------------->|  đã nhận 278 byte
      |                                       |
  8   |--- FIN ----------------------------->|  A xong, xin đóng
  9   |<-- FIN + ACK ------------------------|  máy chủ cũng xong
  10  |--- ACK ----------------------------->|  đóng hẳn
```

| Gói | Chuyện gì xảy ra |
|---|---|
| 1, 2, 3 | **Bắt tay ba bước**. A báo số bắt đầu `683445783`; máy chủ trả `ack 683445784` = số của A **cộng 1**, nghĩa là "đã nhận lời chào của anh", kèm số bắt đầu của chính nó. A gửi ACK xác nhận lại. Từ gói 3, tcpdump in số **tương đối** (đếm từ 0) cho dễ đọc, nên thấy `ack 1` |
| 4 | Dữ liệu đầu tiên: `seq 1:76`, `length 75` = 75 byte yêu cầu `GET / HTTP/1.1` |
| 5 | Máy chủ báo `ack 76`: "đã nhận đủ tới byte 75, chờ byte 76" |
| 6 | Máy chủ gửi 278 byte trả lời `HTTP/1.1 200 OK` (header và trang 33 byte) |
| 7 | A báo `ack 279`: nhận đủ 278 byte |
| 8, 9, 10 | **Đóng kết nối**. Mỗi bên gửi FIN và được bên kia xác nhận. Ở đây máy chủ gộp ACK với FIN của mình nên chỉ có 3 gói thay vì 4 |

Vì sao phải bắt tay trước? Để **cả hai chiều** đều được thử: A biết máy chủ nghe được và trả lời được; máy chủ biết A nhận được. Đồng thời hai bên báo cho nhau số thứ tự bắt đầu, dùng để xếp và xác nhận dữ liệu về sau.

Cái giá: trước khi gửi được 75 byte dữ liệu, phải tốn **ba gói** bắt tay, và cuối cùng thêm ba gói đóng.

### Cổng không ai nghe: RST

Gọi cổng 81, nơi không có chương trình nào nghe, vừa bắt gói:

```bash
sudo tcpdump -i eth0 -n -c 2 "tcp port 81"
curl -sS http://203.0.113.80:81/
```

`-S` đi cùng `-s` để vẫn in lỗi ([MR24](/bai/kiem-tra-mang)).

```text
15:36:37.236198 IP 192.168.1.10.44610 > 203.0.113.80.81: Flags [S], seq 3369601273, win 64240, options [mss 1460,sackOK,TS val 3104001032 ecr 0,nop,wscale 10], length 0
15:36:37.236389 IP 203.0.113.80.81 > 192.168.1.10.44610: Flags [R.], seq 0, ack 3369601274, win 0, length 0
```

```text
curl: (7) Failed to connect to 203.0.113.80 port 81 after 0 ms: Couldn't connect to server
```

A gửi SYN, máy chủ trả ngay **RST**: "không có ai ở cổng này". curl báo lỗi sau **0 ms**, mã lỗi 7.

So với ở [NW4](/bai/thiet-bi-mang), khi tường lửa của máy chủ **vứt** gói: không có gì trả về, curl phải chờ tới hết giờ (mã 28). Hai kiểu lỗi này giúp đoán nguyên nhân:

| curl thấy | Gói trả về | Thường do |
|---|---|---|
| Lỗi ngay (`Couldn't connect`, `Connection refused`) | RST | Máy chủ sống nhưng **không có chương trình nghe** cổng đó: dịch vụ chưa chạy, sai cổng |
| Treo tới hết giờ (`timed out`) | Không có gì | **Tường lửa vứt gói**, hoặc máy đích không tới được |

```nho
TCP → bắt tay SYN, SYN-ACK, ACK rồi mới gửi dữ liệu
seq / ack → đánh số từng byte, xác nhận đã nhận tới đâu
FIN → đóng kết nối nhẹ nhàng; RST → từ chối ngay
lỗi ngay → cổng không ai nghe; treo → tường lửa vứt gói
```

## UDP: gửi luôn, không bắt tay

**UDP** (User Datagram Protocol) là cách gửi **không kết nối**: có dữ liệu là gửi ngay một gói, không chào hỏi, không xác nhận. Giống gửi một tấm bưu thiếp: bỏ vào hộp thư là xong, không biết chắc tới hay chưa.

Truy vấn DNS là ví dụ điển hình. Trên A, bắt gói UDP cổng 53 rồi hỏi router địa chỉ của `web.lab` bằng `dig` ([MR25](/bai/dns-phia-may-khach)):

```bash
sudo tcpdump -i eth0 -n -c 2 "udp port 53"
dig @192.168.1.1 web.lab +short
```

| Phần | Ý nghĩa |
|---|---|
| `"udp port 53"` | Chỉ gói UDP cổng 53 |
| `dig` | Hỏi DNS |
| `@192.168.1.1` | Hỏi thẳng máy chủ DNS này (ở đây là router) |
| `web.lab` | Tên cần tra |
| `+short` | Chỉ in kết quả, bỏ phần giải thích |

```text
203.0.113.80
```

```text
15:36:39.879093 IP 192.168.1.10.36640 > 192.168.1.1.53: 1502+ [1au] A? web.lab. (48)
15:36:39.879392 IP 192.168.1.1.53 > 192.168.1.10.36640: 1502* 1/0/1 A 203.0.113.80 (52)
```

Chỉ **hai gói**: một hỏi, một trả lời.

| Phần | Nghĩa |
|---|---|
| `192.168.1.10.36640 > 192.168.1.1.53` | A gửi từ cổng tạm `36640` tới cổng 53 của router |
| `1502` | Số hiệu câu hỏi; câu trả lời mang cùng số để A ghép đúng cặp |
| `A? web.lab.` | Hỏi: bản ghi `A` (địa chỉ IPv4) của `web.lab` là gì? |
| `A 203.0.113.80` | Trả lời: `203.0.113.80` |
| `(48)`, `(52)` | Số byte dữ liệu trong gói hỏi, gói trả lời |

Các ký hiệu nhỏ còn lại (`+`, `*`, `[1au]`, `1/0/1`) là cờ và số lượng bản ghi của DNS, học kỹ ở [NW12](/bai/dns-nat).

Không có SYN, không có ACK, không có FIN. Mất gói thì sao? UDP **không** tự gửi lại. Chương trình phải tự lo: `dig` chờ 5 giây không thấy trả lời thì tự hỏi lại, tổng cộng thử tối đa 3 lần.

So sánh: hỏi DNS qua UDP tốn 2 gói. Nếu qua TCP thì thêm 3 gói bắt tay, rồi các gói ACK và đóng kết nối, cho một câu hỏi chỉ 48 byte.

## So sánh TCP và UDP

| | TCP | UDP |
|---|---|---|
| Kết nối | Bắt tay trước khi gửi | Không, gửi luôn |
| Mất gói | Tự gửi lại | Không gửi lại; chương trình tự lo |
| Thứ tự | Xếp lại đúng thứ tự | Không đảm bảo |
| Header | Tối thiểu 20 byte | 8 byte |
| Độ trễ khi bắt đầu | Thêm một lượt đi-về để bắt tay | Không |
| Trong `ss` | `LISTEN`, `ESTAB`... | `UNCONN` |
| Dùng cho | Web (HTTP/1.1, HTTP/2), SSH, tải file, email, cơ sở dữ liệu | DNS, DHCP, gọi điện, video trực tiếp, game |

Chọn thế nào:

- **TCP** khi thiếu một byte là hỏng: trang web, file tải về, lệnh SSH.
- **UDP** khi cần nhanh và mất một ít không sao, hoặc chương trình tự lo được: gọi video mất một khung hình thì bỏ qua, chờ gửi lại còn tệ hơn; DNS câu hỏi nhỏ, mất thì hỏi lại.

**HTTP/3** chạy trên **QUIC**, mà QUIC chạy trên **UDP** (vì thế `/etc/services` có dòng `https 443/udp # HTTP/3`). QUIC tự làm phần đảm bảo không mất, đúng thứ tự ở bên trong, thay cho TCP.

## Mở cổng trên tường lửa: ufw allow 22/tcp

Lệnh trong ghi chú của bạn, đã học ở [MR27](/bai/bao-mat-may-chu):

```bash
sudo ufw allow 22/tcp
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Quyền root | [Bài 8](/bai/sudo-va-root) |
| `ufw` | Tường lửa của Ubuntu | [MR27](/bai/bao-mat-may-chu) |
| `allow` | Cho phép đi vào | [MR27](/bai/bao-mat-may-chu) |
| `22` | Cổng SSH | |
| `/tcp` | Chỉ TCP. Không ghi thì mở **cả** 22/tcp và 22/udp | |

Ghi `/tcp` là đúng ý: SSH chỉ dùng TCP, mở thêm 22/udp là mở thừa một cửa.

Tường lửa và `ss` trả lời hai câu khác nhau:

| Câu hỏi | Xem bằng |
|---|---|
| Có chương trình nào **nghe** cổng 22 không? | `sudo ss -tlnp` |
| Tường lửa có **cho gói đi vào** cổng 22 không? | `sudo ufw status` |

Muốn vào được dịch vụ thì **cả hai** phải "có".

## Thực hành

1. Trên máy bạn chạy `sudo ss -tulnp`. Tìm một dòng `LISTEN` ở `127.0.0.1` hoặc `127.0.0.53`, và một dòng ở `0.0.0.0` (nếu có). Dòng nào máy khác trong mạng gọi vào được?

   <details>
   <summary>Xem đáp án</summary>

   Dòng `0.0.0.0:<cổng>` nhận kết nối tới mọi địa chỉ của máy, nên máy khác gọi được (nếu tường lửa cho). Dòng `127.0.0.1` hay `127.0.0.53` (dịch vụ DNS nội bộ trên Ubuntu, [MR25](/bai/dns-phia-may-khach)) chỉ chính máy đó gọi được.

   </details>

2. Mở trình duyệt vào một trang web bất kỳ, rồi chạy `ss -tn`. Cột Peer có cổng nào xuất hiện nhiều? Cột Local có cổng gì?

   <details>
   <summary>Xem đáp án</summary>

   Peer chủ yếu là cổng `443` (HTTPS). Local là các cổng tạm trong dải `32768–60999`, mỗi kết nối một cổng khác nhau.

   </details>

3. `curl http://IP:3000` báo `Couldn't connect to server` ngay lập tức. `curl http://IP:5000` thì chờ rất lâu rồi báo `timed out`. Đoán nguyên nhân từng trường hợp.

   <details>
   <summary>Xem đáp án</summary>

   Cổng 3000: máy chủ trả RST, tức máy sống nhưng không có chương trình nào nghe cổng 3000 (dịch vụ chưa chạy hoặc sai cổng). Cổng 5000: không có gì trả về, thường do tường lửa vứt gói.

   </details>

4. Trong kết quả tcpdump, máy khách gửi `seq 1:1449, length 1448`. Gói ACK tiếp theo của máy chủ sẽ ghi `ack` bao nhiêu?

   <details>
   <summary>Xem đáp án</summary>

   `ack 1449`: đã nhận đủ byte 1 tới 1448, đang chờ byte 1449.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Cổng | Số 0–65535 chỉ ra chương trình; TCP và UDP có bộ cổng riêng |
| Cổng hay gặp | 22 SSH, 53 DNS, 67/68 DHCP, 80 HTTP, 443 HTTPS |
| Cổng tạm | Cổng nguồn máy khách, Linux chọn trong 32768–60999 |
| Socket | Giao thức + IP/cổng nguồn + IP/cổng đích |
| `sudo ss -tulnp` | Cổng đang nghe; LISTEN/UNCONN; Send-Q của LISTEN là backlog |
| TCP | Bắt tay SYN, SYN-ACK, ACK; seq/ack; tự gửi lại; FIN đóng, RST từ chối |
| UDP | Gửi luôn, không xác nhận; DNS, DHCP, video, HTTP/3 (QUIC) |

**Học kỹ:** khái niệm cổng, các cổng 22/53/80/443, đọc được `ss -tulnp`, ba gói bắt tay TCP, khác nhau giữa TCP và UDP, phân biệt lỗi RST với lỗi treo.

**Biết qua:** ba dải cổng của IANA, các tuỳ chọn trong `options [...]` của tcpdump, chi tiết cờ DNS trong gói UDP.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 6335](https://www.rfc-editor.org/rfc/rfc6335.html): ba dải cổng 0–1023, 1024–49151, 49152–65535.
- [IANA: Service Name and Port Number Registry](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml): danh sách cổng đã đăng ký.
- [RFC 9293](https://www.rfc-editor.org/rfc/rfc9293.html): chuẩn TCP: bắt tay ba bước, seq/ack, FIN, RST.
- [RFC 768](https://www.rfc-editor.org/rfc/rfc768.html): chuẩn UDP: header 8 byte, không đảm bảo tới nơi.
- [Tài liệu nhân Linux: ip-sysctl](https://docs.kernel.org/networking/ip-sysctl.html): `ip_local_port_range` 32768–60999, `ip_unprivileged_port_start` 1024.
- [nginx: listen](https://nginx.org/en/docs/http/ngx_http_core_module.html#listen): backlog mặc định 511, `ipv6only` bật mặc định.
- [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html): lệnh `ss`.
- [curl: exit codes](https://curl.se/docs/manpage.html): mã lỗi 7 (không kết nối được), 28 (hết giờ).
- [BIND 9: dig](https://bind9.readthedocs.io/en/latest/manpages.html): `dig` chờ 5 giây, thử 3 lần.
- [RFC 9000](https://www.rfc-editor.org/rfc/rfc9000.html): QUIC chạy trên UDP (2021).
- [RFC 9114](https://www.rfc-editor.org/rfc/rfc9114.html): HTTP/3 chạy trên QUIC (2022).
