---
summary: Ba giao thức tầng ứng dụng dùng hằng ngày. HTTP là chữ gửi qua lại theo kiểu hỏi - đáp, có phương thức, mã trạng thái, header, ai đứng giữa đường cũng đọc được. HTTPS bọc HTTP trong TLS để mã hoá, giữ toàn vẹn và xác thực máy chủ bằng chứng chỉ (CERT) do CA ký; đọc chứng chỉ thật bằng curl -v và openssl. SSH là kênh mã hoá để quản trị máy từ xa, xác thực bằng mật khẩu hoặc cặp khoá.
minutes: 55
commands: [curl -v, curl -sI, curl -w, nc, openssl s_client, openssl x509, ssh]
quiz:
  - q: "Trong dòng `HTTP/1.1 404 Not Found`, số 404 thuộc nhóm nào?"
    options: ["2xx: thành công", "3xx: chuyển hướng", "4xx: lỗi phía máy khách (ở đây là đường dẫn không có)", "5xx: lỗi máy chủ"]
    answer: 2
    explain: "4xx là yêu cầu có vấn đề: 404 không có, 403 bị cấm, 405 sai phương thức. 5xx là máy chủ hỏng, ví dụ 502 khi chương trình phía sau nginx không chạy."
  - q: "Bắt gói trên đường truyền, HTTP và HTTPS khác nhau thế nào?"
    options: ["Giống nhau", "HTTP đọc được nguyên văn nội dung; HTTPS chỉ thấy byte đã mã hoá (tên miền trong gói chào đầu vẫn có thể thấy)", "HTTPS đọc được, HTTP thì không", "Không bắt được HTTPS"]
    answer: 1
    explain: "tcpdump -A trên cổng 80 in ra cả trang web. Trên cổng 443 nội dung là byte vô nghĩa; chỉ tên miền (SNI) trong gói Client Hello còn đọc được."
  - q: "curl báo `SSL certificate problem: unable to get local issuer certificate`. Nghĩa là gì?"
    options: ["Máy chủ tắt", "Chứng chỉ do một CA mà máy bạn không tin ký (ví dụ chứng chỉ tự ký)", "Sai mật khẩu", "Mạng chậm"]
    answer: 1
    explain: "curl không lần được từ chứng chỉ của máy chủ về một CA gốc có trong kho tin cậy (/etc/ssl/certs). Kết nối bị dừng vì không chắc máy chủ là thật."
  - q: "Chứng chỉ (CERT) của một trang HTTPS chứa những gì?"
    options: ["Mật khẩu của trang", "Tên miền, khoá công khai của máy chủ, ai cấp (CA), ngày hiệu lực, chữ ký của CA", "Nội dung trang web", "Địa chỉ MAC của máy chủ"]
    answer: 1
    explain: "Giống căn cước: tên (tên miền), ảnh (khoá công khai), nơi cấp (CA), hạn dùng, con dấu (chữ ký số). Khoá bí mật không bao giờ nằm trong chứng chỉ."
  - q: "Lần đầu SSH vào một máy, ssh hỏi có tin fingerprint của máy đó không. Vì sao HTTPS không hỏi vậy?"
    options: ["HTTPS không xác thực máy chủ", "HTTPS dựa vào CA đã ký chứng chỉ; SSH thường không có CA nên hỏi người dùng lần đầu rồi nhớ vào ~/.ssh/known_hosts", "SSH không mã hoá", "Vì SSH dùng UDP"]
    answer: 1
    explain: "Cả hai đều kiểm tra máy chủ, khác ở chỗ ai bảo đảm: HTTPS nhờ CA, SSH nhờ bạn xác nhận lần đầu và known_hosts các lần sau."
---

Đây là tầng trên cùng của mô hình TCP/IP ([NW5](/bai/mo-hinh-osi-tcp-ip)): các giao thức mà chương trình dùng để nói chuyện với nhau. Ba giao thức bạn gặp nhiều nhất:

| Giao thức | Cổng ([NW10](/bai/port-tcp-udp)) | Dùng để |
|---|---|---|
| HTTP | 80/tcp | Web, API, không mã hoá |
| HTTPS | 443/tcp | Web, API, có mã hoá (HTTP bên trong TLS) |
| SSH | 22/tcp | Đăng nhập, quản trị máy từ xa, có mã hoá |

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet): máy A `192.168.1.10` gọi máy chủ nginx `203.0.113.80`, có tên `web.lab` do DNS của router trả ([NW12](/bai/dns-nat)). Phần chứng chỉ thật chạy trên một laptop nối Internet.

