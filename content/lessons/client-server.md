---
summary: Mô hình client – server - client gửi yêu cầu, server chờ sẵn ở một cổng, xử lý rồi trả lời. Client và server là vai trò chứ không phải loại máy. Xem server đang chờ bằng ss -tln, xem trọn một lượt hỏi và trả lời bằng curl -v, xem dấu vết phía server trong nhật ký, và tự biến máy mình thành server bằng python3 -m http.server.
minutes: 30
commands: [ss -tln, curl -v, python3 -m http.server, tail -n 1]
quiz:
  - q: "Trong mô hình client – server, bên nào bắt đầu kết nối?"
    options: ["Server", "Client", "Router", "Cả hai cùng lúc"]
    answer: 1
    explain: "Server mở sẵn một cổng và chờ (LISTEN). Client là bên chủ động kết nối tới và gửi yêu cầu."
  - q: "Dòng `LISTEN 0 511 0.0.0.0:80 0.0.0.0:*` trong `ss -tln` cho biết gì?"
    options: ["Có một client đang tải file", "Có chương trình server đang chờ kết nối ở cổng 80, trên mọi địa chỉ IP của máy", "Cổng 80 bị chặn", "Máy đang kết nối tới cổng 80 của máy khác"]
    answer: 1
    explain: "LISTEN là đang chờ kết nối. `0.0.0.0:80` là cổng 80 trên mọi địa chỉ IPv4 của máy."
  - q: "Trong kết quả `curl -v`, các dòng bắt đầu bằng `>` và `<` là gì?"
    options: ["Lỗi và cảnh báo", "`>` là yêu cầu client gửi đi, `<` là phần đầu câu trả lời server gửi về", "Địa chỉ IP nguồn và đích", "Dòng chú thích"]
    answer: 1
    explain: "curl in yêu cầu nó gửi với dấu `>` và phần đầu (header) câu trả lời nhận về với dấu `<`."
  - q: "Một máy chạy nginx làm proxy: nhận yêu cầu từ trình duyệt rồi hỏi tiếp một ứng dụng Node.js phía sau. nginx đóng vai gì?"
    options: ["Chỉ là server", "Chỉ là client", "Là server với trình duyệt, và là client với ứng dụng Node.js", "Không phải cả hai"]
    answer: 2
    explain: "Client và server là vai trò trong từng cuộc nói chuyện. Cùng một chương trình có thể vừa phục vụ bên này vừa đi hỏi bên kia."
---

Bài này nói về cách các máy **nói chuyện** với nhau: phần lớn dịch vụ trên mạng (web, SSH, cơ sở dữ liệu, DNS) đều theo mô hình **client – server**.

> Kết quả chạy trên mạng thử ở [NW1](/bai/lan-wan-internet): máy A `192.168.1.10`, máy B `192.168.1.20`, máy chủ web `203.0.113.80` nằm sau router.

## Client và server là gì

| Vai | Làm gì | Giống ở quán ăn |
|---|---|---|
| **Client** (máy khách) | Chủ động gửi **yêu cầu** (request), chờ trả lời | Khách gọi món |
| **Server** (máy chủ) | Chạy sẵn, **chờ** yêu cầu ở một cổng; nhận, xử lý, gửi **trả lời** (response) | Bếp nhận phiếu, nấu, trả món |

```minhhoa
  Client                                  Server
  (trình duyệt, curl)                     (nginx, cổng 80)
     │                                       │ chờ sẵn (LISTEN)
     │ 1. Kết nối tới IP:cổng của server     │
     │──────────────────────────────────────>│
     │ 2. Gửi yêu cầu: "cho tôi trang /"     │
     │──────────────────────────────────────>│ 3. Xử lý
     │ 4. Trả lời: "200 OK" + nội dung trang │
     │<──────────────────────────────────────│
```

Ví dụ hay gặp:

| Client | Server | Cổng của server | Giao thức |
|---|---|---|---|
| Trình duyệt, `curl` | Máy chủ web: nginx, Apache | 80, 443 | HTTP, HTTPS ([NW13](/bai/http-https-ssh)) |
| Lệnh `ssh` trên laptop | Dịch vụ `sshd` trên máy chủ | 22 | SSH ([NW13](/bai/http-https-ssh)) |
| Ứng dụng web, lệnh `psql` | PostgreSQL | 5432 | Giao thức riêng của PostgreSQL |
| Máy của bạn khi tra tên miền | Máy chủ DNS | 53 | DNS ([NW12](/bai/dns-nat)) |

