Mỗi lệnh đều được tách ra từng phần. Cột **Học ở** dẫn tới bài đã dạy phần đó để ôn lại; ô trống là thứ chưa có bài riêng, đọc giải thích ngay tại chỗ.

## 1. `curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8081/`

Gọi trang web, bỏ nội dung đi, chỉ in ra mã trạng thái. Dùng để kiểm tra nhanh trang có chạy không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `curl` | Chương trình gửi yêu cầu HTTP, như một trình duyệt chạy trong terminal | [MR24](/bai/kiem-tra-mang) |
| `-s` | Im lặng (**s**ilent): không in thanh tiến trình, không in thông báo lỗi | [MR24](/bai/kiem-tra-mang) |
| `-o /dev/null` | `-o` (**o**utput) ghi nội dung trả về vào file. `/dev/null` là "thùng rác", ghi gì vào cũng mất | [MR24](/bai/kiem-tra-mang), [Bài 13](/bai/chuyen-huong-va-pipe) |
| `-w '...'` | (**w**rite-out) Gọi xong thì in thêm thông tin theo mẫu trong nháy | [MR24](/bai/kiem-tra-mang) |
| `%{http_code}` | Mã trạng thái HTTP của lần gọi (bảng kết quả bên dưới) | [MR24](/bai/kiem-tra-mang) |
| `\n` | Xuống dòng | |
| `http://` | Gọi bằng giao thức HTTP | [MR23](/bai/mang-can-ban) |
| `127.0.0.1` | Địa chỉ loopback: chính máy này | [MR23](/bai/mang-can-ban) |
| `:8081` | Cổng 8081, cổng Nginx của bài lab đang nghe | [MR23](/bai/mang-can-ban) |
| `/` | Trang gốc | |

```text
200
```

| Kết quả | Nghĩa |
|---|---|
| `200` | Thành công |
| `403` | Nginx từ chối, thường do không có quyền đọc file |
| `404` | Nginx trả lời nhưng không có file đó |
| `000` | Không kết nối được: không có chương trình nào nghe ở cổng đó |

## 2. access_log và error_log

**Log** (nhật ký) là file chương trình ghi lại việc nó đã làm và lỗi gặp phải ([MR17](/bai/nhat-ky-he-thong)). Hai dòng dưới đây nằm trong file cấu hình `/etc/nginx/conf.d/nginx-demo.conf`, bảo Nginx ghi log của trang demo vào đâu:

```nginx
access_log /var/log/nginx/nginx-demo.access.log;
error_log  /var/log/nginx/nginx-demo.error.log;
```

| Dòng | Ý nghĩa |
|---|---|
| `access_log đường-dẫn;` | Mỗi request ghi **1 dòng** vào file này: ai gọi, gọi trang nào, mã trạng thái mấy |
| `error_log đường-dẫn;` | Ghi **lỗi và lý do lỗi** vào file này |
| `/var/log/nginx/` | Thư mục log của Nginx. `/var/log` là nơi mọi chương trình để log ([Bài 6](/bai/cay-thu-muc)) |
| `;` | Mỗi dòng cấu hình Nginx phải kết thúc bằng dấu chấm phẩy. Thiếu là `nginx -t` báo lỗi |

Đặt file log riêng cho trang demo thì log của trang này không lẫn với các trang khác trên cùng Nginx.

Một dòng access log:

```text
127.0.0.1 - - [29/Nov/2026:15:45:36 +0700] "GET / HTTP/1.1" 200 989 "-" "curl/8.5.0"
```

| Phần | Ý nghĩa |
|---|---|
| `127.0.0.1` | Địa chỉ người gọi |
| `- -` | Hai ô cố định và tên đăng nhập (trang không đăng nhập nên trống) |
| `[29/Nov/2026:15:45:36 +0700]` | Thời gian, giờ Việt Nam |
| `"GET / HTTP/1.1"` | Gọi trang `/` bằng phương thức GET |
| `200` | Mã trạng thái |
| `989` | Số byte nội dung đã gửi |
| `"-"` | Trang trước đó (referer), curl không gửi nên trống |
| `"curl/8.5.0"` | Chương trình đã gọi |

Một dòng error log:

```text
[error] 168542#168542: *9 open() "/srv/nginx-demo/html/favicon.ico" failed (2: No such file or directory)
```

`[error]` là mức lỗi, `168542` là số tiến trình (PID, [MR15](/bai/tien-trinh)) của worker, phần sau là lý do: không có file `favicon.ico` nên Nginx trả 404.

## 3. Vì sao đặt cấu hình ở /etc/nginx/conf.d/nginx-demo.conf

| Phần đường dẫn | Ý nghĩa | Học ở |
|---|---|---|
| `/etc` | Thư mục chứa cấu hình của cả máy | [Bài 6](/bai/cay-thu-muc) |
| `/etc/nginx` | Cấu hình của Nginx | |
| `conf.d/` | **Thư mục** để thả thêm các file cấu hình phụ | |
| `nginx-demo.conf` | **File** cấu hình của trang demo. Phải có đuôi `.conf` | |