## HTTP: hỏi và đáp bằng chữ

**HTTP** (HyperText Transfer Protocol) là luật để máy khách (trình duyệt, `curl`) **hỏi** và máy chủ web (nginx) **đáp** ([NW3](/bai/client-server)). Mỗi lượt gồm một **yêu cầu** (request) và một **phản hồi** (response). Với HTTP/1.1, cả hai đều là **chữ thường**, người đọc được.

### Tự gõ một yêu cầu HTTP

Để thấy HTTP chỉ là chữ, gửi tay một yêu cầu bằng `nc` (netcat, mở kết nối TCP rồi gửi đúng những gì nhận từ đầu vào, [MR24](/bai/kiem-tra-mang)):

```bash
printf "GET / HTTP/1.1\r\nHost: 203.0.113.80\r\nConnection: close\r\n\r\n" | nc 203.0.113.80 80
```

| Phần | Ý nghĩa |
|---|---|
| `printf "..."` | In ra đúng chuỗi chữ của yêu cầu ([MR8](/bai/bash-script-dau-tien)) |
| `\r\n` | Hết một dòng theo luật HTTP (hai ký tự "về đầu dòng" và "xuống dòng") |
| `GET / HTTP/1.1` | Dòng đầu: **phương thức** `GET` (lấy), **đường dẫn** `/`, **phiên bản** HTTP/1.1 |
| `Host: 203.0.113.80` | Header bắt buộc của HTTP/1.1: tên máy muốn gọi |
| `Connection: close` | Trả lời xong thì đóng kết nối (để `nc` tự thoát) |
| `\r\n\r\n` | Một dòng trống: báo hết phần header |
| `\|` | Đưa chữ đó vào `nc` ([Bài 13](/bai/chuyen-huong-va-pipe)) |
| `nc 203.0.113.80 80` | Mở kết nối TCP tới cổng 80 của máy chủ, gửi chữ đi, in câu trả lời |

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

Một phản hồi HTTP gồm bốn phần, theo đúng thứ tự:

| Phần | Ở đây | Nghĩa |
|---|---|---|
| Dòng trạng thái | `HTTP/1.1 200 OK` | Phiên bản, **mã trạng thái** `200`, chữ giải thích `OK` |
| Các header | `Server:` … `Accept-Ranges:` | Thông tin kèm theo, mỗi dòng `Tên: giá trị` |
| Dòng trống | | Hết header |
| Thân (body) | `<h1>Xin chao tu may chu web</h1>` | Nội dung: trang HTML, ảnh, JSON... |

Các header hay gặp:

| Header | Nghĩa |
|---|---|
| `Server` | Phần mềm máy chủ: nginx 1.24.0 |
| `Date` | Giờ máy chủ trả lời, luôn theo giờ GMT |
| `Content-Type: text/html` | Thân là trang HTML. Ảnh là `image/png`, API thường là `application/json` |
| `Content-Length: 33` | Thân dài 33 byte (đúng độ dài dòng `<h1>…</h1>` cộng ký tự xuống dòng) |
| `Last-Modified`, `ETag` | Lần sửa cuối, "dấu vân tay" của file: trình duyệt dùng để biết có cần tải lại không |
| `Connection` | Giữ kết nối để hỏi tiếp (`keep-alive`) hay đóng (`close`) |

Yêu cầu cũng có dạng y hệt: dòng đầu (phương thức, đường dẫn, phiên bản), các header, dòng trống, rồi thân (yêu cầu `GET` không có thân). `curl -v` in cả hai chiều, dòng bắt đầu bằng `>` là yêu cầu, `<` là phản hồi, như đã thấy ở [NW3](/bai/client-server).

### Phương thức

| Phương thức | Nghĩa | Ví dụ |
|---|---|---|
| `GET` | Lấy về | Mở một trang |
| `HEAD` | Như `GET` nhưng chỉ lấy header | `curl -I` ([MR24](/bai/kiem-tra-mang)) |
| `POST` | Gửi dữ liệu lên để xử lý | Gửi form đăng nhập, tạo bài viết |
| `PUT` | Ghi đè một thứ ở đường dẫn đó | API sửa thông tin |
| `DELETE` | Xoá | API xoá một mục |

### Mã trạng thái

Ba chữ số; **chữ số đầu** cho biết nhóm:

| Nhóm | Nghĩa | Hay gặp |
|---|---|---|
| 1xx | Thông tin, đang xử lý | Hiếm khi thấy |
| 2xx | Thành công | `200 OK`, `201 Created` |
| 3xx | Chuyển hướng: đi chỗ khác mà lấy | `301 Moved Permanently`, `302 Found`, `304 Not Modified` |
| 4xx | Lỗi phía **máy khách**: yêu cầu sai | `400`, `401`, `403 Forbidden`, `404 Not Found`, `405 Not Allowed` |
| 5xx | Lỗi phía **máy chủ** | `500`, `502 Bad Gateway`, `503`, `504` |

Thử trên mạng thử. Máy chủ `web.lab` được cấu hình để gọi `http://` thì bị chuyển sang `https://`:

```bash
curl -sI http://web.lab/gioi-thieu | grep -E "^(HTTP|Location)"
```

```text
HTTP/1.1 301 Moved Permanently
Location: https://web.lab/gioi-thieu
```

`301` kèm header `Location` chỉ chỗ mới; trình duyệt tự đi theo. Đây là cách gần như mọi trang web đẩy người dùng từ HTTP sang HTTPS.

Lấy riêng mã trạng thái của vài đường dẫn (giải thích `--cacert` ở phần HTTPS bên dưới):

```bash
curl -s -o /dev/null -w "%{http_code}\n" --cacert /tmp/labca.crt https://web.lab/khong-co
curl -s -o /dev/null -w "%{http_code}\n" --cacert /tmp/labca.crt -X POST https://web.lab/
```

| Phần | Ý nghĩa |
|---|---|
| `-s -o /dev/null` | Im lặng, vứt nội dung ([MR24](/bai/kiem-tra-mang)) |
| `-w "%{http_code}\n"` | Chỉ in mã trạng thái rồi xuống dòng ([MR24](/bai/kiem-tra-mang)) |
| `-X POST` | Dùng phương thức `POST` thay cho `GET` mặc định |

Kết quả, cùng lý do nginx ghi trong `/var/log/nginx/error.log` ([MR29](/bai/du-an-may-chu-web)):

| Gọi | Mã | Lý do |
|---|---|---|
| `GET /` | `200` | Có file `index.html` |
| `GET /khong-co` | `404` | `open() "/var/www/html/khong-co" failed (2: No such file or directory)`: không có file đó |
| `GET /rieng/` | `403` | `directory index of "/var/www/html/rieng/" is forbidden`: thư mục không có trang chính, nginx không cho liệt kê |
| `POST /` | `405` | nginx phục vụ file tĩnh, không nhận `POST` |
| `GET /api/` | `502` | `connect() failed (111: Connection refused) while connecting to upstream`: nginx chuyển yêu cầu cho một chương trình phía sau ở cổng 9999, chương trình đó không chạy |

`502` rất hay gặp khi làm web: nginx vẫn sống, chương trình phía sau (Node.js, Python...) chết hoặc sai cổng. Lỗi `Connection refused` chính là RST ở [NW10](/bai/port-tcp-udp).

### Phiên bản HTTP

| Phiên bản | Đặc điểm |
|---|---|
| HTTP/1.1 | Chữ thường, như trên |
| HTTP/2 | Cùng ý nghĩa (phương thức, mã, header) nhưng gửi dạng nhị phân, nhiều yêu cầu song song trên một kết nối. Trình duyệt chỉ dùng nó qua HTTPS |
| HTTP/3 | Như HTTP/2 nhưng chạy trên QUIC, tức trên UDP ([NW10](/bai/port-tcp-udp)) |

Gọi một trang thật, `curl` tự chọn HTTP/2 khi máy chủ hỗ trợ:

```bash
curl -sI https://example.com | head -1
```

```text
HTTP/2 200 
```

### HTTP không an toàn

HTTP là chữ, nên **ai đứng giữa đường** (người cùng Wi-Fi quán cà phê, nhà mạng, một router bị chiếm) cũng đọc được, kể cả mật khẩu gửi qua form. Trên máy A, bắt gói trả lời từ cổng 80 với `-A` (in nội dung gói dạng chữ):

```bash
sudo tcpdump -i eth0 -n -A "tcp src port 80 and tcp[tcpflags] & tcp-push != 0"
```

| Phần | Ý nghĩa |
|---|---|
| `-A` | In phần dữ liệu của gói dưới dạng chữ (**A**SCII); byte không in được hiện thành dấu `.` |
| `tcp src port 80` | Gói đi **từ** cổng 80: phản hồi của máy chủ |
| `tcp[tcpflags] & tcp-push != 0` | Chỉ gói có cờ PUSH, tức gói chở dữ liệu ([NW10](/bai/port-tcp-udp)) |