Hai điều cần nắm:

- **Server phải chạy trước và chờ ở một cổng cố định**, để client biết tìm ở đâu. Client thì dùng một cổng ngẫu nhiên do máy tự chọn ([NW10](/bai/port-tcp-udp)).
- **Client và server là vai trò, không phải loại máy.** Laptop của bạn chạy một chương trình chờ kết nối là thành server. Một máy chủ đi tải bản cập nhật là đang làm client.

## Phía server: chương trình đang chờ

Trên máy chủ web, xem các chương trình đang chờ kết nối TCP:

```bash
ss -tln
```

| Phần | Ý nghĩa |
|---|---|
| `ss` | Liệt kê các socket, tức các điểm kết nối mạng của máy ([MR24](/bai/kiem-tra-mang)) |
| `-t` | Chỉ TCP |
| `-l` | Chỉ những socket đang chờ kết nối (**l**istening) |
| `-n` | In số cổng, không đổi ra tên dịch vụ |

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      511          0.0.0.0:80        0.0.0.0:*
LISTEN 0      5            0.0.0.0:8080      0.0.0.0:*
LISTEN 0      511             [::]:80           [::]:*
```

| Cột | Ví dụ | Nghĩa |
|---|---|---|
| `State` | `LISTEN` | Đang chờ kết nối: đây là một server |
| `Local Address:Port` | `0.0.0.0:80` | Chờ ở cổng 80, trên **mọi** địa chỉ IPv4 của máy (`0.0.0.0` là "mọi địa chỉ") |
| | `[::]:80` | Cổng 80 trên mọi địa chỉ IPv6 |
| `Peer Address:Port` | `0.0.0.0:*` | Nhận kết nối từ bất kỳ địa chỉ, bất kỳ cổng nào |

Máy chủ này đang chạy **hai** chương trình server: nginx ở cổng 80 và một máy chủ web nhỏ viết bằng Python ở cổng 8080. Một máy chạy nhiều dịch vụ, mỗi dịch vụ chờ ở một cổng riêng. Các cột `Recv-Q`, `Send-Q` và cách xem tên chương trình (`-p`) học ở [NW10](/bai/port-tcp-udp).

## Phía client: gửi một yêu cầu và xem trả lời

Từ máy A, dùng `curl` làm client, có `-v` để in cả phần trao đổi:

```bash
curl -sv http://203.0.113.80/
```

| Phần | Ý nghĩa |
|---|---|
| `curl` | Client dòng lệnh: gửi yêu cầu tới một địa chỉ web và in câu trả lời ([MR24](/bai/kiem-tra-mang)) |
| `-s` | Không in thanh tiến trình |
| `-v` | In chi tiết cuộc trao đổi (**v**erbose): kết nối, yêu cầu gửi đi, phần đầu câu trả lời |
| `http://203.0.113.80/` | Địa chỉ cần lấy: giao thức `http`, máy `203.0.113.80`, trang `/` (trang gốc). Không ghi cổng thì HTTP dùng cổng 80 |

```text
*   Trying 203.0.113.80:80...
* Connected to 203.0.113.80 (203.0.113.80) port 80
> GET / HTTP/1.1
> Host: 203.0.113.80
> User-Agent: curl/8.5.0
> Accept: */*
>
< HTTP/1.1 200 OK
< Server: nginx/1.24.0 (Ubuntu)
< Date: Sun, 06 Dec 2026 08:20:20 GMT
< Content-Type: text/html
< Content-Length: 33
< Last-Modified: Sun, 06 Dec 2026 08:10:12 GMT
< Connection: keep-alive
< ETag: "6b151864-21"
< Accept-Ranges: bytes
<
{ [33 bytes data]
* Connection #0 to host 203.0.113.80 left intact
<h1>Xin chao tu may chu web</h1>
```

Đọc theo bốn bước của sơ đồ:

| Bước | Dòng | Nghĩa |
|---|---|---|
| 1. Kết nối | `Trying 203.0.113.80:80...`, `Connected to … port 80` | Client mở kết nối TCP tới cổng 80 của server |
| 2. Yêu cầu | `> GET / HTTP/1.1` | "Cho tôi (`GET`) trang `/`", nói theo giao thức HTTP bản 1.1 |
| | `> Host: 203.0.113.80` | Tên máy client muốn hỏi |
| | `> User-Agent: curl/8.5.0` | Client tự giới thiệu là curl |
| | `>` (dòng trống) | Hết phần yêu cầu |
| 3–4. Trả lời | `< HTTP/1.1 200 OK` | Server trả lời: **200** là thành công |
| | `< Server: nginx/1.24.0 (Ubuntu)` | Chương trình server là nginx |
| | `< Content-Length: 33` | Nội dung dài 33 byte |
| | `<h1>Xin chao tu may chu web</h1>` | Nội dung trang, đúng 33 byte |

Các dòng `<` của câu trả lời học kỹ ở [NW13](/bai/http-https-ssh).

### Dấu vết phía server

Mỗi yêu cầu nginx nhận được ghi một dòng vào nhật ký truy cập. Trên máy chủ web:

```bash
sudo tail -n 1 /var/log/nginx/access.log
```

| Phần | Ý nghĩa |
|---|---|
| `sudo` | File nhật ký của nginx chỉ root và nhóm `adm` đọc được ([Bài 8](/bai/sudo-va-root)) |
| `tail -n 1` | In 1 dòng cuối của file ([Bài 12](/bai/xem-noi-dung-file)) |
| `/var/log/nginx/access.log` | Nhật ký truy cập của nginx ([MR17](/bai/nhat-ky-he-thong)) |

```text
203.0.113.2 - - [06/Dec/2026:15:20:20 +0700] "GET / HTTP/1.1" 200 33 "-" "curl/8.5.0"
```

| Phần | Nghĩa |
|---|---|
| `203.0.113.2` | Địa chỉ của client mà server thấy |
| `[06/Dec/2026:15:20:20 +0700]` | Giờ nhận yêu cầu (giờ Việt Nam, +7 so với giờ GMT ở dòng `Date` phía trên) |
| `"GET / HTTP/1.1"` | Yêu cầu nhận được, khớp với dòng `>` phía client |
| `200 33` | Mã trả lời và số byte nội dung đã gửi |
| `"curl/8.5.0"` | Client tự giới thiệu (User-Agent) |

Để ý: server thấy client là `203.0.113.2`, **không phải** `192.168.1.10` của máy A. Đó là địa chỉ phía ngoài của router: router đã thay địa chỉ nguồn khi chuyển gói ra ngoài. Việc này là NAT, học ở [NW12](/bai/dns-nat).

## Tự biến máy mình thành server

Python có sẵn một máy chủ web nhỏ, phục vụ các file trong thư mục đang đứng. Chạy trên máy A:

```bash
python3 -m http.server 8000
```

| Phần | Ý nghĩa |
|---|---|
| `python3` | Trình chạy ngôn ngữ Python, có sẵn trên Ubuntu |
| `-m http.server` | Chạy module (**m**odule) `http.server` có sẵn trong Python: một máy chủ web đơn giản |
| `8000` | Chờ ở cổng 8000. Cổng từ 1024 trở lên thì user thường mở được, không cần sudo ([NW10](/bai/port-tcp-udp)) |

Lệnh chiếm terminal và đứng chờ. Mở terminal khác trên máy A, `ss -tln` thấy thêm một server:

```text
State  Recv-Q Send-Q Local Address:Port Peer Address:PortProcess
LISTEN 0      5            0.0.0.0:8000      0.0.0.0:*
```

Từ máy B, làm client gửi yêu cầu tới máy A:

```bash
curl -s -o /dev/null -w "%{http_code}\n" http://192.168.1.10:8000/
```

| Phần | Ý nghĩa |
|---|---|
| `-o /dev/null` | Bỏ nội dung trả về |
| `-w "%{http_code}\n"` | Chỉ in mã trả lời |
| `:8000` | Ghi rõ cổng, vì server không chờ ở cổng 80 mặc định |

```text
200
```

Terminal đang chạy server trên máy A in ra dòng nhật ký:

```text
192.168.1.20 - - [06/Dec/2026 15:20:21] "GET / HTTP/1.1" 200 -
```