Nginx chỉ đọc file `/etc/nginx/nginx.conf` và những file mà nó `include`. Xem bằng `grep -n include /etc/nginx/nginx.conf`:

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep` | In những dòng có chứa chữ cần tìm | [Bài 14](/bai/lenh-grep) |
| `-n` | In kèm số thứ tự dòng (line **n**umber) | [Bài 14](/bai/lenh-grep) |
| `include` | Chữ cần tìm | |
| `/etc/nginx/nginx.conf` | Tìm trong file này: file cấu hình chính của Nginx | |

```text
5:include /etc/nginx/modules-enabled/*.conf;
26:	include /etc/nginx/mime.types;
59:	include /etc/nginx/conf.d/*.conf;
60:	include /etc/nginx/sites-enabled/*;
```

Số trước dấu `:` là số dòng trong file (nhờ `-n`).

| Phần của dòng 59 | Ý nghĩa | Học ở |
|---|---|---|
| `include` | Chép nội dung các file kia vào đúng chỗ này | |
| `/etc/nginx/conf.d/` | Thư mục | |
| `*.conf` | `*` khớp chuỗi bất kỳ: mọi file có đuôi `.conf` | [Bài 11](/bai/ky-tu-dai-dien) |

Vì vậy chỉ cần thả file vào `conf.d` là Nginx tự đọc, **không phải sửa file gốc** `nginx.conf` của gói cài đặt (cập nhật gói không ghi đè file của mình). Muốn gỡ trang thì xoá đúng file đó rồi reload. Dòng 59 nằm trong khối `http { }`, nên file của mình chỉ cần chứa một khối `server { }`.

Đặt file ở chỗ khác thì sao: xem câu 14.

### Xem Nginx đang thật sự đọc file nào: `sudo nginx -T`

`grep` tìm chữ trong một file bạn chỉ ra; nó không biết Nginx có đọc file đó không. Muốn biết Nginx **đang nạp** file nào, dùng lệnh của chính Nginx: `nginx -T` (chữ T hoa, khác `-t` ở câu 4).

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `nginx` | Chương trình Nginx | |
| `-T` | Kiểm tra cấu hình như `-t`, rồi **in toàn bộ nội dung** mọi file đã được `include`, mỗi file có dòng đầu `# configuration file <đường dẫn>:` | |

Thử ba trường hợp thật:

```bash
sudo nginx -T | grep -B2 "listen 127.0.0.1:8081"
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root. Giống `-t`, lệnh phải mở file của root (câu 4) | [Bài 8](/bai/sudo-va-root) |
| `nginx -T` | In toàn bộ cấu hình đang nạp (bảng trên) | |
| <code>&#124;</code> | Đường ống: đưa kết quả lệnh trái làm dữ liệu cho lệnh phải | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `grep "..."` | Chỉ giữ dòng có chữ trong nháy | [Bài 14](/bai/lenh-grep) |
| `-B2` | In thêm 2 dòng **trước** dòng khớp (**B**efore). Dòng `# configuration file` nằm ngay phía trên | [Bài 14](/bai/lenh-grep) |

```text
# configuration file /etc/nginx/conf.d/nginx-demo.conf:
server {
    listen 127.0.0.1:8081;
```

Thấy dòng `# configuration file ...conf.d/nginx-demo.conf:` nghĩa là Nginx đang đọc đúng file đó.

Đổi tên file thành đuôi `.txt` rồi thử lại:

```bash
sudo mv /etc/nginx/conf.d/nginx-demo.conf /etc/nginx/conf.d/nginx-demo.txt
sudo nginx -s reload
sudo nginx -T | grep -c "listen 127.0.0.1:8081"
curl -s -o /dev/null -w '%{http_code}\n' http://127.0.0.1:8081/
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mv cũ mới` | Đổi tên file (**m**o**v**e): `nginx-demo.conf` thành `nginx-demo.txt`. Cần `sudo` vì thư mục của root | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `nginx -s reload` | Gửi tín hiệu (**s**ignal) `reload` cho Nginx đang chạy: đọc lại cấu hình. Kết quả giống `systemctl reload nginx` | |
| `-c` | `grep -c`: chỉ đếm số dòng khớp (**c**ount) | [Bài 14](/bai/lenh-grep) |
| `curl ...` | Lệnh ở câu 1: in mã trạng thái | [MR24](/bai/kiem-tra-mang) |

```text
0
000
```

`nginx -T` không còn in dòng đó nữa (đếm được `0`): file `.txt` bị `include /etc/nginx/conf.d/*.conf;` bỏ qua, nên Nginx coi như chưa từng có file này, và `curl` trả `000` vì không còn ai nghe cổng 8081. Đổi lại đuôi `.conf` và reload thì `nginx -T` thấy lại ngay, `curl` trả `200`.

| Muốn biết | Lệnh |
|---|---|
| Cấu hình có đúng cú pháp không | `sudo nginx -t` |
| Cấu hình thật sự đang nạp là gì, nằm ở file nào | `sudo nginx -T` |
| Một dòng cụ thể nằm ở file nào | `sudo nginx -T \| grep -B2 "dòng cần tìm"` (dòng `# configuration file ...` phía trên chính là câu trả lời) |

## 4. `sudo nginx -t`

Kiểm tra cấu hình **trước khi** nạp vào Nginx đang chạy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root | [Bài 8](/bai/sudo-va-root) |
| `nginx` | Chương trình Nginx (`/usr/sbin/nginx`) | [MR29](/bai/du-an-may-chu-web) |
| `-t` | Chế độ test: kiểm tra cú pháp rồi thử mở các file được nhắc tới. **Không** đụng tới Nginx đang chạy | [MR29](/bai/du-an-may-chu-web) |

Cấu hình đúng:

```text
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: configuration file /etc/nginx/nginx.conf test is successful
```

Thiếu `sudo`:

```text
nginx: the configuration file /etc/nginx/nginx.conf syntax is ok
nginx: [emerg] open() "/run/nginx.pid" failed (13: Permission denied)
nginx: configuration file /etc/nginx/nginx.conf test failed
```

Cú pháp vẫn đúng, nhưng lệnh phải mở cả file của root như `/run/nginx.pid` nên báo `Permission denied`.

Vì sao chạy `-t` trước khi reload: cấu hình sai mà `reload` thì Nginx giữ cấu hình cũ, thay đổi không có tác dụng; còn `restart` thì Nginx tắt luôn, không lên lại. `-t` chỉ ra lỗi ở file nào, dòng nào.

## 5. `ss -ltn | grep 8081`

Xem có chương trình nào đang **nghe** ở cổng 8081 không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ss` | Xem các socket: điểm kết nối mạng của các chương trình (**s**ocket **s**tatistics) | [MR24](/bai/kiem-tra-mang) |
| `-l` | Chỉ socket đang nghe (**l**istening) | [MR24](/bai/kiem-tra-mang) |
| `-t` | Chỉ TCP (HTTP chạy trên TCP) | [MR24](/bai/kiem-tra-mang), [MR23](/bai/mang-can-ban) |
| `-n` | In số cổng, không đổi thành tên (**n**umeric) | [MR24](/bai/kiem-tra-mang) |
| <code>&#124;</code> | Đưa kết quả lệnh trái làm dữ liệu cho lệnh phải | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `grep 8081` | Chỉ giữ dòng có `8081` | [Bài 14](/bai/lenh-grep) |

```text
LISTEN 0      511        127.0.0.1:8081       0.0.0.0:*
```

| Cột | Ý nghĩa |
|---|---|
| `LISTEN` | Đang chờ kết nối |
| `0` | Số kết nối đang xếp hàng chờ |
| `511` | Hàng chờ dài tối đa (mặc định của Nginx) |
| `127.0.0.1:8081` | Nghe ở đâu. `127.0.0.1` thì chỉ máy này vào được; `0.0.0.0` thì máy khác cũng vào được |
| `0.0.0.0:*` | Đầu bên kia: đang nghe nên chưa nối với ai |

Thêm `-p` (**p**rocess) để biết chương trình nào giữ cổng. Cổng của Nginx do root mở, nên phải `sudo ss -ltnp`; không có `sudo` thì cột `Process` để trống.

## 6. `sudo tail -n 3 /var/log/nginx/nginx-demo.access.log`

Xem 3 dòng cuối của access log, tức 3 request gần nhất.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root (xem bên dưới có cần không) | [Bài 8](/bai/sudo-va-root) |
| `tail` | In phần cuối file | [Bài 12](/bai/xem-noi-dung-file) |
| `-n 3` | 3 dòng cuối. Không ghi thì mặc định 10 | [Bài 12](/bai/xem-noi-dung-file) |
| `/var/log/nginx/` | Thư mục log của Nginx | [Bài 6](/bai/cay-thu-muc) |
| `nginx-demo.access.log` | File log riêng của trang demo (câu 2) | |

Thay `-n 3` bằng `-f` (**f**ollow) để đứng xem request mới chạy vào, thoát bằng `Ctrl+C` ([Bài 12](/bai/xem-noi-dung-file)).

Quyền của file log (xem bằng `ls -l`, [Bài 10](/bai/quan-ly-file-thu-muc)):

```text
-rw-r----- 1 www-data adm     0 Nov 29 15:39 nginx-demo.access.log
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `-` | File thường | [Bài 30](/bai/phan-quyen-file) |
| `rw-` | Chủ file được đọc (`r`), ghi (`w`) | [Bài 30](/bai/phan-quyen-file) |
| `r--` | Nhóm chỉ được đọc | [Bài 30](/bai/phan-quyen-file) |
| `---` | Người khác không có quyền gì | [Bài 30](/bai/phan-quyen-file) |
| `1` | Số tên (hard link) của file | [Bài 32](/bai/hard-link-soft-link) |
| `www-data` | Chủ file: tài khoản hệ thống chạy worker Nginx | [Bài 26](/bai/quan-tri-nguoi-dung) |
| `adm` | Nhóm sở hữu: nhóm được đọc log hệ thống | [Bài 28](/bai/quan-tri-nhom) |
| `0` | Kích thước, tính bằng byte (file còn trống) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `Nov 29 15:39` | Lần sửa cuối | [Bài 10](/bai/quan-ly-file-thu-muc) |

Chủ là `www-data` (đọc, ghi), nhóm `adm` (chỉ đọc), người khác **không có quyền gì**. Tài khoản tạo lúc cài Ubuntu thường nằm trong nhóm `adm`, nên đọc được mà **không cần sudo**. Tài khoản không thuộc nhóm `adm` thì phải có `sudo`. Viết `sudo` cho chắc là chạy được trên máy nào cũng được.

Tự kiểm tra: gõ `groups` để xem các nhóm của mình ([Bài 28](/bai/quan-tri-nhom)). Thấy chữ `adm` trong danh sách thì bỏ `sudo` vẫn đọc được log; không thấy thì thiếu `sudo` sẽ báo `Permission denied`.

## 7. Nginx chạy trên Linux thế nào, khởi động dạng gì

Nginx chạy dưới dạng **dịch vụ** (service): một chương trình chạy nền, do **systemd** bật lúc khởi động máy và trông coi.

Khái niệm cần biết trước:

| Khái niệm | Nghĩa | Học ở |
|---|---|---|
| Kernel | Lõi hệ điều hành, điều khiển phần cứng, chạy các chương trình | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| Trình nạp khởi động (GRUB) | Chương trình chạy ngay khi bật máy, nạp kernel vào RAM | [Bài 24](/bai/khoi-dong-he-thong), [MR7](/bai/trinh-nap-khoi-dong) |
| Tiến trình | Một chương trình đang chạy | [MR15](/bai/tien-trinh) |
| PID | Số hiệu của tiến trình (**P**rocess **ID**), mỗi tiến trình một số | [MR15](/bai/tien-trinh) |
| PPID | PID của tiến trình **cha**, tức tiến trình đã chạy ra nó | [MR15](/bai/tien-trinh) |
| Dịch vụ, daemon | Chương trình chạy nền liên tục, không gắn với terminal nào | [MR16](/bai/systemd-dich-vu) |
| systemd | Tiến trình số 1 (PID 1), người quản lý: bật, trông coi, tắt các dịch vụ | [MR16](/bai/systemd-dich-vu) |
| `enable` | Đặt cho dịch vụ tự bật mỗi khi khởi động máy | [MR16](/bai/systemd-dich-vu) |
| Unit file (file dịch vụ) | File khai báo cho systemd: chạy lệnh gì, chạy sau cái gì | [MR16](/bai/systemd-dich-vu) |
| Tài khoản hệ thống | Tài khoản để chạy dịch vụ, không dùng để đăng nhập, ví dụ `www-data` | [Bài 26](/bai/quan-tri-nguoi-dung) |
| Master, worker | Nginx chạy nhiều tiến trình: một **master** quản lý (đọc cấu hình, mở cổng, tạo worker) và vài **worker** làm việc (nhận request, trả trang) | |

| Bước | Chuyện gì xảy ra | Lệnh để xem |
|---|---|---|
| 1 | Bật máy, trình nạp khởi động nạp **kernel** | `uname -r` |
| 2 | Kernel chạy tiến trình đầu tiên (PID 1) là **systemd** | `ps -o pid,cmd -p 1` |
| 3 | systemd bật các dịch vụ đã `enable`, trong đó có Nginx | `systemctl is-enabled nginx` → `enabled` |
| 4 | systemd chạy các lệnh trong file dịch vụ của Nginx: kiểm tra cấu hình (`nginx -t`), rồi bật `nginx` | `systemctl cat nginx` |
| 5 | Nginx tách ra chạy nền (daemon). Tiến trình **master** (root) đọc cấu hình, mở cổng 8081, tạo các **worker** (`www-data`) | `ps -o pid,ppid,user,cmd -p $(cat /run/nginx.pid) --ppid $(cat /run/nginx.pid)` |
| 6 | Worker nhận request, đọc file trong `/srv/nginx-demo/html`, trả trang | `curl http://127.0.0.1:8081/` |

Tách từng lệnh trong bảng:

**Bước 1: `uname -r`**

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `uname` | In thông tin về hệ thống (**u**nix **name**) | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `-r` | Chỉ in phiên bản kernel đang chạy (**r**elease) | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

**Bước 2: `ps -o pid,cmd -p 1`**

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ps` | Xem các tiến trình đang chạy (**p**rocess **s**tatus) | [MR15](/bai/tien-trinh) |
| `-o pid,cmd` | Chỉ in những cột ghi sau `-o` (**o**utput), cách nhau bằng dấu phẩy | [MR15](/bai/tien-trinh) |
| `pid` | Cột PID: số hiệu tiến trình | [MR15](/bai/tien-trinh) |
| `cmd` | Cột CMD: lệnh đầy đủ đã chạy ra tiến trình | [MR15](/bai/tien-trinh) |
| `-p 1` | Chỉ lấy tiến trình có PID là 1 | [MR16](/bai/systemd-dich-vu) |

**Bước 3: `systemctl is-enabled nginx`**

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `systemctl` | Lệnh gửi yêu cầu cho systemd (câu 13) | [MR16](/bai/systemd-dich-vu) |
| `is-enabled` | Hỏi: dịch vụ này có tự bật khi khởi động máy không. In `enabled` (có) hoặc `disabled` (không) | [MR16](/bai/systemd-dich-vu) |
| `nginx` | Tên dịch vụ, viết đủ là `nginx.service` | [MR16](/bai/systemd-dich-vu) |

**Bước 4: `systemctl cat nginx`**

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | Lệnh con của `systemctl`: in nội dung unit file của dịch vụ (các dòng chính ở bảng dưới) | [MR16](/bai/systemd-dich-vu) |

**Bước 5: `ps -o pid,ppid,user,cmd -p $(cat /run/nginx.pid) --ppid $(cat /run/nginx.pid)`**

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `/run/nginx.pid` | File Nginx ghi số PID của master lúc chạy. `/run` chứa dữ liệu lúc máy chạy, tắt máy là mất | [Bài 6](/bai/cay-thu-muc) |
| `cat /run/nginx.pid` | In số ghi trong file đó, ví dụ `145822` | [Bài 12](/bai/xem-noi-dung-file) |
| `$( ... )` | Chạy lệnh bên trong trước, rồi thay cả cụm bằng kết quả của nó | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `-o pid,ppid,user,cmd` | In 4 cột: PID, PPID (PID của cha), USER (tài khoản chạy tiến trình), CMD | [MR15](/bai/tien-trinh) |
| `-p 145822` | Lấy tiến trình master | |
| `--ppid 145822` | Lấy thêm các tiến trình có cha là master, tức các worker | |

Sau khi thay `$( )`, lệnh thật sự chạy là `ps -o pid,ppid,user,cmd -p 145822 --ppid 145822`.

**Bước 6: `curl http://127.0.0.1:8081/`**

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `curl` | Gửi yêu cầu HTTP, in nội dung trang trả về | [MR24](/bai/kiem-tra-mang) |
| `http://127.0.0.1:8081/` | Trang gốc `/` trên chính máy này, cổng 8081 (câu 1) | [MR23](/bai/mang-can-ban) |

Kết quả lệnh ở bước 5:

```text
    PID    PPID USER      CMD
 145822       1 root     nginx: master process /usr/sbin/nginx -g daemon on; master_process on;
 168540  145822 www-data nginx: worker process
 168541  145822 www-data nginx: worker process
 168542  145822 www-data nginx: worker process
 168543  145822 www-data nginx: worker process
```

| Thấy gì | Nghĩa |
|---|---|
| Master có PPID `1` | Cha của nó là systemd |
| Master chạy bằng `root` | Cần quyền root để mở cổng dưới 1024 (mặc định cổng 80) và mở các file của root |
| Worker có PPID `145822` | Cha của worker là master |
| Worker chạy bằng `www-data` | Worker nhận request từ ngoài vào; lỡ bị tấn công thì kẻ xấu chỉ có quyền của `www-data`, không có root |
| `daemon on` | Nginx tự tách ra chạy nền |

Các dòng chính trong file dịch vụ (`systemctl cat nginx`):

| Dòng | Ý nghĩa |
|---|---|
| `Type=forking` | Nginx tự tách ra chạy nền rồi lệnh gốc thoát; systemd chờ đúng kiểu đó |
| `PIDFile=/run/nginx.pid` | systemd đọc file này để biết PID của master |
| `ExecStartPre=/usr/sbin/nginx -t -q ...` | Trước khi bật thì kiểm tra cấu hình (`-t`), chỉ in khi có lỗi (`-q`, **q**uiet). Sai là không bật |
| `ExecStart=/usr/sbin/nginx -g 'daemon on; master_process on;'` | Lệnh bật. `-g` thêm cấu hình ngay trên dòng lệnh: `daemon on` là chạy nền, `master_process on` là chạy kiểu master + worker |
| `ExecReload=... -s reload` | `systemctl reload` chạy lệnh này (gửi tín hiệu `reload`, câu 3) |
| `WantedBy=multi-user.target` | `enable` dựa vào dòng này để cho tự bật khi máy vào chế độ chạy bình thường `multi-user.target` ([Bài 24](/bai/khoi-dong-he-thong)) |
| Không có dòng `Restart=` | Nginx chết thì nằm im, không tự bật lại |

Lệnh điều khiển:

| Lệnh | Làm gì | Học ở |
|---|---|---|
| `sudo systemctl start nginx` | Bật ngay | [MR16](/bai/systemd-dich-vu) |
| `sudo systemctl enable nginx` | Cho tự bật mỗi khi khởi động máy | [MR16](/bai/systemd-dich-vu) |
| `sudo systemctl reload nginx` | Đọc lại cấu hình: giữ master, chỉ thay worker, trang không bị gián đoạn | [MR16](/bai/systemd-dich-vu) |
| `sudo systemctl restart nginx` | Tắt rồi bật lại, trang gián đoạn một chút | [MR16](/bai/systemd-dich-vu) |
| `systemctl status nginx` | Xem đang chạy không, PID, vài dòng log cuối | [MR16](/bai/systemd-dich-vu) |
| `journalctl -u nginx` | Nhật ký bật, tắt, lỗi của dịch vụ. `-u` (**u**nit): chỉ lấy nhật ký của một unit | [MR17](/bai/nhat-ky-he-thong) |

## 8. Nginx trên Linux khác Nginx trong Docker

Docker chưa có bài riêng trong lộ trình. Bốn khái niệm cần nắm:

| Khái niệm | Nghĩa |
|---|---|
| Image | Gói đóng sẵn chương trình và mọi thứ nó cần (thư viện, file cấu hình, một hệ điều hành thu gọn). Chỉ đọc, dùng để tạo container |
| Container | Một lần chạy image: các tiến trình Linux được tách riêng khỏi phần còn lại của máy |
| Dockerfile | File ghi các bước tạo image: lấy image gốc nào, chép file gì vào |
| Cổng mở ra máy | `8082:80`: gọi cổng 8082 trên máy thì Docker chuyển vào cổng 80 trong container |

Trên máy chạy cùng lúc hai Nginx: một cái cài bằng `apt` ([MR1](/bai/apt-va-dpkg), cổng 8081), một cái trong container (cổng 8082).

| | Cài bằng apt | Trong Docker |
|---|---|---|
| Ai bật, ai trông | systemd | Docker |
| Cách chạy | `daemon on`: tách ra chạy nền | `daemon off`: đứng yên làm tiến trình chính của container. Tiến trình chính thoát là container dừng |
| PID của master | Một số bình thường, ví dụ `145822` | Ngoài máy là một số bình thường; **bên trong container là `1`** |
| Hệ điều hành bên dưới | Hệ điều hành của máy | Image mang theo hệ điều hành riêng (Alpine), nhưng **dùng chung kernel** của máy |
| Phiên bản | Bản có trong kho apt (1.24) | Bản nào cũng được, mỗi image một bản (1.29) |
| Cấu hình | File trong `/etc/nginx` của máy | Nằm trong image, chép vào lúc build (`COPY` trong Dockerfile) |
| Trang web | `/srv/nginx-demo/html` trên máy | `/usr/share/nginx/html` trong image |
| Log | File trong `/var/log/nginx` | In ra màn hình, xem bằng `docker logs tên-container` |
| Cổng | Dùng chung cổng của máy, hai chương trình không nghe cùng một cổng được | Mỗi container có mạng riêng, đều nghe cổng 80 bên trong; chỉ cổng mở ra máy (8082) phải khác nhau |
| Chép sang máy khác | Cài và cấu hình lại từng bước | Máy nào có Docker cũng chạy được bằng `docker compose up` |

Bản chất: container **cũng chỉ là tiến trình Linux**. Gõ `ps aux` trên máy ([MR15](/bai/tien-trinh): `a` tiến trình của mọi người dùng, `u` kèm tên người chạy, `x` cả tiến trình chạy nền) sẽ thấy cả Nginx trong container. Kernel tách riêng chúng bằng hai cơ chế:

| Cơ chế | Làm gì |
|---|---|
| namespace | Cho container "thế giới" riêng: danh sách tiến trình riêng (nên master thấy PID của mình là 1), mạng riêng, cây thư mục riêng, tên máy riêng |
| cgroup | Giới hạn tài nguyên container được dùng: CPU, RAM |

Docker không thay Linux; hiểu tiến trình, quyền, cổng, log trên Linux thì mới gỡ lỗi được container.

## 9. `docker compose -f 02-docker/compose.yaml up -d --build`

Build image rồi tạo và chạy container, đúng như khai báo trong `compose.yaml`. **Build** là chạy các bước trong Dockerfile để tạo ra image.

| Phần | Ý nghĩa |
|---|---|
| `docker compose` | Gọi Docker Compose: công cụ đọc file `compose.yaml` để tạo và chạy một hoặc nhiều container |
| `-f 02-docker/compose.yaml` | Dùng file này (**f**ile). Không ghi thì tìm `compose.yaml` ở thư mục đang đứng |
| `up` | Tạo những gì còn thiếu (mạng, container) rồi chạy |
| `-d` | Chạy nền (**d**etach), trả lại terminal ngay |
| `--build` | Luôn build lại image trước khi chạy |

File `compose.yaml` của bài:

```yaml
name: nginx-demo
services:
  nginx:
    build:
      context: ..
      dockerfile: 02-docker/Dockerfile
    image: nginx-demo:1.0
    ports:
      - "127.0.0.1:8082:80"
```

| Dòng | Ý nghĩa |
|---|---|
| `name: nginx-demo` | Tên project, dùng để đặt tên container, mạng |
| `services:` → `nginx:` | Một dịch vụ tên `nginx` |
| `build:` | Build image từ Dockerfile `02-docker/Dockerfile`; `context: ..` là thư mục gốc lúc build (Dockerfile chỉ chép được file nằm trong thư mục này) |
| `image: nginx-demo:1.0` | Tên image sau khi build: tên `nginx-demo`, phiên bản (tag) `1.0` |
| `ports: "127.0.0.1:8082:80"` | Cổng 8082 trên máy → cổng 80 trong container. Ghi `127.0.0.1` thì chỉ chính máy này gọi được |

Bên trong, Compose làm lần lượt: build image `nginx-demo:1.0`, tạo mạng `nginx-demo_default`, rồi tạo container `nginx-demo-nginx-1`. Nếu image và cấu hình không đổi thì giữ nguyên container đang chạy.

## 10. docker compose khác docker run

Muốn làm đúng như lệnh `compose up` ở câu 9 mà chỉ dùng lệnh `docker` thì phải gõ:

```bash
docker build -f 02-docker/Dockerfile -t nginx-demo:1.0 .
docker network create nginx-demo_default
docker run -d --name nginx-demo-nginx-1 --network nginx-demo_default -p 127.0.0.1:8082:80 nginx-demo:1.0
```

| Phần | Ý nghĩa |
|---|---|
| `docker build` | Tạo image từ Dockerfile |
| `-f 02-docker/Dockerfile` | `docker build -f`: dùng Dockerfile này (**f**ile) |
| `-t nginx-demo:1.0` | Đặt tên cho image (**t**ag): tên `nginx-demo`, phiên bản `1.0` |
| `.` | Thư mục gốc lúc build (context) là thư mục đang đứng |
| `docker network create tên` | Tạo một mạng riêng cho các container |
| `docker run` | Tạo một container từ image rồi chạy nó |
| `-d` | `docker run -d`: chạy nền (**d**etach) |
| `--name nginx-demo-nginx-1` | Đặt tên container |
| `--network nginx-demo_default` | Nối container vào mạng vừa tạo |
| `-p 127.0.0.1:8082:80` | Mở cổng (**p**ublish): cổng 8082 trên máy → cổng 80 trong container |
| `nginx-demo:1.0` | Chạy từ image này |

| | `docker run` | `docker compose` |
|---|---|---|
| Cấu hình nằm ở đâu | Trên dòng lệnh, gõ xong là thôi | Trong file `compose.yaml`, lưu lại được, đưa vào git được |
| Build image | Chạy `docker build` riêng | `up --build` làm luôn |
| Mạng | Dùng mạng mặc định | Tự tạo mạng riêng cho project |
| Gọi nhau bằng tên | Không | Các dịch vụ gọi nhau bằng tên dịch vụ |
| Nhiều container | Mỗi container một lệnh | Khai hết trong một file, một lệnh `up` |
| Sửa cấu hình rồi chạy lại | Tự xoá container cũ rồi `run` lại | `up -d` tự nhận ra, chỉ tạo lại cái cần |
| Dọn dẹp | Xoá từng container, từng mạng | `docker compose down` |
| Hợp với | Thử nhanh một container | Ứng dụng thật, nhiều container (web, database…) |

Compose không phải thứ khác Docker: bên dưới nó vẫn gọi Docker. Nó thay việc gõ nhiều lệnh dài bằng một file khai báo.

## 11. Node và Pod trong Kubernetes

Kubernetes chưa có bài riêng trong lộ trình. Nó là phần mềm điều khiển nhiều máy cùng chạy container: bạn khai báo "chạy 3 bản Nginx", Kubernetes tự chọn máy, tự chạy, chết thì tự tạo lại. Bài lab dùng **kind** để giả lập cả cụm bằng các container Docker trên một máy.

| Từ | Ý nghĩa | Trong bài |
|---|---|---|
| Cluster (cụm) | Nhóm máy chạy Kubernetes, quản lý chung | `nginx-local`, `nginx-multi` |
| **Node** | Một máy trong cụm (máy thật, máy ảo, hoặc ở bài này là container do kind tạo) | `nginx-local-control-plane` |
| Control-plane | Node "bộ não": nhận lệnh, lưu trạng thái, quyết định Pod chạy ở node nào | `nginx-multi-control-plane` |
| Worker | Node chạy Pod ứng dụng | `nginx-multi-worker` |
| **Pod** | Đơn vị nhỏ nhất Kubernetes chạy: bọc một hoặc vài container, có **một IP riêng** | `nginx-demo-565c6ddc5b-8r4w8` |
| Deployment | Khai báo "chạy N bản Pod này", tự tạo bù khi Pod chết | `deployment/nginx-demo` |
| Service | Địa chỉ cố định đứng trước các Pod, chia request cho chúng | `service/nginx-demo` |

Lồng vào nhau như sau:

```text
Cụm nginx-multi
├── Node nginx-multi-control-plane   (bộ não, không chạy Pod ứng dụng)
├── Node nginx-multi-worker
│     └── Pod nginx-demo-...-4mdlc   IP 10.244.1.3
│           └── Container nginx      (image nginx-demo:1.0)
└── Node nginx-multi-worker2
      ├── Pod nginx-demo-...-mpdv7   IP 10.244.2.3
      └── Pod nginx-demo-...-ctw89   IP 10.244.2.4
```

Xem bằng lệnh:

| Lệnh | Cho biết |
|---|---|
| `kubectl get nodes` | Các node và trạng thái (`Ready`) |
| `kubectl get pods -o wide` | Các Pod, IP của Pod, Pod nằm ở node nào |
| `kubectl describe pod tên-pod` | Chi tiết một Pod, sự kiện (tải image, khởi động, lỗi) |
| `kubectl logs tên-pod` | Log của container trong Pod |

| Phần | Ý nghĩa |
|---|---|
| `kubectl` | Lệnh nói chuyện với cụm Kubernetes |
| `get nodes`, `get pods` | Liệt kê các node, các Pod |
| `-o wide` | In thêm cột (**o**utput rộng): IP của Pod, node đang chạy Pod |
| `describe pod tên-pod` | In mọi thông tin của một Pod; phần `Events` cuối cùng ghi các sự kiện theo thời gian |
| `logs tên-pod` | In những gì container trong Pod ghi ra màn hình (giống `docker logs`) |

Node là **máy**, Pod là **thứ chạy trên máy**. Pod chết thì Deployment tạo Pod mới (tên mới, IP mới), có thể ở node khác.

## 12. Truy cập Pod thế nào

| Cách | Lệnh | Gọi từ đâu | Dùng khi |
|---|---|---|---|
| 1. Qua cổng của máy (Service NodePort) | `curl http://127.0.0.1:8083/whoami` | Ngoài cụm | Người dùng, demo. Cách bài lab dùng |
| 2. Đường hầm tới một Pod | `kubectl port-forward pod/tên-pod 8090:80` | Máy chạy kubectl | Gỡ lỗi đúng một Pod |
| 3. Đường hầm tới Service | `kubectl port-forward svc/nginx-demo 8091:80` | Máy chạy kubectl | Gỡ lỗi nhanh, không cần biết tên Pod |
| 4. Vào trong Pod | `kubectl exec tên-pod -- hostname` | Bên trong Pod | Xem file, chạy lệnh trong Pod |
| 5. Gọi tên Service | `curl http://nginx-demo/whoami` (chạy trong một Pod khác) | Trong cụm | Các ứng dụng trong cụm gọi nhau |
| 6. Gọi thẳng IP của Pod | `curl http://10.244.0.14/whoami` | Chỉ trong cụm | Gần như không dùng: IP **đổi** mỗi khi Pod tạo lại |

Đường đi của cách 1:

```text
curl 127.0.0.1:8083 (máy thật)
  → Docker chuyển vào container node, cổng 30083   (extraPortMappings trong kind-config.yaml)
  → NodePort 30083 của Service nginx-demo
  → một Pod có nhãn app=nginx-demo, cổng 80
  → Nginx trả về tên Pod
```

Tách từng phần trong các lệnh trên:

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `curl URL` | Gửi yêu cầu HTTP, in trang trả về | [MR24](/bai/kiem-tra-mang) |
| `/whoami` | Đường dẫn trang của bài lab, trả về tên Pod đã trả lời | |
| `NodePort` | Kiểu Service mở một cổng (30000–32767) trên mọi node | |
| `kubectl port-forward` | Mở đường hầm: gọi cổng trên máy mình thì được chuyển vào Pod. Lệnh đứng chờ tới khi bấm `Ctrl+C` | |
| `pod/tên-pod`, `svc/nginx-demo` | Tới một Pod cụ thể, hoặc tới Service (`svc`) để nó chọn một Pod | |
| `8090:80` | Cổng 8090 trên máy → cổng 80 trong Pod | |
| `kubectl exec tên-pod` | Chạy một lệnh bên trong container của Pod | |
| `--` | Hết phần của `kubectl`; phần sau là lệnh chạy bên trong Pod | |
| `hostname` | In tên máy; trong Pod thì tên máy chính là tên Pod | [Bài 25](/bai/thong-tin-he-thong) |
| `http://nginx-demo/` | Gọi bằng tên Service: DNS trong cụm đổi tên này thành địa chỉ của Service | [MR25](/bai/dns-phia-may-khach) |

Trên cloud còn có Service kiểu `LoadBalancer` (cấp IP công cộng) và Ingress (dùng tên miền); bài lab chưa dùng.

## 13. systemd khác systemctl

| | systemd | systemctl |
|---|---|---|
| Là gì | Chương trình quản lý hệ thống và dịch vụ. Là **tiến trình số 1** (PID 1) | **Lệnh** để ra lệnh cho systemd |
| Chạy khi nào | Luôn chạy nền, từ lúc bật máy tới lúc tắt | Chạy khi bạn gõ, làm xong thì thoát |
| File chương trình | `/lib/systemd/systemd` (`/sbin/init` trỏ tới nó) | `/usr/bin/systemctl` |
| Làm gì | Bật các dịch vụ khi khởi động, trông coi chúng, ghi nhật ký, tắt máy | Gửi yêu cầu: `start`, `stop`, `restart`, `reload`, `status`, `enable`, `disable` |

Hình dung: systemd là **người quản lý**, systemctl là **cái điều khiển** để bạn sai người quản lý. Gõ `sudo systemctl restart nginx` là bảo systemd khởi động lại Nginx; chính systemd mới làm việc đó. Học kỹ ở [MR16](/bai/systemd-dich-vu).

Xem trên máy:

```text
$ ps -o pid,user,cmd -p 1
    PID USER     CMD
      1 root     /sbin/init splash
$ ls -l /sbin/init
lrwxrwxrwx 1 root root 22 Oct 12 14:36 /sbin/init -> ../lib/systemd/systemd
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ps -o pid,user,cmd -p 1` | Xem tiến trình số 1: số PID, tài khoản chạy (`user`), lệnh đã chạy (`cmd`). Tách từng chữ ở câu 7 | [MR15](/bai/tien-trinh) |
| `/sbin/init splash` | Lệnh đã chạy PID 1. `splash` là tham số kernel bật màn hình chờ lúc khởi động | [MR7](/bai/trinh-nap-khoi-dong) |
| `ls -l /sbin/init` | Xem chi tiết file `/sbin/init` | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `l` ở đầu `lrwxrwxrwx` | File này là link mềm (symbolic link): một lối tắt trỏ tới file khác | [Bài 32](/bai/hard-link-soft-link) |
| `-> ../lib/systemd/systemd` | Link trỏ tới chương trình systemd. Vì vậy chạy `/sbin/init` chính là chạy systemd | [Bài 32](/bai/hard-link-soft-link) |

Một cặp tương tự: **journald** là phần của systemd đi thu nhật ký, **journalctl** là lệnh để đọc nhật ký đó (`journalctl -u nginx`, `-u` là chỉ lấy một unit; [MR17](/bai/nhat-ky-he-thong)).

Mỗi dịch vụ được khai báo trong một **unit file** đuôi `.service`, ví dụ `/usr/lib/systemd/system/nginx.service` (câu 7). Hai lệnh dễ nhầm:

| Lệnh | Bảo ai đọc lại cái gì | Học ở |
|---|---|---|
| `sudo systemctl reload nginx` | Bảo **Nginx** đọc lại cấu hình của Nginx | [MR16](/bai/systemd-dich-vu) |
| `sudo systemctl daemon-reload` | Bảo **systemd** đọc lại các unit file (sau khi sửa file `.service`) | [MR16](/bai/systemd-dich-vu) |

## 14. Đổi đường dẫn được không, vì sao phải đặt đúng chỗ

Đổi được, nhưng phải **khai báo** cho chương trình biết, và tài khoản chạy chương trình phải có quyền. Các thử nghiệm dưới đây chạy thật trên Nginx.

### File cấu hình đặt chỗ khác

| Thử | Kết quả |
|---|---|
| Để file ở `/tmp/nginx-demo.conf`, không sửa gì thêm | `curl` báo không kết nối được: Nginx **không đọc** file này, nên không ai nghe cổng 8081 |
| Chép vào `conf.d` nhưng đặt tên `nginx-demo.txt` | Vẫn không chạy: dòng `include /etc/nginx/conf.d/*.conf;` chỉ lấy file đuôi `.conf` |
| Để ở `/opt/cauhinh/nginx-demo.conf` **và** thêm `include /opt/cauhinh/*.conf;` vào `nginx.conf` | Chạy được, trang trả về bình thường |

Kết luận: Nginx chỉ đọc `nginx.conf` và những gì nó `include` (câu 3). Để ở `conf.d` là đúng chỗ đã được include sẵn, không phải sửa file gốc. Đặt chỗ khác phải sửa `nginx.conf`, mà file đó thuộc gói cài đặt, người khác vào máy cũng không biết tìm cấu hình ở đâu.

### File log đặt chỗ khác

Đổi `error_log` sang thư mục chưa có:

```text
nginx: [emerg] open() "/var/log/demo-moi/error.log" failed (2: No such file or directory)
nginx: configuration file /etc/nginx/nginx.conf test failed
```

Tạo thư mục rồi thì `nginx -t` qua. Nhưng còn một chuyện: chương trình dọn log `logrotate` của Ubuntu ([MR17](/bai/nhat-ky-he-thong)) chỉ xoay vòng `/var/log/nginx/*.log` (dòng đầu của `/etc/logrotate.d/nginx`). Log để chỗ khác sẽ không được nén, xoá bớt, lớn dần tới khi đầy ổ.

### Thư mục trang web đặt chỗ khác

Đổi `root` (dòng cấu hình Nginx chỉ thư mục chứa trang web) sang thư mục trong thư mục nhà của một người dùng, quyền `drwxr-x---`:

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `d` | Đây là thư mục | [Bài 30](/bai/phan-quyen-file) |
| `rwx` | Chủ được đọc, ghi, đi vào | [Bài 30](/bai/phan-quyen-file) |
| `r-x` | Nhóm được đọc và đi vào | [Bài 30](/bai/phan-quyen-file) |
| `---` | Người khác (trong đó có `www-data`) không được gì, kể cả đi vào. Viết bằng số là `750` | [Bài 30](/bai/phan-quyen-file) |

```text
HTTP/1.1 403 Forbidden
[error] *2 "/home/an/web/index.html" is forbidden (13: Permission denied)
```

Worker Nginx chạy bằng tài khoản dịch vụ (`www-data` trên Ubuntu), không vào được thư mục `750` của người khác nên trả **403**. Muốn đặt chỗ khác thì worker phải đọc được file và có quyền `x` (đi vào) ở **mọi thư mục cha** trên đường dẫn. Vì vậy trang web hay để ở `/srv` hoặc `/var/www`.

### Vì sao Linux xếp file theo các thư mục cố định

| Thư mục | Chứa gì | Trong bài lab |
|---|---|---|
| `/etc` | Cấu hình | `/etc/nginx/conf.d/nginx-demo.conf` |
| `/var/log` | Nhật ký | `/var/log/nginx/nginx-demo.access.log` |
| `/srv`, `/var/www` | Dữ liệu máy chủ phục vụ ra ngoài | `/srv/nginx-demo/html` |
| `/usr` | Chương trình | `/usr/sbin/nginx` |
| `/run` | File tạm lúc máy chạy | `/run/nginx.pid` |

Đây là chuẩn chung (FHS, [Bài 6](/bai/cay-thu-muc)) của các bản Linux: ai vào máy cũng biết cấu hình ở `/etc`, log ở `/var/log`; sao lưu `/etc` là giữ được cấu hình; gói cài đặt, logrotate, quyền mặc định đều làm sẵn theo các chỗ này. Đặt sai chỗ thì chương trình vẫn có thể chạy nếu khai báo đúng, nhưng mất những thứ làm sẵn đó.

## 15. Vì sao có lệnh cần sudo, có lệnh không

Mỗi lần một chương trình mở file, mở cổng, gửi lệnh cho dịch vụ, kernel kiểm tra: **tài khoản nào** đang chạy, và tài khoản đó **có quyền** không (chuỗi `rwx` của file, [Bài 30](/bai/phan-quyen-file)). Riêng root (UID 0, [Bài 26](/bai/quan-tri-nguoi-dung)) được bỏ qua kiểm tra. `sudo` là chạy **một lệnh** bằng quyền root ([Bài 8](/bai/sudo-va-root)).

Lệnh **không cần** sudo khi chỉ đọc thứ ai cũng đọc được, hoặc chỉ làm việc với file của mình. Lệnh **cần** sudo khi đụng vào thứ của root hoặc của cả hệ thống.

| Lệnh trong bài lab | Cần sudo? | Vì sao | Học ở |
|---|---|---|---|
| `curl http://127.0.0.1:8081/` | Không | Chỉ gửi request như một trình duyệt | [MR24](/bai/kiem-tra-mang) |
| `ss -ltn` | Không | Ai cũng xem được danh sách cổng đang nghe | [MR24](/bai/kiem-tra-mang) |
| `sudo ss -ltnp` | Cần (cho cột `Process`) | Tiến trình giữ cổng là của root; người thường không xem được tiến trình của root | [MR24](/bai/kiem-tra-mang) |
| `cat /etc/nginx/conf.d/nginx-demo.conf` | Không | File `-rw-r--r-- root root`: người khác được đọc (`r--`) | [Bài 12](/bai/xem-noi-dung-file) |
| `sudo nano /etc/nginx/conf.d/nginx-demo.conf` | Cần | Chỉ chủ (root) được ghi (`rw-`). `nano` là trình soạn thảo trong terminal | [Bài 19](/bai/trinh-soan-thao-vi) |
| `sudo nginx -t` | Cần | Phải mở `/run/nginx.pid` của root (câu 4) | [MR29](/bai/du-an-may-chu-web) |
| `systemctl status nginx` | Không | Chỉ xem trạng thái | [MR16](/bai/systemd-dich-vu) |
| `sudo systemctl reload nginx` | Cần | Điều khiển dịch vụ của cả hệ thống | [MR16](/bai/systemd-dich-vu) |
| `sudo tail -n 3 .../nginx-demo.access.log` | Tuỳ | File `-rw-r----- www-data adm`: thuộc nhóm `adm` thì đọc được, không thì cần sudo (câu 6) | [Bài 12](/bai/xem-noi-dung-file) |
| `sudo apt install nginx` | Cần | Ghi vào `/usr`, `/etc` của hệ thống | [MR1](/bai/apt-va-dpkg) |

Người dùng thường thử sửa file của root:

```text
-rw-r--r-- 1 root root   166 Nov 29 15:56 /etc/hosts
-rw-r----- 1 root shadow 634 Nov 27 16:23 /etc/shadow
bash: line 1: /etc/hosts: Permission denied
cat: /etc/shadow: Permission denied
```

`/etc/hosts` đọc được nhưng không ghi được; `/etc/shadow` (chứa mật khẩu đã mã hoá) người khác không có quyền gì nên đọc cũng không được.

Vì sao không làm mọi thứ bằng root cho tiện: gõ nhầm một lệnh có thể phá cả máy, và chương trình chạy bằng root mà có lỗ hổng thì kẻ xấu có toàn quyền. Vì vậy Nginx cũng chỉ để master chạy root, còn worker chạy `www-data` (câu 7). Ai được dùng `sudo` thì ghi trong `/etc/sudoers` (trên Ubuntu là thành viên nhóm `sudo`). Học kỹ ở bài [Phân quyền](/bai/phan-quyen-file) và bài [sudo và root](/bai/sudo-va-root).