```text
15:58:58.372303 IP 203.0.113.80.80 > 192.168.1.10.59614: Flags [P.], seq 3438576854:3438577132, ack 109359493, win 64, options [nop,nop,TS val 771056027 ecr 2782661824], length 278: HTTP: HTTP/1.1 200 OK
E..J.R@.?."Y..qP...
.P.............@.?.....
-.a.....HTTP/1.1 200 OK
Server: nginx/1.24.0 (Ubuntu)
Date: Sun, 06 Dec 2026 08:58:58 GMT
Content-Type: text/html
Content-Length: 33
Last-Modified: Sun, 06 Dec 2026 08:10:12 GMT
Connection: keep-alive
ETag: "6b151864-21"
Accept-Ranges: bytes

<h1>Xin chao tu may chu web</h1>
```

Mấy dòng ký tự lộn xộn đầu tiên là header IP, TCP (byte nhị phân). Sau đó là **nguyên văn** phản hồi, cả nội dung trang.

```nho
HTTP → hỏi (request) và đáp (response) bằng chữ, cổng 80
request → phương thức + đường dẫn + phiên bản, header, dòng trống, thân
response → mã trạng thái, header, dòng trống, thân
2xx được / 3xx đi chỗ khác / 4xx máy khách sai / 5xx máy chủ hỏng
502 → nginx sống nhưng chương trình phía sau không chạy
HTTP không mã hoá → ai ở giữa đường cũng đọc được
```

## HTTPS: HTTP bọc trong TLS

**HTTPS** là HTTP chạy bên trong một kênh **TLS** (Transport Layer Security), mặc định ở **cổng 443**. Nội dung HTTP giữ nguyên, chỉ là trước khi gửi được TLS mã hoá. TLS bản hiện hành là 1.3 (RFC 8446, năm 2018); tên cũ của nó là SSL, nên nhiều chỗ vẫn ghi "SSL".

TLS mang lại đúng ba điều ghi chú của bạn liệt kê:

| Mục tiêu | Nghĩa | Nếu không có |
|---|---|---|
| **Mã hoá** (bí mật) | Người ở giữa không đọc được nội dung | Lộ mật khẩu, cookie đăng nhập |
| **Toàn vẹn** | Bị sửa giữa đường thì phát hiện được | Bị chèn quảng cáo, mã độc vào trang |
| **Xác thực** | Chắc chắn đang nói chuyện với đúng máy chủ của tên miền đó | Trang giả mạo đứng giữa đọc hết |

### Bắt gói HTTPS: không đọc được gì

Cùng lệnh `tcpdump -A` như trên nhưng ở cổng 443, trong lúc A gọi `https://web.lab/`. Gói phản hồi chứa trang web (trích mấy dòng đầu):

```text
15:59:08.581521 IP 203.0.113.80.443 > 192.168.1.10.36996: Flags [P.], seq 1395:1695, ack 689, win 64, options [nop,nop,TS val 112752567 ecr 941343385], length 300
E..`.N@.?..F..qP...
......1OL.Q....@.U.....
..w.8.......'5.+.b.4........!..g.....7.i.8..Z.....Dg..Di...s..U.g@.T+..=..B..z. U 	.lr...#.Q.75,.k........DJ..Z.5.,.hDY<
```

Không còn `HTTP/1.1 200 OK`, không còn `Xin chao`: tìm chữ `Xin chao` trong toàn bộ gói bắt được ra **0** dòng. Gói dài 300 byte: đúng 278 byte phản hồi HTTP như trên cộng 22 byte TLS thêm vào để đóng gói và kiểm tra toàn vẹn.

Một chỗ **vẫn đọc được**: gói đầu tiên A gửi (Client Hello) có chữ `web.lab`. Đó là phần SNI, A báo trước tên trang muốn vào để máy chủ chọn đúng chứng chỉ. Nghĩa là người ở giữa **biết bạn vào trang nào**, nhưng **không biết bạn làm gì** trong trang đó.

### TLS bắt đầu thế nào: curl -v

`curl -v` in từng bước TLS. Gọi `https://web.lab/`, rồi trích phần TLS (bỏ mấy dòng tra tên ở đầu, các dòng `[... bytes data]` và phần HTTP ở cuối):

```bash
curl -sv --cacert /tmp/labca.crt https://web.lab/ -o /dev/null
```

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

Đọc theo thứ tự, bằng lời thường:

| Bước | Dòng | Chuyện gì xảy ra |
|---|---|---|
| 1 | `Connected ... port 443` | Kết nối TCP xong (bắt tay ba bước, [NW10](/bai/port-tcp-udp)) |
| 2 | `Client hello` | A chào: tôi biết các cách mã hoá này, tôi muốn vào `web.lab` (SNI), tôi nói được `h2` hoặc `http/1.1` (ALPN) |
| 3 | `Server hello` | Máy chủ chọn cách mã hoá. Hai bên trao đổi số theo thuật toán **X25519** và tự tính ra **cùng một khoá bí mật** mà khoá đó không hề gửi qua mạng |
| 4 | `Certificate` | Máy chủ gửi **chứng chỉ** của nó (đã mã hoá) |
| 5 | `CERT verify` | Máy chủ ký bằng **khoá riêng** của mình, chứng minh nó đúng là chủ chứng chỉ (chứng chỉ thì ai cũng chép được, khoá riêng thì không) |
| 6 | `Finished` (hai chiều) | Hai bên xác nhận không ai sửa gì trong lúc chào hỏi |
| 7 | `TLSv1.3 / TLS_AES_256_GCM_SHA384` | Từ đây dữ liệu HTTP được mã hoá bằng AES-256 với khoá bí mật ở bước 3 |
| 8 | `SSL certificate verify ok` | curl đã kiểm tra chứng chỉ hợp lệ: đúng tên, còn hạn, do CA đáng tin ký |

### Chứng chỉ (CERT) là gì

**Chứng chỉ số** (certificate) giống **thẻ căn cước** của một máy chủ:

| Thẻ căn cước | Chứng chỉ | Trong ví dụ |
|---|---|---|
| Họ tên | Tên miền: `subject` và `subjectAltName` (SAN) | `web.lab` |
| Ảnh để đối chiếu mặt | **Khoá công khai** của máy chủ (khớp với khoá riêng chỉ máy chủ giữ, [MR28](/bai/ssh-va-ma-hoa)) | khoá EC 256 bit |
| Nơi cấp | `issuer`: **CA** (Certificate Authority, tổ chức cấp chứng chỉ) | `Lab CA` |
| Ngày cấp, hạn dùng | `start date`, `expire date` | 6/12/2026 → 6/3/2027 |
| Con dấu | **Chữ ký số** của CA trên toàn bộ thông tin trên | |

curl tin chứng chỉ khi đủ ba điều:

1. **Đúng tên**: tên trong URL có trong SAN của chứng chỉ.
2. **Còn hạn**.
3. **Chữ ký lần được về một CA gốc mà máy tin**. Danh sách CA gốc đáng tin nằm sẵn trong máy, ở `/etc/ssl/certs` (dòng `CApath` ở trên).

`Lab CA` là CA tự tạo cho mạng thử, không có trong `/etc/ssl/certs`. Vì vậy phải dùng `--cacert /tmp/labca.crt` để bảo curl tin thêm nó. Bỏ `--cacert` đi:

```bash
curl -sS https://web.lab/
```

```text
curl: (60) SSL certificate problem: unable to get local issuer certificate
More details here: https://curl.se/docs/sslcerts.html

curl failed to verify the legitimacy of the server and therefore could not
establish a secure connection to it. To learn more about this situation and
how to fix it, please visit the web page mentioned above.
```

curl **dừng hẳn**, không tải trang: nó không tìm được CA nào đáng tin đã ký chứng chỉ này. Trình duyệt sẽ hiện trang cảnh báo đỏ "Kết nối của bạn không phải là kết nối riêng tư".

Gọi bằng IP thay cho tên (có `--cacert`), chứng chỉ chỉ ghi `web.lab`:

```bash
curl -sS --cacert /tmp/labca.crt https://203.0.113.80/
```

```text
curl: (60) SSL: no alternative certificate subject name matches target host name '203.0.113.80'
```

Sai tên cũng bị từ chối, dù chứng chỉ thật và còn hạn.

| Lỗi chứng chỉ hay gặp | Nghĩa |
|---|---|
| `unable to get local issuer certificate`, `self-signed certificate` | Chứng chỉ tự ký hoặc do CA máy bạn không tin ký |
| `no alternative certificate subject name matches` | Tên trong URL không có trong chứng chỉ |
| `certificate has expired` | Chứng chỉ hết hạn: quản trị viên quên gia hạn |

### Chứng chỉ của một trang thật