Lần này server thấy đúng địa chỉ `192.168.1.20` của máy B, vì hai máy cùng LAN, không qua router. Bấm `Ctrl+C` để tắt server.

## Không phải mọi thứ đều client – server

Trong mô hình **ngang hàng** (peer-to-peer, P2P), mỗi máy vừa xin dữ liệu vừa cho máy khác lấy dữ liệu, không có máy chủ trung tâm. Ví dụ: BitTorrent chia sẻ file. Nhưng web, SSH, cơ sở dữ liệu, DNS, mail đều là client – server, nên đây là mô hình cần nắm chắc.

```nho
client → chủ động gửi yêu cầu
server → chờ sẵn ở một cổng (LISTEN), xử lý, trả lời
ss -tln → máy này đang có những server nào chờ ở cổng nào
curl -v → xem trọn một lượt yêu cầu (>) và trả lời (<)
python3 -m http.server 8000 → biến thư mục hiện tại thành web ở cổng 8000
```

## Thực hành

1. Chạy `ss -tln` trên máy bạn. Có những cổng nào đang chờ? Cổng nào chỉ chờ ở `127.0.0.1`?

   <details>
   <summary>Xem đáp án</summary>

   Mỗi dòng `LISTEN` là một server. Dòng có `127.0.0.1:cổng` (hoặc `127.0.0.53:53` của bộ phân giải DNS trên Ubuntu) chỉ nhận kết nối từ chính máy đó; dòng có `0.0.0.0:cổng` nhận từ mọi máy ([Bài 33](/bai/cau-hinh-mang) nói về `127.0.0.1`).

   </details>

2. Trong một thư mục có vài file, chạy `python3 -m http.server 8000`, rồi mở trình duyệt vào `http://localhost:8000`. Bạn thấy gì, và terminal in gì?

   <details>
   <summary>Xem đáp án</summary>

   Trình duyệt hiện danh sách file trong thư mục (Directory listing). Mỗi lần trình duyệt gửi yêu cầu, terminal in một dòng như `127.0.0.1 - - [...] "GET / HTTP/1.1" 200 -`. Trình duyệt là client, Python là server, cả hai trên cùng máy.

   </details>

3. Chạy `curl -sv http://example.com/ -o /dev/null` và chỉ ra: dòng nào là yêu cầu, dòng nào cho biết server trả lời thành công?

   <details>
   <summary>Xem đáp án</summary>

   Dòng `> GET / HTTP/1.1` là yêu cầu. Dòng `< HTTP/1.1 200 OK` là trả lời thành công. Nếu server chuyển hướng, bạn sẽ thấy mã 301 hoặc 302 và dòng `< Location:` chỉ địa chỉ mới.

   </details>

## Tóm tắt

| Khái niệm | Cần nhớ |
|---|---|
| Client | Bên chủ động gửi yêu cầu |
| Server | Chờ sẵn ở một cổng, xử lý và trả lời |
| Vai trò | Một máy, một chương trình có thể vừa là client vừa là server |
| `ss -tln` | Các server đang chờ kết nối TCP |
| `curl -sv URL` | `>` là yêu cầu, `<` là phần đầu câu trả lời |
| Nhật ký server | Ghi ai hỏi, hỏi gì, trả lời mã gì |
| P2P | Mỗi máy vừa xin vừa cho, không có server trung tâm |

**Học kỹ:** client chủ động hỏi, server chờ ở một cổng; `ss -tln` xem server nào đang chờ; đọc dòng `>` và `<` của `curl -v`; nhật ký của server ghi ai hỏi gì.

**Biết qua:** mô hình P2P.

## Nguồn chính thức

Định nghĩa, con số và cách lệnh chạy trong bài được đối chiếu với các tài liệu gốc sau (tiếng Anh):

- [nginx: ngx_http_log_module](https://nginx.org/en/docs/http/ngx_http_log_module.html): định dạng nhật ký truy cập.
- [Python: http.server](https://docs.python.org/3/library/http.server.html): web Python dùng để thử.
- [ss(8)](https://man7.org/linux/man-pages/man8/ss.8.html): lệnh `ss`.
- [curl](https://curl.se/docs/manpage.html): tuỳ chọn của `curl`.