Xem chứng chỉ của `example.com` bằng `openssl`:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | openssl x509 -noout -subject -issuer -dates -ext subjectAltName
```

| Phần | Ý nghĩa |
|---|---|
| `openssl` | Bộ công cụ mã hoá, TLS, chứng chỉ |
| `s_client` | Đóng vai máy khách TLS: kết nối và in những gì máy chủ gửi |
| `-connect example.com:443` | Kết nối tới máy và cổng này |
| `-servername example.com` | Gửi SNI: tên trang muốn vào |
| `</dev/null` | Không gửi gì thêm, để lệnh tự thoát ([Bài 13](/bai/chuyen-huong-va-pipe)) |
| `2>/dev/null` | Vứt các dòng thông báo phụ ([Bài 13](/bai/chuyen-huong-va-pipe)) |
| `x509` | Đọc một chứng chỉ (X.509 là tên chuẩn của định dạng chứng chỉ) |
| `-noout` | Không in cả khối chứng chỉ mã hoá |
| `-subject`, `-issuer`, `-dates` | In tên chủ, nơi cấp, ngày hiệu lực |
| `-ext subjectAltName` | In phần SAN: các tên chứng chỉ áp dụng |

```text
subject=CN = example.com
issuer=C = US, O = SSL Corporation, CN = Cloudflare TLS Issuing ECC CA 3
notBefore=Nov 24 23:48:34 2026 GMT
notAfter=Feb 22 23:53:08 2027 GMT
X509v3 Subject Alternative Name: 
    DNS:example.com, DNS:*.example.com
```

| Dòng | Nghĩa |
|---|---|
| `subject=CN = example.com` | Chứng chỉ của `example.com` |
| `issuer=... Cloudflare TLS Issuing ECC CA 3` | Do một CA **trung gian** ký |
| `notBefore` / `notAfter` | Hiệu lực 90 ngày. Chứng chỉ ngày nay sống ngắn, được gia hạn tự động |
| `DNS:*.example.com` | Dấu `*` là mọi tên con một cấp: `www.example.com`, `api.example.com`... |

CA trung gian kia lại do một CA khác ký, cứ thế lên tới **CA gốc**. Lấy cả chuỗi:

```bash
openssl s_client -connect example.com:443 -servername example.com </dev/null 2>/dev/null | grep -E '^ *[0-9] s:|^ +i:|Verify return code'
```

`grep -E` giữ các dòng `s:` (chủ), `i:` (người ký) và dòng kết quả kiểm tra.

```text
 0 s:CN = example.com
   i:C = US, O = SSL Corporation, CN = Cloudflare TLS Issuing ECC CA 3
 1 s:C = US, O = SSL Corporation, CN = Cloudflare TLS Issuing ECC CA 3
   i:C = US, O = SSL Corporation, CN = SSL.com TLS Transit ECC CA R2
 2 s:C = US, O = SSL Corporation, CN = SSL.com TLS Transit ECC CA R2
   i:C = US, O = SSL Corporation, CN = SSL.com TLS ECC Root CA 2022
 3 s:C = US, O = SSL Corporation, CN = SSL.com TLS ECC Root CA 2022
   i:C = GB, ST = Greater Manchester, L = Salford, O = Comodo CA Limited, CN = AAA Certificate Services
Verify return code: 0 (ok)
```

```minhhoa
  example.com
     ▲ ký bởi
  Cloudflare TLS Issuing ECC CA 3          (CA trung gian)
     ▲ ký bởi
  SSL.com TLS Transit ECC CA R2            (CA trung gian)
     ▲ ký bởi
  SSL.com TLS ECC Root CA 2022             (CA gốc, có sẵn trong máy)
```

CA gốc `SSL.com TLS ECC Root CA 2022` có trong kho tin cậy của máy:

```bash
ls /etc/ssl/certs | grep -i 'ssl\.com_tls'
```

```text
SSL.com_TLS_ECC_Root_CA_2022.pem
SSL.com_TLS_RSA_Root_CA_2022.pem
```

Nên `Verify return code: 0 (ok)`: lần được về một CA gốc đáng tin. (Chứng chỉ số 3 là bản CA gốc đó được thêm một CA cũ hơn ký, để máy đời cũ chưa có CA gốc mới vẫn kiểm tra được; máy này không cần tới.)

Muốn có chứng chỉ cho tên miền của mình: dùng **Let's Encrypt**, CA miễn phí. Chương trình như `certbot` chứng minh tự động với Let's Encrypt rằng bạn đang điều khiển tên miền đó, lấy chứng chỉ 90 ngày và tự gia hạn.

```nho
HTTPS → HTTP bên trong TLS, cổng 443
TLS → mã hoá + toàn vẹn + xác thực máy chủ
chứng chỉ → tên miền + khoá công khai + CA cấp + hạn dùng + chữ ký CA
tin chứng chỉ khi → đúng tên, còn hạn, ký lần về CA gốc trong /etc/ssl/certs
curl (60) → lỗi chứng chỉ: CA lạ, sai tên, hết hạn
bắt gói HTTPS → thấy tên miền (SNI), không thấy nội dung
```

## SSH: điều khiển máy từ xa qua kênh mã hoá

**SSH** (Secure Shell) cho phép bạn ngồi ở laptop mà gõ lệnh trên một máy khác, ví dụ máy chủ Ubuntu trên cloud: cài nginx, sửa cấu hình, xem log, triển khai ứng dụng. Máy chủ chạy dịch vụ `sshd` nghe cổng **22** (mặc định); bạn dùng lệnh `ssh`. Cách dùng chi tiết đã học ở [MR28](/bai/ssh-va-ma-hoa).

SSH giống HTTPS ở chỗ cũng có một kênh **mã hoá** và cũng **kiểm tra máy chủ**, nhưng cách kiểm tra khác:

| | HTTPS | SSH |
|---|---|---|
| Ai bảo đảm máy chủ là thật | CA đã ký chứng chỉ | **Chính bạn**: lần đầu kết nối, `ssh` in fingerprint (dấu vân tay) khoá của máy chủ và hỏi có tin không |
| Lần sau | Kiểm tra lại chữ ký CA | So với khoá đã lưu trong `~/.ssh/known_hosts` ([MR28](/bai/ssh-va-ma-hoa)). Khác đi thì `ssh` cảnh báo và dừng |
| Người dùng chứng minh mình là ai | Thường bằng mật khẩu trong trang web | Mật khẩu hoặc cặp khoá (bảng dưới) |

Hai cách đăng nhập SSH trong ghi chú của bạn:

| Cách | Hoạt động | Ưu | Nhược |
|---|---|---|---|
| Mật khẩu | Gõ mật khẩu của user trên máy chủ | Không cần chuẩn bị | Dễ bị dò mật khẩu; máy chủ trên Internet bị thử đăng nhập liên tục |
| Cặp khoá | Máy bạn giữ **khoá riêng**, máy chủ giữ **khoá công khai** trong `~/.ssh/authorized_keys`. Lúc đăng nhập, máy bạn dùng khoá riêng ký một đoạn dữ liệu; máy chủ kiểm tra chữ ký bằng khoá công khai | Không có gì để dò; khoá riêng không bao giờ gửi qua mạng | Mất khoá riêng là mất quyền vào; phải giữ kỹ |

Máy chủ thật nên dùng cặp khoá và tắt đăng nhập bằng mật khẩu ([MR27](/bai/bao-mat-may-chu)). Tạo khoá bằng `ssh-keygen`; chạy không kèm tuỳ chọn nào thì nó tạo khoá loại Ed25519 (xem [MR28](/bai/ssh-va-ma-hoa)).

## So sánh ba giao thức

| | HTTP | HTTPS | SSH |
|---|---|---|---|
| Cổng mặc định | 80 | 443 | 22 |
| Mã hoá | Không | Có (TLS) | Có |
| Xác thực máy chủ | Không | Chứng chỉ do CA ký | Fingerprint + `known_hosts` |
| Dùng cho | Không nên dùng cho gì quan trọng; chủ yếu để chuyển sang HTTPS | Web, API | Quản trị máy, chép file (`scp`, `rsync`), đường hầm |
| Công cụ xem | `curl -v`, `nc` | `curl -v`, `openssl s_client` | `ssh -v` |

## Thực hành

1. Chạy `curl -sI https://github.com | head -1` và `curl -sI http://github.com | grep -i -E '^(HTTP|location)'`. Hai kết quả cho biết gì?

   <details>
   <summary>Xem đáp án</summary>

   Lúc soạn bài, lệnh đầu ra `HTTP/2 200`: bản HTTPS trả lời bình thường, qua HTTP/2. Lệnh sau ra `HTTP/1.1 301 Moved Permanently` và `Location: https://github.com/`: gọi bằng `http://` thì bị chuyển sang HTTPS.

   </details>

2. Một trang báo `502 Bad Gateway`, trang khác báo `404 Not Found`. Lỗi nằm ở đâu trong từng trường hợp?

   <details>
   <summary>Xem đáp án</summary>

   `404`: máy chủ chạy bình thường nhưng không có thứ bạn xin (sai đường dẫn). `502`: nginx (hay máy chủ đứng trước) chạy, nhưng chương trình phía sau không trả lời: xem chương trình đó có chạy không, đúng cổng không.

   </details>

3. Xem chứng chỉ của một trang bạn hay vào bằng lệnh `openssl s_client ... | openssl x509 -noout -subject -issuer -dates` ở trên. Còn bao nhiêu ngày nữa hết hạn? Ai cấp?

   <details>
   <summary>Xem đáp án</summary>

   Lấy `notAfter` trừ ngày hôm nay. Dòng `issuer` cho biết CA trung gian đã ký (ví dụ của Let's Encrypt, Google Trust Services, DigiCert, Sectigo...).

   </details>

4. Ở quán cà phê, bạn vào một trang HTTPS. Người quản lý Wi-Fi của quán thấy được gì, không thấy được gì?

   <details>
   <summary>Xem đáp án</summary>

   Thấy: IP của máy chủ, tên miền (SNI, và thường cả câu hỏi DNS), giờ, lượng dữ liệu. Không thấy: đường dẫn cụ thể, nội dung trang, form bạn gửi, mật khẩu, cookie.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| HTTP | Hỏi - đáp bằng chữ, cổng 80; request/response gồm dòng đầu, header, dòng trống, thân |
| Phương thức | GET lấy, POST gửi, PUT ghi, DELETE xoá, HEAD chỉ header |
| Mã trạng thái | 2xx được, 3xx chuyển hướng, 4xx máy khách sai, 5xx máy chủ hỏng |
| HTTPS | HTTP trong TLS, cổng 443: mã hoá, toàn vẹn, xác thực |
| Chứng chỉ | Tên miền, khoá công khai, CA, hạn dùng, chữ ký; kiểm tra tên, hạn, chuỗi tới CA gốc |
| SSH | Quản trị từ xa, cổng 22; xác thực máy chủ bằng known_hosts; đăng nhập bằng mật khẩu hoặc cặp khoá |

**Học kỹ:** cấu trúc request/response, ý nghĩa các nhóm mã trạng thái và các mã 200, 301, 403, 404, 502; ba mục tiêu của TLS; chứng chỉ chứa gì và vì sao curl/trình duyệt từ chối; khác nhau giữa đăng nhập SSH bằng mật khẩu và bằng khoá.

**Biết qua:** từng bước bắt tay TLS, tên thuật toán (X25519, AES-256-GCM), ALPN, SNI, chuỗi CA và chứng chỉ ký chéo, HTTP/2 và HTTP/3.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [RFC 9110](https://www.rfc-editor.org/rfc/rfc9110.html): ngữ nghĩa HTTP: phương thức, năm nhóm mã trạng thái, cổng mặc định 80 và 443.
- [RFC 9112](https://www.rfc-editor.org/rfc/rfc9112.html): cấu trúc thông điệp HTTP/1.1: dòng đầu, header, dòng trống, thân.
- [RFC 8446](https://www.rfc-editor.org/rfc/rfc8446.html): TLS 1.3 (2018): xác thực, bí mật, toàn vẹn.
- [RFC 5280](https://www.rfc-editor.org/rfc/rfc5280.html): cấu trúc chứng chỉ X.509: issuer, validity, subject, SAN.
- [curl: SSL certificate verification](https://curl.se/docs/sslcerts.html): curl kiểm tra chứng chỉ thế nào.
- [OpenSSL: s_client](https://docs.openssl.org/3.0/man1/openssl-s_client/): `-connect`, `-servername`.
- [OpenSSL: x509](https://docs.openssl.org/3.0/man1/openssl-x509/): `-noout`, `-subject`, `-issuer`, `-dates`, `-ext`.
- [Let's Encrypt: How It Works](https://letsencrypt.org/how-it-works/): chứng minh quyền điều khiển tên miền tự động.
- [Let's Encrypt: FAQ](https://letsencrypt.org/docs/faq/): chứng chỉ mặc định 90 ngày.
- [OpenSSH: ssh(1)](https://man.openbsd.org/ssh.1): fingerprint lần đầu, `~/.ssh/known_hosts`.
- [OpenSSH: sshd_config(5)](https://man.openbsd.org/sshd_config.5): cổng mặc định 22.
- [OpenSSH: ssh-keygen(1)](https://man.openbsd.org/ssh-keygen.1): chạy không tham số thì tạo khoá Ed25519.
