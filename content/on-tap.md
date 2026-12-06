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

## 16. `splash` là gì, `/sbin/init splash` là gì

Hiểu bốn chữ này trước:

| Khái niệm | Nghĩa |
|---|---|
| Kernel | Lõi của hệ điều hành, chương trình chạy đầu tiên sau GRUB (câu 18) |
| Tham số kernel | Các chữ GRUB đưa cho kernel lúc khởi động, giống tuỳ chọn của một lệnh: ổ gốc ở đâu, in nhiều hay ít thông báo… |
| PID 1 | Tiến trình đầu tiên kernel chạy. Trên Ubuntu và Mint, PID 1 là systemd (câu 13) |
| Màn hình chờ (splash screen) | Hình logo hiện lúc máy đang khởi động, che các dòng chữ chạy |

Xem GRUB đã đưa những tham số nào cho kernel (máy Linux Mint 22.3):

```text
$ cat /proc/cmdline
BOOT_IMAGE=/boot/vmlinuz-7.0.0-34-generic root=UUID=46553019-a7d3-4052-9d49-afa6e1911585 ro quiet splash
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | In nội dung file ra màn hình | [Bài 12](/bai/xem-noi-dung-file) |
| `/proc` | Thư mục ảo do kernel tạo lúc máy chạy, không nằm trên ổ đĩa. Đọc file trong đây là hỏi kernel | [Bài 6](/bai/cay-thu-muc) |
| `cmdline` | Dòng tham số kernel nhận được ở lần khởi động này | [MR7](/bai/trinh-nap-khoi-dong) |

| Tham số | Nghĩa |
|---|---|
| `BOOT_IMAGE=/boot/vmlinuz-7.0.0-34-generic` | File kernel GRUB đã nạp |
| `root=UUID=4655…` | Phân vùng chứa thư mục gốc `/`, gọi bằng UUID (mã riêng của phân vùng). Trùng với dòng đầu của `/etc/fstab` (câu 24) |
| `ro` | Lúc đầu gắn `/` ở chế độ chỉ đọc (**r**ead-**o**nly) để kiểm tra; sau đó systemd gắn lại cho ghi được |
| `quiet` | Kernel bớt in thông báo ra màn hình |
| `splash` | Bật màn hình chờ có logo |

**Vì sao PID 1 là `/sbin/init splash`:**

```text
$ ps -o pid,cmd -p 1
    PID CMD
      1 /sbin/init splash
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ps` | Xem các tiến trình | [MR15](/bai/tien-trinh) |
| `-o pid,cmd` | Chỉ in hai cột: số PID và lệnh đã chạy | [MR15](/bai/tien-trinh) |
| `-p 1` | Chỉ xem tiến trình có PID là 1 | [MR15](/bai/tien-trinh) |

Kernel đọc từng tham số. Chữ nào kernel hiểu (`ro`, `quiet`) thì kernel giữ lại. Chữ nào kernel không dùng, như `splash`, thì kernel chuyển cho PID 1 làm tham số. Vì vậy dòng lệnh của PID 1 là `/sbin/init splash`. `/sbin/init` là link mềm trỏ tới `/lib/systemd/systemd` (câu 13), nên PID 1 vẫn là systemd. Chữ `splash` chỉ là một tham số đi kèm.

Chương trình vẽ màn hình chờ là **Plymouth** (gói `plymouth`, có sẵn trên Ubuntu và Mint). Nó đọc `/proc/cmdline`, thấy chữ `splash` thì hiện logo. Hai chữ `quiet splash` được đặt trong `/etc/default/grub` (câu 17). Bỏ chúng đi thì lúc khởi động sẽ thấy các dòng chữ chạy.

```nho
cat /proc/cmdline → GRUB đã đưa cho kernel những tham số gì?
splash → bật logo lúc khởi động; kernel không dùng nên chuyển cho PID 1
/sbin/init → link tới systemd, nên PID 1 vẫn là systemd
```

## 17. Máy khởi động thế nào, GRUB nằm ở đâu

| Khái niệm | Nghĩa |
|---|---|
| Firmware | Phần mềm ghi sẵn trong chip trên bo mạch chủ, chạy ngay khi bấm nút nguồn |
| BIOS, UEFI | Hai loại firmware. BIOS là kiểu cũ; máy mới dùng UEFI |
| Trình nạp khởi động (bootloader) | Chương trình nhỏ có nhiệm vụ nạp kernel vào RAM rồi trao quyền cho kernel |
| GRUB | Trình nạp khởi động của hầu hết máy Linux. Hiện menu chọn hệ điều hành, nạp kernel, truyền tham số cho kernel |
| Phân vùng EFI | Một phân vùng nhỏ định dạng FAT (`vfat`). Máy UEFI tìm trình nạp khởi động trong phân vùng này |

```minhhoa
Bấm nút nguồn
  │
  ▼
Firmware (UEFI): kiểm tra phần cứng, tìm ổ khởi động
  │  chạy file trình nạp trong phân vùng EFI (/boot/efi)
  ▼
GRUB: hiện menu, nạp kernel (vmlinuz) và initrd vào RAM,
  │   truyền tham số "quiet splash"
  ▼
Kernel: nhận phần cứng, gắn ổ gốc /
  │
  ▼
systemd (PID 1): bật các dịch vụ (mạng, ssh, nginx...)
```

Chi tiết từng bước học ở [Bài 24](/bai/khoi-dong-he-thong); riêng GRUB học ở [MR7](/bai/trinh-nap-khoi-dong).

**GRUB không phải một file, nó nằm ở ba chỗ:**

| Chỗ | Là gì | Có sửa tay không |
|---|---|---|
| `/boot/efi/EFI/ubuntu/` | Chương trình GRUB mà firmware chạy (`shimx64.efi` chạy trước rồi gọi `grubx64.efi`). Nằm trên phân vùng EFI | Không. Lệnh `grub-install` ghi vào đây |
| `/boot/grub/grub.cfg` | Menu và lệnh nạp kernel, được sinh tự động | Không. Đầu file ghi `DO NOT EDIT THIS FILE` |
| `/etc/default/grub` | Các thiết lập: chờ bao lâu, mục mặc định, tham số kernel | Sửa ở đây, rồi chạy `sudo update-grub` để sinh lại `grub.cfg` |

Xem trên máy Linux Mint 22.3:

```text
$ lsblk -o NAME,FSTYPE,SIZE,MOUNTPOINTS /dev/sda
NAME   FSTYPE   SIZE MOUNTPOINTS
sda           894,3G 
├─sda1 vfat     476M /boot/efi
└─sda2 ext4   893,8G /
$ efibootmgr | grep -i ubuntu
Boot0004* Ubuntu	HD(1,GPT,87078800-b0df-4ed1-903e-0448ea98212e,0x800,0xee000)/File(\EFI\ubuntu\shimx64.efi)
$ ls /boot/efi
ls: cannot open directory '/boot/efi': Permission denied
$ ls /boot/grub
fonts
gfxblacklist.txt
grub.cfg
grubenv
locale
unicode.pf2
x86_64-efi
$ grep CMDLINE_LINUX_DEFAULT /etc/default/grub
GRUB_CMDLINE_LINUX_DEFAULT="quiet splash"
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `lsblk` | Liệt kê ổ đĩa và phân vùng dạng cây | [MR4](/bai/phan-vung-va-filesystem) |
| `-o NAME,FSTYPE,SIZE,MOUNTPOINTS` | Chỉ in các cột: tên, loại filesystem, dung lượng, thư mục được gắn vào | [MR4](/bai/phan-vung-va-filesystem) |
| `/dev/sda` | Chỉ xem ổ `sda` (câu 25) | [Bài 6](/bai/cay-thu-muc) |
| `efibootmgr` | Xem các mục khởi động firmware UEFI đang giữ. Máy BIOS không có lệnh này | [MR7](/bai/trinh-nap-khoi-dong) |
| <code>&#124;</code> | Đưa kết quả lệnh trái làm dữ liệu cho lệnh phải | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `grep -i ubuntu` | Giữ dòng có chữ `ubuntu`, không phân biệt hoa thường (`-i`) | [Bài 14](/bai/lenh-grep) |
| `ls /boot/efi` | Xem bên trong phân vùng EFI | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `grep CMDLINE_LINUX_DEFAULT /etc/default/grub` | Tìm dòng đặt tham số kernel trong file thiết lập của GRUB | [MR7](/bai/trinh-nap-khoi-dong) |

Đọc kết quả:

| Dòng | Nghĩa |
|---|---|
| `sda1 vfat 476M /boot/efi` | Phân vùng EFI: nhỏ, định dạng FAT, gắn vào `/boot/efi` |
| `sda2 ext4 … /` | Phân vùng chứa hệ điều hành |
| `Boot0004* Ubuntu … HD(1,GPT,…)` | Mục khởi động tên "Ubuntu" (Mint dựng trên Ubuntu nên dùng chung tên) nằm trên phân vùng **1** của ổ, tức `sda1` |
| `File(\EFI\ubuntu\shimx64.efi)` | File firmware chạy đầu tiên. Đường dẫn tính từ gốc phân vùng EFI, nên trong Linux nó là `/boot/efi/EFI/ubuntu/shimx64.efi` |
| `Permission denied` ở `/boot/efi` | `/etc/fstab` gắn phân vùng này với `umask=0077`, nghĩa là chỉ root được vào (câu 24). Muốn xem thì `sudo ls /boot/efi/EFI/ubuntu` |
| `GRUB_CMDLINE_LINUX_DEFAULT="quiet splash"` | Nơi đặt hai chữ `quiet splash` của câu 16 |

```nho
/etc/default/grub → muốn đổi GRUB thì sửa ở đây, rồi sudo update-grub
/boot/grub/grub.cfg → file sinh tự động, không sửa tay
/boot/efi → chương trình GRUB mà firmware UEFI chạy
```

## 18. Kernel, mã nguồn mở, distro là gì

| Khái niệm | Nghĩa |
|---|---|
| Kernel (lõi) | Phần trung tâm của hệ điều hành: chia CPU, RAM cho các chương trình, đọc ghi ổ đĩa, điều khiển thiết bị. Linux đúng nghĩa chỉ là kernel |
| Mã nguồn mở | Mã nguồn được công khai. Ai cũng được xem, sửa, phân phối lại, theo điều kiện của giấy phép (Linux dùng giấy phép GPL) |
| Công cụ GNU | Các chương trình cơ bản chạy trên kernel: `bash`, `ls`, `cp`, `grep`… |
| Trình quản lý gói | Công cụ cài và gỡ phần mềm: `apt` ([MR1](/bai/apt-va-dpkg)), `dnf` ([MR2](/bai/dnf-va-rpm)) |
| Distro (bản phân phối) | Kernel Linux + công cụ GNU + trình quản lý gói + giao diện + cấu hình sẵn, đóng gói thành một hệ điều hành hoàn chỉnh |

Một kernel, nhiều distro:

| Distro | Dựng trên | Cài phần mềm bằng |
|---|---|---|
| Debian | | `apt` |
| Ubuntu | Debian | `apt` |
| Linux Mint | Ubuntu | `apt` |
| Rocky Linux | Red Hat Enterprise Linux (RHEL) | `dnf` |

Xem máy đang chạy kernel nào, distro nào:

```text
$ uname -r
7.0.0-34-generic
$ grep -E '^(PRETTY_NAME|ID_LIKE)=' /etc/os-release
ID_LIKE="ubuntu debian"
PRETTY_NAME="Linux Mint 22.3"
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `uname` | In thông tin kernel | [Bài 25](/bai/thong-tin-he-thong) |
| `-r` | Chỉ in phiên bản kernel (**r**elease) | [Bài 25](/bai/thong-tin-he-thong) |
| `grep -E '...'` | Tìm dòng khớp mẫu. `-E` cho phép viết mẫu có `( \| )` nghĩa là "hoặc" | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `^(PRETTY_NAME\|ID_LIKE)=` | Dòng bắt đầu (`^`) bằng `PRETTY_NAME=` hoặc `ID_LIKE=` | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `/etc/os-release` | File ghi tên và phiên bản distro | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

| Dòng | Nghĩa |
|---|---|
| `7.0.0-34-generic` | Phiên bản kernel |
| `PRETTY_NAME="Linux Mint 22.3"` | Tên distro |
| `ID_LIKE="ubuntu debian"` | Distro này giống Ubuntu và Debian, nên hướng dẫn cho Ubuntu dùng được trên Mint |

**Kernel và distro là hai thứ riêng.** Trên cùng máy, chạy container Ubuntu và Rocky (câu 8, câu 10):

```text
$ docker run --rm ubuntu:24.04 uname -r
7.0.0-34-generic
$ docker run --rm rockylinux/rockylinux:9 uname -r
7.0.0-34-generic
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `docker run` | Tạo và chạy một container từ image (câu 10) | |
| `--rm` | Chạy xong thì xoá container | |
| `ubuntu:24.04`, `rockylinux/rockylinux:9` | Image của distro Ubuntu 24.04 và Rocky 9 | |
| `uname -r` | Lệnh chạy bên trong container | [Bài 25](/bai/thong-tin-he-thong) |

Cả hai container in **cùng phiên bản kernel của máy thật**. Container chỉ mang theo phần distro (thư viện, công cụ, `apt` hay `dnf`); kernel vẫn là của máy chạy nó. Đây cũng là chỗ khác nhau giữa container và máy ảo: máy ảo chạy kernel riêng của nó.

```nho
uname -r → máy đang chạy kernel phiên bản nào?
cat /etc/os-release → máy đang chạy distro nào?
container → dùng chung kernel của máy thật, chỉ mang theo phần distro
```

## 19. Shell là gì, đổi giữa sh và bash được không

**Shell** là chương trình nhận lệnh bạn gõ, hiểu lệnh rồi nhờ kernel chạy ([Bài 5](/bai/cau-truc-he-dieu-hanh)). Có nhiều shell:

| Shell | Là gì |
|---|---|
| `sh` | Tên chuẩn của shell trên mọi máy Unix. Trên Ubuntu và Mint, `/bin/sh` là link tới `dash` |
| `dash` | Shell nhỏ và nhanh, chỉ có cú pháp chuẩn. Ubuntu dùng để chạy script hệ thống |
| `bash` | Shell mặc định khi đăng nhập trên Ubuntu và Mint. Có thêm nhiều cú pháp tiện như `[[ ]]`, mảng |
| `zsh` | Shell khác, phải cài thêm (`sudo apt install zsh`) |

Xem trên máy Linux Mint 22.3:

```text
$ cat /etc/shells
# /etc/shells: valid login shells
/bin/sh
/usr/bin/sh
/bin/bash
/usr/bin/bash
/bin/rbash
/usr/bin/rbash
/usr/bin/dash
$ echo $SHELL
/bin/bash
$ ls -l /bin/sh
lrwxrwxrwx 1 root root 4 Jul 18 15:24 /bin/sh -> dash
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat /etc/shells` | Danh sách các shell được phép chọn làm shell đăng nhập | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `echo` | In chữ ra màn hình | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `$SHELL` | Biến chứa shell đăng nhập của bạn. `$` đứng trước tên biến là lấy giá trị của biến | [MR8](/bai/moi-truong-shell) |
| `ls -l /bin/sh` | Xem chi tiết `/bin/sh`. Chữ `l` đầu dòng và `-> dash` cho biết nó là link tới `dash` | [Bài 32](/bai/hard-link-soft-link) |

Trên máy này không có `zsh` trong danh sách, vì chưa cài.

**Đổi tạm:** gõ tên shell là vào shell đó, gõ `exit` là quay về. Biến `$0` cho biết đang ở shell nào:

```text
$ echo $0
bash
$ sh
$ echo $0
sh
$ [[ 1 == 1 ]] && echo dung
sh: 2: [[: not found
$ exit
$ [[ 1 == 1 ]] && echo dung
dung
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `$0` | Tên chương trình đang chạy, ở đây là tên shell | [MR10](/bai/bash-tinh-toan-tham-so) |
| `sh` | Mở shell `sh` (tức `dash`) chạy bên trong bash | |
| `[[ 1 == 1 ]]` | Phép so sánh viết theo kiểu riêng của bash | [MR11](/bai/bash-dieu-kien) |
| `&&` | Lệnh trái đúng thì mới chạy lệnh phải | [MR11](/bai/bash-dieu-kien) |
| `exit` | Thoát shell hiện tại, quay về shell trước | |

`dash` không hiểu `[[ ]]` nên báo `not found`; bash thì hiểu. Vì vậy script có cú pháp riêng của bash phải bắt đầu bằng `#!/bin/bash`, không dùng `#!/bin/sh` ([MR9](/bai/bash-script-dau-tien)).

**Đổi hẳn shell đăng nhập:** `chsh -s /bin/zsh` (**ch**ange **sh**ell, `-s` là shell mới).

| Điều kiện | Vì sao |
|---|---|
| Shell mới phải có trong `/etc/shells` | Người thường chỉ được chọn shell trong danh sách này. Muốn dùng `zsh` thì cài trước: cài xong nó tự thêm vào danh sách |
| Phải gõ mật khẩu của mình | `chsh` sửa cột 7 của `/etc/passwd` (câu 24) |
| Đăng xuất rồi đăng nhập lại mới có tác dụng | Shell đăng nhập chỉ được chọn lúc đăng nhập |

```nho
echo $SHELL → shell đăng nhập của mình là gì?
echo $0 → đang đứng trong shell nào?
sh trên Ubuntu → là dash, không hiểu cú pháp riêng của bash
```

## 20. Thư mục home của root ở đâu

Ba chỗ dễ nhầm:

| Đường dẫn | Là gì |
|---|---|
| `/` | Thư mục gốc, gốc của cả cây thư mục |
| `/root` | Thư mục home của tài khoản root |
| `/home/<tên>` | Thư mục home của người dùng thường. `/home/root` không có |

Xem trên máy Ubuntu 24.04, đăng nhập bằng người dùng thường `hocvien`:

```text
$ ls -ld / /root /home/hocvien
drwxr-xr-x 1 root    root    4096 Dec  4 11:30 /
drwxr-x--- 1 hocvien hocvien 4096 Dec  4 11:30 /home/hocvien
drwx------ 1 root    root    4096 Nov 27 16:23 /root
$ ls /root
ls: cannot open directory '/root': Permission denied
$ ls -d /home/root
ls: cannot access '/home/root': No such file or directory
$ echo ~root ~hocvien
/root /home/hocvien
$ grep -E "^(root|hocvien):" /etc/passwd
root:x:0:0:root:/root:/bin/bash
hocvien:x:1001:1001::/home/hocvien:/bin/bash
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls -ld` | Xem chi tiết chính thư mục (`-d`), không liệt kê bên trong | [Bài 30](/bai/phan-quyen-file) |
| `drwx------` ở `/root` | Chỉ root được đọc, ghi, đi vào. Vì vậy `ls /root` báo `Permission denied` | [Bài 30](/bai/phan-quyen-file) |
| `~root`, `~hocvien` | `~` một mình là home của mình. `~tên` là home của tài khoản `tên` | [Bài 9](/bai/pwd-va-cd) |
| `grep -E "^(root\|hocvien):" /etc/passwd` | Lấy dòng của hai tài khoản trong `/etc/passwd`. Cột thứ 6 là thư mục home (câu 24) | [Bài 26](/bai/quan-tri-nguoi-dung) |

Vì sao home của root không nằm trong `/home`: trên máy chủ, `/home` hay được đặt trên một ổ riêng. Nếu ổ đó hỏng hoặc chưa gắn, root vẫn đăng nhập được vào `/root` (nằm trên ổ gốc) để sửa máy.

```nho
/ → gốc cây thư mục
/root → home của root
/home/<tên> → home của người dùng thường
```

## 21. Script có phải là file không, quyền x là gì, chạy file .sh thế nào

| Khái niệm | Nghĩa |
|---|---|
| Script | File văn bản chứa các lệnh để shell chạy lần lượt. Đúng, script là một file thường (`-` ở đầu `ls -l`) |
| Chạy (thực thi, execute) | Bảo kernel tạo một tiến trình mới từ file. Với file văn bản, kernel đọc dòng đầu để biết phải nhờ chương trình nào đọc file |
| Shebang | Dòng đầu `#!/bin/bash` của script: chạy file này bằng `/bin/bash` |
| Quyền `x` | Trên file: được phép chạy file. Trên thư mục: được phép đi vào (`cd`) và mở các file bên trong |

Tạo script in ra "Xin chao" rồi chạy thử (máy Ubuntu 24.04, người dùng `hocvien`):

```text
$ echo '#!/bin/bash' > hello.sh
$ echo 'echo "Xin chao"' >> hello.sh
$ cat hello.sh
#!/bin/bash
echo "Xin chao"
$ ls -l hello.sh
-rw-r--r-- 1 hocvien hocvien 28 Dec  4 11:33 hello.sh
$ ./hello.sh
bash: ./hello.sh: Permission denied
$ bash hello.sh
Xin chao
$ chmod +x hello.sh
$ ls -l hello.sh
-rwxr-xr-x 1 hocvien hocvien 28 Dec  4 11:33 hello.sh
$ ./hello.sh
Xin chao
$ hello.sh
bash: hello.sh: command not found
$ echo $PATH
/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo '#!/bin/bash' > hello.sh` | Ghi dòng shebang vào file `hello.sh`. `>` ghi đè, file chưa có thì tạo mới. Dùng nháy đơn để shell không hiểu nhầm dấu `!` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `echo 'echo "Xin chao"' >> hello.sh` | Ghi thêm dòng lệnh vào cuối file (`>>` ghi nối) | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `./hello.sh` | Chạy file `hello.sh` nằm trong thư mục hiện tại (`.`) | [MR9](/bai/bash-script-dau-tien) |
| `bash hello.sh` | Mở bash và bảo bash đọc file này | [MR9](/bai/bash-script-dau-tien) |
| `chmod +x hello.sh` | Thêm quyền chạy (`x`) cho file | [Bài 31](/bai/lenh-phan-quyen) |
| `$PATH` | Danh sách các thư mục shell tìm lệnh, cách nhau bằng dấu `:` | [MR8](/bai/moi-truong-shell) |

Vì sao từng dòng ra như vậy:

| Lệnh | Kết quả | Vì sao |
|---|---|---|
| `./hello.sh` lần đầu | `Permission denied` | File mới tạo là `-rw-r--r--`, chưa ai có `x` |
| `bash hello.sh` | Chạy được | Người được chạy là `bash` (có sẵn `x`). Bash chỉ **đọc** file như dữ liệu, nên file chỉ cần quyền `r` |
| `./hello.sh` sau `chmod +x` | Chạy được | Có `x`. Kernel đọc shebang `#!/bin/bash` rồi chạy `/bin/bash ./hello.sh` |
| `hello.sh` không có `./` | `command not found` | Shell chỉ tìm lệnh trong các thư mục của `$PATH`. Thư mục hiện tại không có trong đó, nên phải viết `./` |

Quyền `x` trên **thư mục**:

```text
$ mkdir thumuc
$ touch thumuc/a.txt
$ chmod u-x thumuc
$ ls -ld thumuc
drw-r-xr-x 2 hocvien hocvien 4096 Dec  4 11:33 thumuc
$ cd thumuc
bash: cd: thumuc: Permission denied
$ cat thumuc/a.txt
cat: thumuc/a.txt: Permission denied
$ chmod u+x thumuc
$ cd thumuc
$ pwd
/home/hocvien/thumuc
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir thumuc` | Tạo thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `touch thumuc/a.txt` | Tạo file rỗng bên trong | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `chmod u-x thumuc` | Bỏ quyền `x` của chủ (`u`) | [Bài 31](/bai/lenh-phan-quyen) |
| `chmod u+x thumuc` | Trả lại quyền `x` cho chủ | [Bài 31](/bai/lenh-phan-quyen) |
| `pwd` | In thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |

Chủ thư mục vẫn có `rw`, nhưng thiếu `x` thì không `cd` vào được, cũng không mở được file bên trong. Đây chính là lỗi 403 của Nginx ở câu 14.

| Quyền | Trên file | Trên thư mục |
|---|---|---|
| `r` | Đọc nội dung | Xem danh sách tên bên trong (`ls`) |
| `w` | Sửa nội dung | Tạo, xoá, đổi tên file bên trong |
| `x` | Chạy như một chương trình | Đi vào (`cd`) và mở file bên trong |

```nho
chmod +x file.sh → cho phép chạy file
./file.sh → chạy file trong thư mục hiện tại (cần x)
bash file.sh → bash đọc file, không cần x
x trên thư mục → được cd vào và mở file bên trong
```

## 22. `ls -la` đọc thế nào

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-l` | Dạng dài (**l**ong): mỗi file một dòng, có quyền, chủ, dung lượng, ngày sửa | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-a` | Hiện cả file ẩn (**a**ll): file có tên bắt đầu bằng dấu chấm | [Bài 6](/bai/cay-thu-muc) |
| `-la` | Gộp `-l` và `-a` làm một | [Bài 7](/bai/terminal-va-cu-phap) |

So sánh có và không có `-a`, trong thư mục home của `hocvien` (máy Ubuntu 24.04, sau khi làm câu 21):

```text
$ ls -l
total 8
-rwxr-xr-x 1 hocvien hocvien   28 Dec  4 11:33 hello.sh
drwxr-xr-x 2 hocvien hocvien 4096 Dec  4 11:33 thumuc
$ ls -la
total 32
drwxr-x--- 1 hocvien hocvien 4096 Dec  4 11:33 .
drwxr-xr-x 1 root    root    4096 Nov 27 16:23 ..
-rw-r--r-- 1 hocvien hocvien  220 Mar 31  2024 .bash_logout
-rw-r--r-- 1 hocvien hocvien 3771 Mar 31  2024 .bashrc
-rw-r--r-- 1 hocvien hocvien  807 Mar 31  2024 .profile
-rwxr-xr-x 1 hocvien hocvien   28 Dec  4 11:33 hello.sh
drwxr-xr-x 2 hocvien hocvien 4096 Dec  4 11:33 thumuc
```

`-a` hiện thêm năm dòng:

| Tên | Là gì |
|---|---|
| `.` | Chính thư mục đang xem (`/home/hocvien`) |
| `..` | Thư mục cha (`/home`) |
| `.bashrc`, `.profile`, `.bash_logout` | File cấu hình của shell. Tên bắt đầu bằng `.` nên `ls` thường không hiện ([MR8](/bai/moi-truong-shell)) |

Đọc một dòng, từ trái sang phải:

```minhhoa
-rwxr-xr-x  1  hocvien  hocvien  28  Dec  4 11:33  hello.sh
│└───┬───┘  │  └──┬──┘  └──┬──┘  │   └────┬────┘  └──┬───┘
│  quyền    │    chủ      nhóm  byte  ngày sửa      tên
loại file   số link
```

| Cột | Ví dụ | Nghĩa | Học ở |
|---|---|---|---|
| Ký tự đầu | `-` | Loại file: `-` file thường, `d` thư mục, `l` link… (câu 28) | [Bài 6](/bai/cay-thu-muc) |
| 9 ký tự sau | `rwxr-xr-x` | Quyền của chủ, nhóm, người khác (mỗi nhóm 3 ký tự) | [Bài 30](/bai/phan-quyen-file) |
| Số | `1` | Số hard link: có mấy tên cùng trỏ tới dữ liệu này. File thường hay là 1 | [Bài 32](/bai/hard-link-soft-link) |
| Chủ | `hocvien` | Tài khoản sở hữu file | [Bài 30](/bai/phan-quyen-file) |
| Nhóm | `hocvien` | Nhóm sở hữu file | [Bài 28](/bai/quan-tri-nhom) |
| Dung lượng | `28` | Số byte. Thư mục thường hiện `4096`: đó là chỗ lưu danh sách tên bên trong, không phải tổng dung lượng các file bên trong. Thư mục chứa rất nhiều file thì số này lớn hơn (như `/tmp` ở câu 26) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| Ngày giờ | `Dec  4 11:33` | Lần sửa nội dung gần nhất. File cũ hơn nửa năm thì hiện năm thay cho giờ (`Mar 31  2024`) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| Tên | `hello.sh` | Tên file | |

Dòng `total` là tổng dung lượng các file trong danh sách, tính bằng khối 1 KB. Có `-a` thì tính thêm các file ẩn, nên tăng từ 8 lên 32.

Hai tuỳ chọn hay đi kèm: `-h` in dung lượng dễ đọc (`4.0K`, `1.2M`), `-A` hiện file ẩn nhưng bỏ `.` và `..`.

```nho
ls -la → thư mục này có những gì, kể cả file ẩn, quyền ra sao?
tên bắt đầu bằng . → file ẩn, chỉ hiện khi có -a
```

## 23. `/usr/local` chứa gì, máy có phần mềm nào ở đó

| Cài bằng | Nằm ở | Ai quản lý |
|---|---|---|
| `apt install` | `/usr/bin`, `/usr/lib`… | Trình quản lý gói: tự cập nhật, gỡ sạch được ([MR1](/bai/apt-va-dpkg)) |
| Tự tay: tải file chạy về, tự biên dịch, `npm install -g`, script cài đặt | `/usr/local/bin`, `/usr/local/lib`… | Người quản trị. `apt` không đụng vào |
| Ứng dụng lớn tải về nguyên thư mục | `/opt/<tên>` | Người quản trị |

Để riêng như vậy thì file cài tay không bị `apt` ghi đè, và nhìn vào là biết cái gì do mình tự cài ([Bài 6](/bai/cay-thu-muc)).

Xem trên máy Linux Mint 22.3:

```text
$ ls -l /usr/local/bin
total 32
lrwxrwxrwx 1 root root   70 Sep 10 18:03 antigravity -> /home/thanhle/Applications/antigravity-ide/Antigravity-x64/antigravity
-rwxr-xr-x 1 root root 8301 Nov 20  2025 apt
lrwxrwxrwx 1 root root   20 Sep  6 13:37 cloudflared -> /usr/bin/cloudflared
-rwxr-xr-x 1 root root  536 Apr 26  2022 gnome-help
-rwxr-xr-x 1 root root  196 Feb  7  2019 highlight-mint
lrwxrwxrwx 1 root root   43 Jul 18 16:18 nest -> ../lib/node_modules/@nestjs/cli/bin/nest.js
lrwxrwxrwx 1 root root   29 Nov  3 15:23 packettracer -> /opt/pt/packettracer.AppImage
-rwxr-xr-x 1 root root 1201 May 31  2023 search
-rwxr-xr-x 1 root root  553 Apr 26  2022 yelp
$ dpkg -S /usr/local/bin/apt /usr/local/bin/packettracer
mintsystem: /usr/local/bin/apt
dpkg-query: no path found matching pattern /usr/local/bin/packettracer
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls -l /usr/local/bin` | Xem chi tiết các file trong `/usr/local/bin` | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `->` | Link mềm: tên bên trái trỏ tới file bên phải | [Bài 32](/bai/hard-link-soft-link) |
| `dpkg -S <file>` | Hỏi file này thuộc gói nào (**S**earch). Không thuộc gói nào thì báo `no path found` | [MR1](/bai/apt-va-dpkg) |

Chạy `dpkg -S` cho từng file thì chia được hai nhóm:

| Nhóm | File | Nghĩa |
|---|---|---|
| Tự cài, không thuộc gói nào | `antigravity`, `cloudflared`, `nest`, `packettracer` | Link do người dùng hoặc trình cài đặt tạo, trỏ tới chương trình thật ở chỗ khác (`/opt/pt`, thư mục home, `/usr/local/lib/node_modules`…) |
| Thuộc gói của Mint | `apt`, `highlight-mint`, `search` (gói `mintsystem`), `gnome-help`, `yelp` (gói `ubuntu-system-adjustments`) | Ngoại lệ riêng của Linux Mint. Trên Ubuntu gốc `/usr/local/bin` rỗng |

**Thứ tự trong `PATH` (câu 21):** `/usr/local/bin` đứng trước `/usr/bin`. Nên cùng một tên, bản ở `/usr/local/bin` được chạy trước:

```text
$ which -a apt
/usr/local/bin/apt
/usr/bin/apt
/bin/apt
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `which` | Gõ tên lệnh thì file nào được chạy | [Bài 17](/bai/whereis-va-which) |
| `-a` | In **tất cả** chỗ có lệnh trùng tên, theo thứ tự tìm (**a**ll) | [Bài 17](/bai/whereis-va-which) |

Trên Mint, gõ `apt` là chạy `/usr/local/bin/apt` của Mint (một script Python bọc ngoài `apt` thật). `/bin/apt` là cùng file với `/usr/bin/apt`, vì `/bin` là link tới `/usr/bin`.

```nho
/usr/local → phần mềm tự cài, apt không quản lý
dpkg -S file → file này thuộc gói nào? (không thuộc gói nào thì là tự cài)
which -a lệnh → có mấy bản trùng tên, bản nào chạy trước?
```

## 24. Bên trong `/etc`: passwd, shadow, fstab, hosts

`/etc` chứa file cấu hình của hệ thống và dịch vụ ([Bài 6](/bai/cay-thu-muc)). Bốn file hay gặp nhất:

| File | Chứa gì | Học ở |
|---|---|---|
| `/etc/passwd` | Danh sách tài khoản | [Bài 26](/bai/quan-tri-nguoi-dung) |
| `/etc/shadow` | Mật khẩu đã băm và hạn mật khẩu | [Bài 26](/bai/quan-tri-nguoi-dung) |
| `/etc/fstab` | Lúc khởi động gắn ổ nào vào thư mục nào | [MR5](/bai/mount-va-fstab) |
| `/etc/hosts` | Bảng đổi tên máy thành địa chỉ IP, có sẵn trên máy | [Bài 33](/bai/cau-hinh-mang) |

### /etc/passwd

```text
$ grep -E "^(root|www-data|hocvien):" /etc/passwd
root:x:0:0:root:/root:/bin/bash
www-data:x:33:33:www-data:/var/www:/usr/sbin/nologin
hocvien:x:1001:1001::/home/hocvien:/bin/bash
```

Mỗi dòng là một tài khoản, 7 cột cách nhau bằng dấu `:`. Đọc dòng `hocvien`:

| Cột | Giá trị | Nghĩa |
|---|---|---|
| 1 | `hocvien` | Tên tài khoản |
| 2 | `x` | Mật khẩu nằm ở `/etc/shadow`, không nằm ở đây |
| 3 | `1001` | UID: số định danh tài khoản. root là `0` |
| 4 | `1001` | GID: số của nhóm chính |
| 5 | (trống) | Thông tin mô tả (GECOS): họ tên, số phòng… Ubuntu ghi dạng `Họ Tên,,,` |
| 6 | `/home/hocvien` | Thư mục home (câu 20) |
| 7 | `/bin/bash` | Shell đăng nhập (câu 19) |

Tài khoản dịch vụ như `www-data` (Nginx chạy worker bằng tài khoản này, câu 7) có shell `/usr/sbin/nologin`: chương trình dùng được, nhưng không ai đăng nhập vào được.

### /etc/shadow

```text
$ ls -l /etc/passwd /etc/shadow
-rw-r--r-- 1 root root   1006 Nov 27 16:23 /etc/passwd
-rw-r----- 1 root shadow  634 Nov 27 16:23 /etc/shadow
$ grep hocvien /etc/shadow
grep: /etc/shadow: Permission denied
$ sudo grep -E "^(root|hocvien):" /etc/shadow
[sudo] password for hocvien:
root:*:20767:0:99999:7:::
hocvien:$y$j9T$BFTT0qNxZr8ar6sk41ZzP0$bU8YuYNm03K59LtuqGtq5Qz6/fjocbfglq71DEKMdh1:20784:0:99999:7:::
```

`/etc/passwd` ai cũng đọc được, vì nhiều chương trình cần tra tên tài khoản. `/etc/shadow` người khác không có quyền gì (`---`), nên phải dùng `sudo` (câu 15). 9 cột của dòng `hocvien`:

| Cột | Giá trị | Nghĩa |
|---|---|---|
| 1 | `hocvien` | Tên tài khoản |
| 2 | `$y$j9T$...` | Mật khẩu đã **băm**: biến thành chuỗi không đảo ngược được. Lúc đăng nhập, mật khẩu gõ vào được băm rồi so với chuỗi này. `$y$` là cách băm yescrypt. `*` hoặc `!` là không đăng nhập bằng mật khẩu được |
| 3 | `20784` | Ngày đổi mật khẩu gần nhất, đếm số ngày từ 1/1/1970. `date -d "1970-01-01 + 20784 days" +%F` ra `2026-11-27` ([Bài 22](/bai/ngay-gio-he-thong)) |
| 4 | `0` | Phải đợi ít nhất bao nhiêu ngày mới được đổi lại |
| 5 | `99999` | Sau bao nhiêu ngày thì mật khẩu hết hạn. `99999` là gần như không bao giờ |
| 6 | `7` | Báo trước 7 ngày khi sắp hết hạn |
| 7 | (trống) | Hết hạn bao nhiêu ngày thì khoá tài khoản |
| 8 | (trống) | Ngày tài khoản hết hạn |
| 9 | (trống) | Để dành, chưa dùng |

Cột 4 đến 6 đổi bằng lệnh `chage` ([Bài 27](/bai/lenh-quan-ly-nguoi-dung)).

### /etc/fstab

Máy Linux Mint 22.3 (bỏ các dòng chú thích):

```text
$ grep -v '^#' /etc/fstab
UUID=46553019-a7d3-4052-9d49-afa6e1911585 /               ext4    errors=remount-ro 0       1
UUID=7E3B-C955  /boot/efi       vfat    umask=0077      0       1
UUID=76992945-4b0a-4552-bf98-934478e72a20 /mnt/data ext4 defaults,nofail,nodev,nosuid,x-systemd.device-timeout=10s 0 2
/swapfile none swap sw 0 0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep -v '^#'` | Bỏ các dòng bắt đầu bằng `#` (`-v` là lấy dòng **không** khớp) | [Bài 14](/bai/lenh-grep) |

Mỗi dòng một ổ, 6 cột. Đọc dòng đầu:

| Cột | Giá trị | Nghĩa |
|---|---|---|
| 1. Ổ nào | `UUID=4655…1585` | Phân vùng, gọi bằng UUID. Dùng UUID vì tên `/dev/sda2` có thể đổi khi cắm thêm ổ |
| 2. Gắn vào đâu | `/` | Thư mục gốc |
| 3. Loại filesystem | `ext4` | Câu 29 |
| 4. Tuỳ chọn | `errors=remount-ro` | Gặp lỗi filesystem thì gắn lại ở chế độ chỉ đọc, để không hỏng thêm |
| 5. dump | `0` | Cho công cụ sao lưu cũ `dump`. Gần như luôn là `0` |
| 6. Thứ tự kiểm tra | `1` | Lúc khởi động `fsck` kiểm tra ổ này trước. `2` là kiểm tra sau, `0` là không kiểm tra |

| Từ | Nghĩa | Học ở |
|---|---|---|
| Remount (gắn lại) | Gắn lại một phân vùng đang dùng với thiết lập mới, không cần gỡ ra | [MR5](/bai/mount-va-fstab) |
| `fsck` | Công cụ kiểm tra và sửa lỗi filesystem | [MR6](/bai/dung-luong-va-sua-loi) |

Ba dòng còn lại:

| Dòng | Nghĩa |
|---|---|
| `/boot/efi vfat umask=0077` | Phân vùng EFI (câu 17). `umask=0077` là chỉ root được vào |
| `/mnt/data ext4 defaults,nofail,…` | Ổ thứ hai. `nofail`: thiếu ổ này máy vẫn khởi động tiếp |
| `/swapfile none swap sw 0 0` | Bật file swap lúc khởi động (câu 27) |

Sai một dòng trong `fstab` có thể làm máy không khởi động được. Sửa xong thì chạy `sudo mount -a` để thử trước khi khởi động lại ([MR5](/bai/mount-va-fstab)).

### /etc/hosts

Máy Linux Mint 22.3, tên máy là `thanhle`:

```text
$ cat /etc/hosts
127.0.0.1	localhost
127.0.1.1	thanhle

# The following lines are desirable for IPv6 capable hosts
::1     ip6-localhost ip6-loopback
fe00::0 ip6-localnet
ff00::0 ip6-mcastprefix
ff02::1 ip6-allnodes
ff02::2 ip6-allrouters
$ ping -c 1 thanhle
PING thanhle (127.0.1.1) 56(84) bytes of data.
64 bytes from thanhle (127.0.1.1): icmp_seq=1 ttl=64 time=0.150 ms

--- thanhle ping statistics ---
1 packets transmitted, 1 received, 0% packet loss, time 0ms
rtt min/avg/max/mdev = 0.150/0.150/0.150/0.000 ms
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ping` | Gửi gói tin thử tới một máy xem có trả lời không | [MR24](/bai/kiem-tra-mang) |
| `-c 1` | Chỉ gửi 1 gói (**c**ount) rồi dừng | [MR24](/bai/kiem-tra-mang) |
| `thanhle` | Tên máy. `ping` đổi tên này thành `127.0.1.1` nhờ dòng thứ hai của `/etc/hosts` | [MR25](/bai/dns-phia-may-khach) |

Mỗi dòng là `địa-chỉ-IP  tên`. `127.0.0.1` và `127.0.1.1` đều là chính máy này (loopback, [MR23](/bai/mang-can-ban)); Ubuntu và Mint dùng `127.0.1.1` cho tên máy. Các dòng có `::` là địa chỉ IPv6.

| | `/etc/hosts` | DNS |
|---|---|---|
| Phạm vi | Chỉ máy này | Cả mạng, cả Internet |
| Ai ghi | Người quản trị máy, sửa file | Chủ tên miền, sửa bản ghi DNS |
| Ví dụ | `thanhle → 127.0.1.1` | `google.com → IP của Google` |
| Tra trước hay sau | Trước. Có tên trong file là dùng luôn | Sau, khi `/etc/hosts` không có |

DNS (Domain Name System, hệ thống phân giải tên miền) là các máy chủ trên mạng đổi tên miền thành IP. Thứ tự tra ghi ở dòng `hosts:` trong `/etc/nsswitch.conf`: `files` (`/etc/hosts`) đứng trước `dns` ([MR25](/bai/dns-phia-may-khach)). Vì vậy thêm một dòng vào `/etc/hosts` là cách nhanh để trỏ một tên miền về máy mình khi thử web.

### Vì sao /etc/hosts giống DNS (note)

Giống vì **cùng làm một việc**: đổi tên ra địa chỉ IP. Và giống không phải tình cờ: **`/etc/hosts` có trước, DNS được làm ra để thay nó.** RFC 1034, tài liệu gốc của DNS (năm 1987), kể lại: thời mạng ARPANET, tên và IP của **mọi máy** nằm trong **một file chung** tên `HOSTS.TXT`, do một trung tâm (NIC) giữ, máy nào cũng tải file đó về. Mạng lớn nhanh thì cách này hỏng:

| Vấn đề của một file chung | RFC 1034 viết |
|---|---|
| Mỗi lần có bản mới, mọi máy tải lại cả file: lượng tải tăng theo **bình phương** số máy | "proportional to the square of the number of hosts in the network" |
| Muốn đổi một tên phải chờ trung tâm sửa file | "had to wait for the NIC to change HOSTS.TXT" |
| Các tổ chức muốn tự đặt tên theo cấu trúc của mình | "wanted some local structure on the name space" |

DNS sửa cả ba bằng cách **chia nhỏ cuốn danh bạ**: tên xếp thành cây theo tổ chức, mỗi tổ chức tự giữ phần tên của mình trên máy chủ của mình, máy nào cần thì đi hỏi. File `/etc/hosts` vẫn ở lại trên mọi máy, nhưng chỉ còn lo **chuyện của chính máy đó**: tên máy (`thanhle → 127.0.1.1` ở trên), hoặc trỏ tạm một tên miền khi thử.

### DNS là gì (note)

**DNS** là danh bạ đổi tên miền ra IP **của cả Internet**, không nằm trên một máy nào mà chia cho rất nhiều máy chủ. RFC 1034 chia DNS thành ba phần:

| Phần (RFC 1034) | Nghĩa | Ví dụ |
|---|---|---|
| Không gian tên dạng cây (domain name space) | Tên đọc từ phải sang trái, từ gốc xuống: gốc `.`, rồi `com`, rồi `example.com`, rồi `www.example.com` | `www.example.com` |
| Máy chủ tên (name server) | Máy chủ giữ thông tin của một phần cây và trả lời câu hỏi về phần đó | Máy chủ của `example.com` biết IP của `www.example.com` |
| Bộ phân giải (resolver) | Chương trình đi hỏi các máy chủ tên thay cho chương trình của bạn, rồi nhớ kết quả một lúc | Trên Ubuntu: `systemd-resolved` ở `127.0.0.53`; rồi tới máy chủ DNS của router nhà, của nhà mạng ([MR25](/bai/dns-phia-may-khach), [NW12](/bai/dns-nat)) |

### Thử: /etc/hosts đứng trước DNS

Máy ảo Ubuntu 24.04. Tra tên `example.com` khi `/etc/hosts` chưa có tên này:

```text
$ grep ^hosts /etc/nsswitch.conf
hosts:          files dns
$ getent hosts example.com
2606:4700:10::ac42:93f3 example.com
2606:4700:10::6814:179a example.com
$ curl -s http://example.com/ | grep -o "<title>.*</title>"
<title>Example Domain</title>
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep ^hosts /etc/nsswitch.conf` | Dòng quy định thứ tự tra tên: `files` (`/etc/hosts`) trước, `dns` sau | [MR25](/bai/dns-phia-may-khach) |
| `getent hosts example.com` | Tra tên **theo đúng thứ tự đó**, như `ping`, `curl` vẫn làm. `/etc/hosts` không có nên kết quả đến từ DNS: hai địa chỉ IPv6 của `example.com` | [MR25](/bai/dns-phia-may-khach) |
| `curl -s http://example.com/` | Tải trang chủ, không in thanh tiến trình | [MR24](/bai/kiem-tra-mang) |
| `grep -o "<title>.*</title>"` | Chỉ in phần khớp mẫu: tiêu đề trang | [Bài 14](/bai/lenh-grep) |

Giờ chạy tạm một máy chủ web nginx ngay trên máy (trong Docker, câu 8), rồi thêm một dòng vào `/etc/hosts` trỏ `example.com` về chính máy:

```text
$ docker run -d --name web-hosts -p 80:80 nginx:alpine
f16a15d76725353fb29c7fb476ad211a2adc2630802ade8dd183ba25962a7d51
$ echo "127.0.0.1 example.com" | sudo tee -a /etc/hosts
127.0.0.1 example.com
$ getent hosts example.com
127.0.0.1       example.com
$ curl -s http://example.com/ | grep -o "<title>.*</title>"
<title>Welcome to nginx!</title>
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `docker run -d --name web-hosts -p 80:80 nginx:alpine` | Chạy nền một container nginx tên `web-hosts`, nối cổng 80 của máy vào cổng 80 của container | |
| `echo "..." \| sudo tee -a /etc/hosts` | Ghi thêm (`-a`, append) dòng `127.0.0.1 example.com` vào cuối `/etc/hosts`. Dùng `sudo tee` vì chỉ root được ghi file này | [Bài 13](/bai/chuyen-huong-va-pipe) |

`getent` giờ trả `127.0.0.1`: tên có trong `/etc/hosts` là dùng luôn, **không hỏi DNS nữa**. `curl` gọi đúng tên `example.com` mà nhận trang **"Welcome to nginx!"** của máy mình. Xoá dòng đó đi:

```text
$ sudo sed -i '/^127.0.0.1 example.com$/d' /etc/hosts
$ sleep 5
$ getent hosts example.com
2606:4700:10::ac42:93f3 example.com
2606:4700:10::6814:179a example.com
$ curl -s http://example.com/ | grep -o "<title>.*</title>"
<title>Example Domain</title>
$ docker rm -f web-hosts
web-hosts
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sed -i '/^127.0.0.1 example.com$/d' /etc/hosts` | Xoá thẳng trong file (`-i`) dòng khớp mẫu (`d`, delete) | [MR19](/bai/loc-van-ban) |
| `sleep 5` | Chờ 5 giây, lý do ngay dưới | |
| `docker rm -f web-hosts` | Dừng và xoá container nginx thử | |

Mọi thứ trở lại như cũ. Vì sao phải chờ: `/etc/hosts` hết tên thì `getent` hỏi DNS qua `systemd-resolved` (`127.0.0.53`), mà dịch vụ này **cũng đọc `/etc/hosts`** (cài đặt `ReadEtcHosts=` mặc định là `yes`) và còn giữ bản cũ trong chốc lát. Lần chạy thử đầu tiên, gọi `getent` ngay sau khi xoá vẫn ra `127.0.0.1`.

```nho
/etc/passwd → có những tài khoản nào, home và shell ở đâu?
/etc/shadow → mật khẩu đã băm, cần sudo mới đọc
/etc/fstab → khởi động thì gắn ổ nào vào đâu
/etc/hosts → tên máy đổi ra IP nào, tra trước DNS
DNS → danh bạ chia cho nhiều máy chủ, làm ra để thay file HOSTS.TXT chung
getent hosts <tên> → tra tên đúng như ping, curl tra
```

## 25. `/dev`, thiết bị ảo, `/dev/null` bỏ dữ liệu thế nào

| Khái niệm | Nghĩa |
|---|---|
| File thiết bị | Trong Linux, thiết bị cũng hiện ra như một file trong `/dev`. Đọc ghi file đó là đọc ghi thiết bị ([Bài 6](/bai/cay-thu-muc)) |
| Thiết bị khối (`b`, block) | Đọc ghi theo từng khối, đi tới chỗ nào cũng được: ổ cứng, USB |
| Thiết bị ký tự (`c`, character) | Đọc ghi lần lượt từng byte: cổng serial, webcam, bàn phím |
| Thiết bị ảo | Do kernel tạo bằng phần mềm, không có phần cứng thật phía sau: `/dev/null`, `/dev/zero` |

Xem trên máy Linux Mint 22.3:

```text
$ ls -l /dev/sda /dev/nvme0n1 /dev/video0 /dev/ttyS0 /dev/null /dev/zero
crw-rw-rw-  1 root root      1,  3 Dec  4 09:18 /dev/null
brw-rw----  1 root disk    259,  0 Dec  4 09:17 /dev/nvme0n1
brw-rw----  1 root disk      8,  0 Dec  4 09:17 /dev/sda
crw-rw----  1 root dialout   4, 64 Dec  4 09:17 /dev/ttyS0
crw-rw----+ 1 root video    81,  0 Dec  4 09:18 /dev/video0
crw-rw-rw-  1 root root      1,  5 Dec  4 09:18 /dev/zero
```

| File | Loại | Là gì |
|---|---|---|
| `/dev/sda` | `b` | Ổ cứng SATA thứ nhất (`sda1`, `sda2` là các phân vùng của nó) |
| `/dev/nvme0n1` | `b` | Ổ SSD NVMe |
| `/dev/ttyS0` | `c` | Cổng serial thứ nhất. Có file nhưng laptop này không có cổng thật (xem dưới) |
| `/dev/video0` | `c` | Thiết bị video, thường là webcam. Dấu `+` sau quyền là có thêm quyền riêng (ACL) cho người đang ngồi máy |
| `/dev/null` | `c`, ảo | Ghi gì vào cũng mất. Đọc ra thì luôn rỗng |
| `/dev/zero` | `c`, ảo | Đọc ra bao nhiêu cũng toàn byte 0 |

Ở file thiết bị, chỗ cột dung lượng là hai số như `8, 0`: số đầu chỉ driver nào của kernel lo thiết bị này, số sau là thiết bị thứ mấy của driver đó.

### Thiết bị nào là phần cứng thật (note)

Note hỏi `/dev/nvme0n1`, `/dev/video0`, `/dev/ttyS0` có phải thiết bị vật lý không. Có file trong `/dev` **chưa chắc** có phần cứng phía sau. Muốn biết thì xem thiết bị đó nằm đâu trong `/sys`, thư mục kernel dùng để bày ra mọi thiết bị nó đang quản lý. Mỗi thiết bị có một link trong `/sys/class/<loại>/`, trỏ tới chỗ thật của nó trong `/sys/devices`. Máy Linux Mint 22.3:

```text
$ readlink -f /sys/class/block/nvme0n1 /sys/class/video4linux/video0 /sys/class/tty/ttyS0 /sys/class/mem/null
/sys/devices/pci0000:00/0000:00:0e.0/pci10000:e0/10000:e0:1c.4/10000:e1:00.0/nvme/nvme0/nvme0n1
/sys/devices/pci0000:00/0000:00:14.0/usb1/1-6/1-6:1.0/video4linux/video0
/sys/devices/platform/serial8250/serial8250:0/serial8250:0.0/tty/ttyS0
/sys/devices/virtual/mem/null
$ cat /sys/class/video4linux/video0/name
Integrated_Webcam_HD: Integrate
$ lsblk -d -o NAME,SIZE,ROTA,TRAN /dev/nvme0n1 /dev/sda
NAME      SIZE ROTA TRAN
sda     894,3G    0 sata
nvme0n1 238,5G    0 nvme
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `readlink -f` | In đường dẫn thật cuối cùng mà link trỏ tới | [Bài 32](/bai/hard-link-soft-link) |
| `/sys/class/block`, `video4linux`, `tty`, `mem` | Thiết bị xếp theo loại: ổ đĩa, camera, cổng serial và terminal, thiết bị bộ nhớ (`null`, `zero`) | |
| `/sys/class/video4linux/video0/name` | Tên driver đặt cho camera | |
| `lsblk -d -o NAME,SIZE,ROTA,TRAN` | Liệt kê ổ đĩa, chỉ ổ chứ không kể phân vùng (`-d`), chọn cột (`-o`): tên, cỡ, có phải đĩa quay không (`ROTA` 1 là ổ HDD, 0 là SSD), nối bằng gì (`TRAN`) | [Bài 25](/bai/thong-tin-he-thong) |

| Đường dẫn đi qua | Nghĩa | Kết luận |
|---|---|---|
| `pci…/nvme/nvme0/nvme0n1` | Bus PCI (đường nối linh kiện trên bo mạch), tới bộ điều khiển NVMe | `/dev/nvme0n1` là ổ SSD thật, `lsblk` báo 238,5G, nối kiểu `nvme` |
| `pci…/usb1/…/video0` | Một thiết bị USB | `/dev/video0` là webcam thật, gắn sẵn trên laptop, bên trong nối bằng USB |
| `platform/serial8250/…/ttyS0` | Do driver cổng serial (8250) tự tạo, không đi qua linh kiện nào | `/dev/ttyS0` **không có cổng thật phía sau** (xem ngay dưới) |
| `virtual/mem/null` | `virtual`: kernel tạo bằng phần mềm | `/dev/null` là thiết bị ảo |

**Không có cổng mà vẫn có file `/dev/ttyS0`, vì sao?** Lúc khởi động, driver cổng serial **tạo sẵn** một số cổng, máy có cổng hay không cũng tạo. Số cổng là cài đặt `CONFIG_SERIAL_8250_RUNTIME_UARTS` khi biên dịch kernel, tài liệu của kernel ghi: "the maximum number of serial ports you want the kernel to register at boot time". Ubuntu và Linux Mint đặt là 32:

```text
$ grep RUNTIME_UARTS /boot/config-$(uname -r)
CONFIG_SERIAL_8250_RUNTIME_UARTS=32
$ ls /dev/ttyS* | wc -l
32
$ journalctl -k -b -o cat | grep -E "8250|ttyS"
Serial: 8250/16550 driver, 32 ports, IRQ sharing enabled
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `/boot/config-$(uname -r)` | File cài đặt đã dùng để biên dịch kernel đang chạy. `$(uname -r)` được thay bằng phiên bản kernel | [Bài 25](/bai/thong-tin-he-thong) |
| `ls /dev/ttyS* \| wc -l` | Đếm số file `ttyS…` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `journalctl -k -b` | Thông báo của kernel (`-k`) trong lần khởi động này (`-b`) | [MR17](/bai/nhat-ky-he-thong) |
| `-o cat` | Chỉ in nội dung thông báo, bỏ giờ và tên máy ở đầu dòng | |
| `grep -E "8250\|ttyS"` | Giữ dòng có `8250` hoặc `ttyS` | [Bài 14](/bai/lenh-grep) |

Kernel chỉ báo đã tạo 32 cổng, **không có dòng nào báo tìm thấy cổng `ttyS0`**: laptop này không có cổng serial.

**So với máy ảo có cổng serial.** Máy ảo Ubuntu 24.04 chạy bằng QEMU. QEMU giả lập một cổng serial loại 16550A: làm bằng phần mềm, nhưng kernel trong máy ảo thấy như phần cứng thật.

```text
$ sudo dmesg | grep "ttyS0 at"
[    0.496070] 00:04: ttyS0 at I/O 0x3f8 (irq = 4, base_baud = 115200) is a 16550A
$ readlink -f /sys/class/tty/ttyS0 /sys/class/tty/ttyS1
/sys/devices/pnp0/00:04/00:04:0/00:04:0.0/tty/ttyS0
/sys/devices/platform/serial8250/serial8250:0/serial8250:0.1/tty/ttyS1
$ sudo grep -E '^(0|1):' /proc/tty/driver/serial
0: uart:16550A port:000003F8 irq:4 tx:31991 rx:0 RTS|CTS|DTR|DSR|CD
1: uart:unknown port:000002F8 irq:3
$ sudo stty -F /dev/ttyS0 | head -2
speed 9600 baud; line = 0;
min = 1; time = 0;
$ sudo stty -F /dev/ttyS1
stty: /dev/ttyS1: Input/output error
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo dmesg` | In thông báo của kernel. Ubuntu chỉ cho root đọc | [MR17](/bai/nhat-ky-he-thong) |
| `/proc/tty/driver/serial` | Bảng các cổng serial của driver, chỉ root đọc được | |
| `stty -F /dev/ttyS0` | Đọc cài đặt của cổng (`-F`: file thiết bị nào) | |

| Dòng | Nghĩa |
|---|---|
| `ttyS0 at I/O 0x3f8 … is a 16550A` | Kernel **tìm thấy** chip cổng serial loại 16550A ở địa chỉ `0x3f8`, đặt tên là `ttyS0`. Laptop không có dòng này |
| `pnp0/00:04/…/ttyS0` | `ttyS0` gắn với thiết bị `00:04` do firmware của máy ảo khai báo (mã `PNP0501`, cổng serial). `ttyS1` vẫn chỉ là chỗ để sẵn dưới `platform/serial8250`, như `ttyS0` của laptop |
| `uart:16550A` và `uart:unknown` | Cổng 0 có chip, cổng 1 không có (`unknown`) |
| `tx:31991` | Cổng 0 đã gửi đi 31991 byte |
| `speed 9600 baud` | Cổng có thật nên đọc được cài đặt: tốc độ 9600 baud |
| `Input/output error` | `ttyS1` có file nhưng không có chip phía sau: mở ra là lỗi |

31991 byte đó là thông báo khởi động. Dòng lệnh kernel của máy ảo (`cat /proc/cmdline`) có `console=tty1 console=ttyS0`. Theo tài liệu serial console của kernel, `console=ttyS0` là gửi thông báo của kernel ra cổng serial. Máy ảo này chạy không có màn hình (QEMU chạy với `-display none`) và `-serial file:serial.log`: mọi byte gửi ra cổng serial được ghi vào file `serial.log` trên laptop, mở ra thấy đúng dòng `ttyS0 at I/O 0x3f8 …` ở trên. Đó là cách xem máy ảo khởi động.

Cắm cáp chuyển USB sang serial vào máy thì nó hiện ra là `/dev/ttyUSB0` ("First USB serial converter" trong danh sách thiết bị của kernel), không phải `ttyS`.

### `/dev/null` và `/dev/zero`

**Làm sao biết ghi vào `/dev/null` là mất?** So với một file thường (máy Ubuntu 24.04):

```text
$ echo "xin chao" > a.txt
$ wc -c a.txt
9 a.txt
$ echo "xin chao" > /dev/null
$ cat /dev/null
$ wc -c /dev/null
0 /dev/null
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `>` | Ghi kết quả của lệnh vào file | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `wc -c` | Đếm số byte của file (**c** là byte) | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `cat /dev/null` | Đọc `/dev/null`: không in ra gì | [Bài 12](/bai/xem-noi-dung-file) |

Ghi `xin chao` (8 chữ và dấu xuống dòng, 9 byte) vào `a.txt` thì file có 9 byte. Ghi vào `/dev/null` thì đọc lại không có gì, vẫn 0 byte: kernel nhận dữ liệu rồi bỏ đi.

**Dùng làm gì:** giấu những dòng không cần xem. Ví dụ tìm file khắp `/etc` bằng người dùng thường:

```text
$ find /etc -name hosts
/etc/hosts
find: ‘/etc/ssl/private’: Permission denied
find: ‘/etc/credstore’: Permission denied
find: ‘/etc/credstore.encrypted’: Permission denied
$ find /etc -name hosts 2>/dev/null
/etc/hosts
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `find /etc -name hosts` | Tìm trong `/etc` file tên `hosts` | [Bài 16](/bai/lenh-find) |
| `2>/dev/null` | Đưa các thông báo lỗi (luồng số 2) vào `/dev/null`. Kết quả đúng vẫn hiện | [Bài 13](/bai/chuyen-huong-va-pipe) |

`curl -o /dev/null` ở câu 1 cũng vậy: bỏ nội dung trang, chỉ giữ mã trạng thái.

**`/dev/zero`:** đọc 10 byte rồi xem từng byte bằng `od`:

```text
$ head -c 10 /dev/zero | od
0000000 000000 000000 000000 000000 000000
0000012
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `head -c 10` | Lấy 10 byte đầu (`-c` tính theo byte, không theo dòng) | [Bài 12](/bai/xem-noi-dung-file) |
| <code>&#124;</code> | Đưa 10 byte đó cho lệnh `od` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `od` | In dữ liệu ra dạng số (**o**ctal **d**ump). Mặc định dùng hệ bát phân (cơ số 8), gộp 2 byte thành một số | [MR21](/bai/ngon-ngu-mui-gio) |

| Kết quả | Nghĩa |
|---|---|
| `0000000` | Vị trí bắt đầu của dòng: byte thứ 0 |
| `000000` × 5 | 5 số, mỗi số là 2 byte, tất cả bằng 0. Đúng 10 byte 0 |
| `0000012` | Vị trí cuối, viết ở hệ bát phân: 12 (cơ số 8) = 1×8 + 2 = 10 byte |

`/dev/zero` dùng để tạo một file toàn số 0 có cỡ cố định, ví dụ làm ổ đĩa ảo để tập chia phân vùng ([MR6](/bai/dung-luong-va-sua-loi)).

```nho
/dev/null → thùng rác: ghi vào là mất, đọc ra rỗng
2>/dev/null → giấu thông báo lỗi
/dev/zero → đọc ra toàn byte 0
b / c ở đầu ls -l → thiết bị khối (ổ đĩa) / thiết bị ký tự
readlink -f /sys/class/<loại>/<tên> → pci, usb: phần cứng thật; virtual: ảo
/dev/ttyS0..31 → kernel tạo sẵn, có file chưa chắc có cổng
```

## 26. `/tmp`: khi nào bị xoá, xoá file đang dùng có lỗi không

`/tmp` chứa file tạm của chương trình và người dùng. Ai cũng ghi được vào đây.

```text
$ ls -ld /tmp
drwxrwxrwt 24 root root 643072 Dec  4 11:34 /tmp
```

`rwxrwxrwx`: ai cũng tạo được file trong đây. Ký tự cuối là `t` (sticky bit) thay cho `x`: trong thư mục này, ai chỉ xoá được file **của mình**, không xoá được file của người khác ([MR20](/bai/quyen-dac-biet)).

### Khi nào bị xoá

Trên Ubuntu 24.04 và Linux Mint 22 (máy Linux Mint 22.3):

```text
$ df -h /tmp
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda2       879G  368G  467G  45% /
$ grep /tmp /usr/lib/tmpfiles.d/tmp.conf
D /tmp 1777 root root 30d
#q /var/tmp 1777 root root 30d
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `df -h /tmp` | `/tmp` nằm trên ổ nào. Ở đây là ổ gốc `/dev/sda2`, tức `/tmp` nằm trên ổ cứng chứ không nằm trong RAM | [Bài 25](/bai/thong-tin-he-thong) |
| `/usr/lib/tmpfiles.d/tmp.conf` | Quy tắc dọn `/tmp` của `systemd-tmpfiles`, chương trình dọn file tạm của systemd | [MR18](/bai/lap-lich-cong-viec) |

| Chữ trong quy tắc | Nghĩa |
|---|---|
| `D` | Tạo thư mục nếu chưa có, và **xoá hết bên trong mỗi lần khởi động máy** |
| `/tmp` | Thư mục áp dụng |
| `1777` | Quyền `rwxrwxrwt` ở trên (`1` là sticky bit) |
| `root root` | Chủ và nhóm |
| `30d` | Thêm nữa: file **không được dùng tới trong 30 ngày** thì bị xoá. Việc này chạy mỗi ngày một lần (`systemd-tmpfiles-clean.timer`) |
| `#q /var/tmp …` | Dòng có `#` ở đầu là chú thích, không có tác dụng. `/var/tmp` không bị xoá khi khởi động lại: file tạm cần giữ qua lần khởi động thì để ở đó |

Vậy file trong `/tmp` mất khi khởi động lại máy, hoặc khi để đó hơn 30 ngày không dùng.

### Xoá file mà chương trình đang dùng

Thử trên máy Ubuntu 24.04: cho `tail -f` mở một file trong `/tmp`, rồi xoá file đó.

```text
$ echo "dong 1" > /tmp/tam.txt
$ tail -f /tmp/tam.txt &
[1] 10
dong 1
$ rm /tmp/tam.txt
$ ls /tmp/tam.txt
ls: cannot access '/tmp/tam.txt': No such file or directory
$ jobs
[1]+  Running                 tail -f /tmp/tam.txt &
$ ls -l /proc/$!/fd | grep tam
lr-x------ 1 hocvien hocvien 64 Dec  4 11:30 3 -> /tmp/tam.txt (deleted)
$ kill %1
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tail -f` | Mở file, in phần cuối rồi chờ in tiếp những dòng mới (**f**ollow) | [Bài 12](/bai/xem-noi-dung-file) |
| `&` | Chạy lệnh ở nền. `[1] 10` là việc số 1, PID 10 | [MR15](/bai/tien-trinh) |
| `rm` | Xoá file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `jobs` | Xem các việc đang chạy nền | [MR15](/bai/tien-trinh) |
| `$!` | PID của lệnh chạy nền gần nhất (ở đây là 10) | [MR15](/bai/tien-trinh) |
| `/proc/<PID>/fd` | Các file mà tiến trình đang mở. Mỗi file mở có một số (`0`, `1`, `2`, `3`…) | |
| `grep tam` | Chỉ giữ dòng có chữ `tam` | [Bài 14](/bai/lenh-grep) |
| `kill %1` | Dừng việc số 1 | [MR15](/bai/tien-trinh) |

Đọc kết quả:

| Dòng | Nghĩa |
|---|---|
| `ls` báo `No such file` | Tên `/tmp/tam.txt` đã bị xoá khỏi thư mục |
| `Running` | `tail` vẫn chạy bình thường, **không lỗi** |
| `3 -> /tmp/tam.txt (deleted)` | `tail` vẫn giữ file đó mở ở số 3; kernel đánh dấu `(deleted)` |

`rm` chỉ xoá **tên** của file. Dữ liệu (inode, [Bài 32](/bai/hard-link-soft-link)) còn nằm trên ổ tới khi chương trình cuối cùng đóng file. Nên chương trình đang mở file thì vẫn đọc ghi tiếp được. Lỗi chỉ xảy ra khi chương trình **mở lại file theo tên** sau đó, ví dụ chương trình lưu file khoá hoặc file socket (câu 28) trong `/tmp`: bị xoá thì lần sau tìm không thấy. Ổ đĩa cũng chưa được giải phóng tới khi chương trình đóng file ([MR6](/bai/dung-luong-va-sua-loi)).

```nho
/tmp → xoá sạch khi khởi động lại, file không dùng 30 ngày cũng bị xoá
/var/tmp → file tạm cần giữ qua lần khởi động lại
rm file đang mở → chương trình vẫn chạy; dữ liệu còn tới khi chương trình đóng file
```

## 27. swapfile là gì

| Khái niệm | Nghĩa |
|---|---|
| Swap | Vùng trên ổ đĩa dùng thêm cho RAM. RAM sắp đầy thì kernel chuyển những phần bộ nhớ ít dùng ra swap, nhường RAM cho chương trình cần |
| Swapfile | Swap dạng một file thường (ví dụ `/swapfile`). Cách khác là dùng nguyên một phân vùng làm swap |

Ví dụ: máy có 8 GB RAM, các chương trình đang dùng 7,8 GB, mở thêm chương trình cần 1 GB. Không có swap thì kernel có thể phải giết bớt chương trình. Có swap thì kernel chuyển phần ít dùng ra ổ đĩa, chương trình mới vẫn chạy được, chỉ chậm hơn.

| | RAM | SSD |
|---|---|---|
| Tốc độ | Rất nhanh | Chậm hơn RAM nhiều lần |

Xem trên máy Linux Mint 22.3:

```text
$ ls -l /swapfile
-rw------- 1 root root 8589934592 Oct 26 14:04 /swapfile
$ swapon --show
NAME      TYPE SIZE USED PRIO
/swapfile file   8G   0B   -1
$ free -h
               total        used        free      shared  buff/cache   available
Mem:            19Gi       6,6Gi       6,6Gi       1,1Gi       7,5Gi        12Gi
Swap:          8,0Gi          0B       8,0Gi
$ grep swap /etc/fstab
/swapfile none swap sw 0 0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `swapon --show` | Liệt kê các vùng swap đang bật | [MR4](/bai/phan-vung-va-filesystem) |
| `free -h` | Xem RAM và swap đã dùng bao nhiêu | [Bài 25](/bai/thong-tin-he-thong) |
| `grep swap /etc/fstab` | Dòng bật swap lúc khởi động (câu 24) | [MR5](/bai/mount-va-fstab) |

| Phần kết quả | Nghĩa |
|---|---|
| `-` ở đầu `-rw-------` | Swapfile là file thường |
| `rw-------`, chủ `root` | Chỉ root đọc ghi được. Swap chứa bản sao bộ nhớ của các chương trình, có thể có cả mật khẩu, nên không ai khác được đọc |
| `8589934592` | 8 GB tính bằng byte |
| `TYPE file`, `SIZE 8G` | Swap dạng file, cỡ 8 GB |
| `USED 0B` | Chưa dùng tới swap: RAM (19 GB, còn 12 GB `available`) đang đủ |

Swap bắt đầu được dùng nhiều mà máy chậm hẳn đi thì là thiếu RAM thật, nên tắt bớt chương trình hoặc thêm RAM.

### Chạy thật ví dụ trong note

Note: máy 8 GB RAM đang dùng 7,8 GB, mở thêm chương trình cần 1 GB. Thử y như vậy trên máy ảo Ubuntu 24.04 có 6,8 GiB RAM, chưa có swap. Chương trình thử là script Python `mem.py`: xin bộ nhớ từng khối 256 MiB tới đủ số MiB ghi sau tên script, rồi đọc lại toàn bộ.

```python
# Xin bộ nhớ từng khối 256 MiB cho tới đủ số MiB ghi ở tham số, rồi đọc lại mỗi trang một byte.
import subprocess, sys, time
mib = int(sys.argv[1])
khoi = []
t0 = time.time()
for i in range(mib // 256):
    khoi.append(bytearray(256 * 1024 * 1024))
    if (i + 1) * 256 % 1024 == 0:
        print(f"đã giữ {(i + 1) * 256} MiB, {time.time() - t0:.1f} giây", flush=True)
print(f"xin xong {mib} MiB trong {time.time() - t0:.1f} giây", flush=True)
subprocess.run(["free", "-h"])
t1 = time.time()
tong = sum(sum(k[::4096]) for k in khoi)
print(f"đọc lại {mib} MiB trong {time.time() - t1:.1f} giây", flush=True)
```

| Dòng | Ý nghĩa |
|---|---|
| `bytearray(256 * 1024 * 1024)` | Một khối 256 MiB toàn số 0. Python ghi số 0 vào cả khối nên khối đó chiếm RAM thật |
| `subprocess.run(["free", "-h"])` | Xin xong thì chạy `free -h` để xem RAM và swap lúc đó |
| `k[::4096]` | Lấy cứ 4096 byte một byte, tức chạm vào mọi trang bộ nhớ (mỗi trang 4096 byte). Đo xem đọc lại hết mất bao lâu |

**Lần 1: chương trình cần 4 GiB, RAM đủ.**

```text
$ free -h
               total        used        free      shared  buff/cache   available
Mem:           6.8Gi       617Mi       774Mi       1.1Mi       5.7Gi       6.2Gi
Swap:             0B          0B          0B
$ swapon --show
$ python3 mem.py 4096; echo "exit=$?"
đã giữ 1024 MiB, 1.0 giây
đã giữ 2048 MiB, 3.6 giây
đã giữ 3072 MiB, 4.6 giây
đã giữ 4096 MiB, 5.8 giây
xin xong 4096 MiB trong 5.8 giây
               total        used        free      shared  buff/cache   available
Mem:           6.8Gi       4.6Gi       114Mi       1.1Mi       2.3Gi       2.1Gi
Swap:             0B          0B          0B
đọc lại 4096 MiB trong 0.0 giây
exit=0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `free -h` | RAM và swap: tổng, đã dùng, còn dùng được (`available`) | [Bài 25](/bai/thong-tin-he-thong) |
| `swapon --show` | Không in gì: máy chưa có swap | [MR4](/bai/phan-vung-va-filesystem) |
| `python3 mem.py 4096` | Chạy script, xin 4096 MiB | |
| `; echo "exit=$?"` | Chạy xong thì in mã thoát của lệnh vừa rồi (`$?`). `0` là thành công | [Bài 13](/bai/chuyen-huong-va-pipe) |

`used` lên 4.6Gi, `available` còn 2.1Gi. Đọc lại 4096 MiB nằm trong RAM: 0.0 giây.

**Lần 2: chương trình cần 7 GiB, nhiều hơn RAM, không có swap.**

```text
$ python3 mem.py 7168; echo "exit=$?"
đã giữ 1024 MiB, 0.4 giây
đã giữ 2048 MiB, 0.7 giây
đã giữ 3072 MiB, 1.1 giây
đã giữ 4096 MiB, 1.5 giây
đã giữ 5120 MiB, 2.4 giây
đã giữ 6144 MiB, 3.3 giây
bash: line 5: 25839 Killed                  python3 mem.py 7168
exit=137
$ sudo dmesg | grep -i "out of memory" | tail -1
[19350.733626] Out of memory: Killed process 25839 (python3) total-vm:6835676kB, anon-rss:6603648kB, file-rss:2304kB, shmem-rss:0kB, UID:1000 pgtables:13004kB oom_score_adj:0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo dmesg` | Thông báo của kernel. Ubuntu chỉ cho root đọc | [MR17](/bai/nhat-ky-he-thong) |
| `grep -i "out of memory"` | Giữ dòng có chữ `out of memory`, không phân biệt hoa thường (`-i`) | [Bài 14](/bai/lenh-grep) |
| `tail -1` | Chỉ lấy dòng cuối, tức lần gần nhất | [Bài 12](/bai/xem-noi-dung-file) |

| Kết quả | Nghĩa |
|---|---|
| `Killed` | Chưa xin đủ 7 GiB thì chương trình bị giết (bash ghi thêm `line 5` vì lệnh chạy trong một script) |
| `exit=137` | Theo tài liệu bash, chương trình chết vì tín hiệu số N thì mã thoát là 128 + N. 137 = 128 + 9, tín hiệu 9 là `SIGKILL` ([MR15](/bai/tien-trinh)) |
| `Out of memory: Killed process 25839 (python3)` | Kernel tự giết tiến trình 25839 vì hết bộ nhớ. Bộ phận làm việc này gọi là OOM killer (OOM: out of memory) |
| `anon-rss:6603648kB` | Lúc bị giết, chương trình đang giữ khoảng 6,3 GiB trong RAM |

Tài liệu bộ nhớ của kernel viết: khi bộ nhớ cạn và kernel "unable to reclaim enough memory" (không lấy lại được đủ bộ nhớ), nó gọi OOM killer, chọn một tiến trình để giết "for the sake of the overall system health" (để cả hệ thống còn chạy được). Không có swap thì không có chỗ để đẩy bớt bộ nhớ ra, nên chương trình bị giết.

**Lần 3: thêm swapfile 4 GiB, chạy lại đúng chương trình đó.**

```text
$ sudo fallocate -l 4G /swapfile
$ sudo chmod 600 /swapfile
$ sudo mkswap /swapfile
Setting up swapspace version 1, size = 4 GiB (4294963200 bytes)
no label, UUID=0d98c27f-3667-41d5-955f-0fae85d7c040
$ sudo swapon /swapfile
$ swapon --show
NAME      TYPE SIZE USED PRIO
/swapfile file   4G   0B   -2
$ python3 mem.py 7168; echo "exit=$?"
đã giữ 1024 MiB, 0.4 giây
đã giữ 2048 MiB, 0.7 giây
đã giữ 3072 MiB, 1.1 giây
đã giữ 4096 MiB, 1.5 giây
đã giữ 5120 MiB, 1.8 giây
đã giữ 6144 MiB, 2.2 giây
đã giữ 7168 MiB, 5.0 giây
xin xong 7168 MiB trong 5.0 giây
               total        used        free      shared  buff/cache   available
Mem:           6.8Gi       6.7Gi       176Mi       832Ki       107Mi        96Mi
Swap:          4.0Gi       810Mi       3.2Gi
đọc lại 7168 MiB trong 14.0 giây
exit=0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `fallocate -l 4G /swapfile` | Tạo file `/swapfile` cỡ 4 GiB, cấp sẵn chỗ trên ổ | [MR4](/bai/phan-vung-va-filesystem) |
| `chmod 600` | Chỉ chủ (root) đọc ghi được | [Bài 31](/bai/lenh-phan-quyen) |
| `mkswap` | Định dạng file đó làm swap | [MR4](/bai/phan-vung-va-filesystem) |
| `swapon /swapfile` | Bật swap ngay. Muốn còn sau khi khởi động lại thì thêm dòng vào `/etc/fstab` (câu 24) | [MR4](/bai/phan-vung-va-filesystem) |

| | Không swap (lần 2) | Có swap 4 GiB (lần 3) |
|---|---|---|
| Xin 7168 MiB | Bị giết ở khoảng 6 GiB, `exit=137` | Xong trong 5.0 giây, `exit=0` |
| RAM lúc xin xong | | Gần cạn: `available` 96Mi |
| Swap | Không có | Đã đẩy 810Mi ra swap |
| Đọc lại toàn bộ | | 14.0 giây. Lần 1, mọi thứ nằm trong RAM: 0.0 giây |

Đúng như ví dụ của note: có swap thì chương trình **chạy được**, nhưng phần bị đẩy ra ổ đĩa đọc lại **rất chậm**. Thử xong thì tắt và xoá swap: `sudo swapoff /swapfile` rồi `sudo rm /swapfile`.

### Sao không đặt swap thật to như 256 GB (note)

**1. Swap không làm máy nhanh hơn.** Máy ảo ở trên lưu ổ đĩa của nó trên `/dev/sda2` của laptop, một ổ SSD (`ROTA 0`, câu 25). Vậy mà đọc lại mất 14.0 giây, so với 0.0 giây khi nằm trong RAM. SSD nhanh hơn ổ HDD nhưng vẫn chậm hơn RAM rất nhiều. Swap chỉ giúp máy **không bị giết chương trình**.

**2. Swap càng to, máy càng ì lâu mới chịu báo hết bộ nhớ.** OOM killer chỉ chạy khi kernel không lấy lại được bộ nhớ. Còn chỗ trong swap là kernel còn đẩy ra được, nên chưa giết ai. Một chương trình lỗi cứ xin bộ nhớ mãi không trả, với swap 256 GB thì phải đẩy hàng trăm GB ra ổ rồi mới bị dừng. Suốt lúc đó máy chạy ì ạch: tài liệu kernel ghi khi bộ nhớ trống xuống dưới một ngưỡng, chương trình xin bộ nhớ phải đứng chờ ("allocation is stalled until enough memory pages are reclaimed").

**3. Swapfile chiếm chỗ thật trên ổ, kể cả phần chưa dùng.** Laptop Linux Mint 22.3:

```text
$ ls -ls /swapfile
8388612 -rw------- 1 root root 8589934592 Oct 26 14:04 /swapfile
$ swapon --show
NAME      TYPE SIZE USED PRIO
/swapfile file   8G   2G   -1
$ df -h /
Filesystem      Size  Used Avail Use% Mounted on
/dev/sda2       879G  379G  456G  46% /
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls -ls` | Thêm cột đầu (`-s`): chỗ **thật sự** file chiếm trên ổ, đơn vị KiB | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `df -h /` | Ổ gốc còn trống bao nhiêu | [Bài 25](/bai/thong-tin-he-thong) |

`8388612` KiB là đủ 8 GiB đã bị giữ trên ổ, dù swap mới dùng 2G. Đặt `fallocate -l 256G` (chữ `G` của `fallocate` là GiB) thì mất 256 GiB: lớn hơn cả ổ NVMe 238,5G của máy, và hơn một nửa chỗ còn trống 456G của `/dev/sda2`.

**4. Nên đặt bao nhiêu.** Tài liệu cài đặt Debian (Ubuntu và Linux Mint đều gốc Debian) viết: về cỡ swap "there are many views" (có nhiều ý kiến), một cách tính hay dùng là "as much swap as you have system memory" (bằng dung lượng RAM), và thường không nên nhỏ hơn 512 MB. Không có con số đúng cho mọi máy: chọn theo lượng RAM và việc máy phải chạy.

**5. Swap có dùng mà RAM còn trống là bình thường.** Cùng laptop đó:

```text
$ free -h
               total        used        free      shared  buff/cache   available
Mem:            19Gi        11Gi       3,4Gi       621Mi       6,0Gi       8,2Gi
Swap:          8,0Gi       2,0Gi       6,0Gi
$ cat /proc/sys/vm/swappiness
60
$ vmstat 1 3
procs -----------memory---------- ---swap-- -----io---- -system-- -------cpu-------
 r  b   swpd   free   buff  cache   si   so    bi    bo   in   cs us sy id wa st gu
 2  0 2141468 3580160 111200 6220260   32   93   464   980 1784    6  6  2 91  0  0  1
 0  0 2141468 3558936 111200 6240836    0    0     0    96 3362 5429 14  3 82  0  0  0
 3  0 2141468 3557144 111200 6240860    0    0   108     0 3540 5943  9  3 88  0  0  0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `/proc/sys/vm/swappiness` | Kernel coi swap "đắt" cỡ nào khi cần lấy lại RAM. Mặc định 60 | |
| `vmstat 1 3` | In tình trạng bộ nhớ mỗi 1 giây, 3 lần. Dòng đầu là trung bình từ lúc bật máy | |
| `si`, `so` | Lượng bộ nhớ đọc từ swap vào (`si`) và ghi ra swap (`so`) mỗi giây | |

Swap đang dùng 2,0 GiB trong khi RAM còn 8,2 GiB `available`. Lúc trước, khi bộ nhớ trống xuống thấp (RAM đầy chương trình và bộ nhớ đệm file), kernel đã đẩy phần ít dùng ra swap. Để lấy lại RAM, kernel vừa bỏ bớt bộ nhớ đệm file vừa đẩy ra swap, chia theo `swappiness` (tài liệu kernel: giá trị thấp nghĩa là coi swap đắt hơn). Đã ra swap thì nằm đó tới khi chương trình cần lại mới đọc vào. Cái đáng lo là `si`, `so` **khác 0 liên tục**: bộ nhớ bị đẩy ra rồi kéo vào liên tục, máy sẽ chậm hẳn. Ở đây hai dòng sau đều 0.

```nho
swapon --show → máy có swap không, cỡ bao nhiêu, đã dùng bao nhiêu?
swap → RAM dự phòng trên ổ đĩa: cứu máy khỏi hết RAM nhưng chậm
Hết RAM, không swap → kernel giết chương trình (OOM killer, mã thoát 137)
Có swap → chạy được, nhưng phần nằm trong swap đọc lại rất chậm
Cỡ swap → khoảng bằng RAM, ít nhất 512 MB; quá to chỉ tốn ổ, máy ì lâu hơn
vmstat 1 → si, so khác 0 liên tục mới là thiếu RAM
```

## 28. Loại file `p` (pipe) và `s` (socket) là gì

Ký tự đầu của `ls -l` là loại file ([Bài 6](/bai/cay-thu-muc)). Đủ 7 loại, ví dụ thật trên máy Linux Mint 22.3:

```text
$ ls -ld /etc/hosts /etc /sbin/init /dev/sda /dev/null /run/systemd/journal/socket
crw-rw-rw-   1 root root  1, 3 Dec  4 09:18 /dev/null
brw-rw----   1 root disk  8, 0 Dec  4 09:17 /dev/sda
drwxr-xr-x 166 root root 12288 Nov 30 21:12 /etc
-rw-r--r--   1 root root   222 Jul 18 15:27 /etc/hosts
srw-rw-rw-   1 root root     0 Dec  4 09:17 /run/systemd/journal/socket
lrwxrwxrwx   1 root root    22 Oct 12 14:36 /sbin/init -> ../lib/systemd/systemd
```

| Ký tự | Loại | Ví dụ |
|---|---|---|
| `-` | File thường | `/etc/hosts`, script, ảnh |
| `d` | Thư mục (**d**irectory) | `/etc` |
| `l` | Link mềm (**l**ink) | `/sbin/init` (câu 13) |
| `b` | Thiết bị khối (**b**lock) | `/dev/sda` (câu 25) |
| `c` | Thiết bị ký tự (**c**haracter) | `/dev/null` (câu 25) |
| `p` | Pipe có tên (named **p**ipe) | Tạo bằng `mkfifo`, ví dụ bên dưới |
| `s` | **S**ocket | `/run/systemd/journal/socket` |

### Pipe có tên (`p`)

Dấu `|` trong `ls | grep` là một **pipe**: ống nối, dữ liệu chương trình trái ghi vào thì chương trình phải đọc ra ([Bài 13](/bai/chuyen-huong-va-pipe)). Ống đó không có tên và mất khi lệnh chạy xong. **Pipe có tên** là ống như vậy nhưng có tên trong thư mục, nên hai chương trình chạy riêng rẽ cũng dùng chung được.

```text
$ mkfifo ong
$ ls -l ong
prw-r--r-- 1 hocvien hocvien 0 Dec  4 11:34 ong
$ echo "Xin chao qua ong" > ong &
[1] 16
$ cat ong
Xin chao qua ong
[1]+  Done                    echo "Xin chao qua ong" > ong
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkfifo ong` | Tạo pipe có tên `ong` (FIFO: vào trước ra trước) | [Bài 6](/bai/cay-thu-muc) |
| `echo "..." > ong &` | Ghi một dòng vào ống, chạy ở nền. Chưa ai đọc thì lệnh này **đứng chờ** | [MR15](/bai/tien-trinh) |
| `cat ong` | Đọc từ ống: nhận được dòng chữ, lúc đó `echo` mới ghi xong (`Done`) | [Bài 12](/bai/xem-noi-dung-file) |

Dung lượng của `ong` luôn là `0`: pipe không lưu gì trên ổ đĩa, dữ liệu đi thẳng từ chương trình ghi sang chương trình đọc.

### Socket (`s`)

**Socket** là cửa để hai chương trình nói chuyện qua lại hai chiều. Socket mạng dùng địa chỉ IP và cổng (như `127.0.0.1:8081` ở câu 5). Socket dạng file thì chỉ dùng **trong cùng một máy**, có tên trong thư mục và được bảo vệ bằng quyền `rwx` như file.

| Socket trên máy | Ai nói với ai |
|---|---|
| `/run/systemd/journal/socket` | Các chương trình gửi nhật ký cho journald ([MR17](/bai/nhat-ky-he-thong)) |
| `/var/run/docker.sock` (`srw-rw---- root docker`) | Lệnh `docker` gửi yêu cầu cho Docker đang chạy nền. Chỉ root và nhóm `docker` được ghi, nên phải vào nhóm `docker` mới chạy `docker` không cần `sudo` |
| `/run/php/php8.3-fpm.sock` (khi cài PHP) | Nginx chuyển request cho PHP xử lý |

```nho
p → pipe có tên: ống chuyền dữ liệu, không lưu gì (mkfifo)
s → socket: cửa để hai chương trình trên cùng máy nói chuyện
```

## 29. ext4, XFS, NTFS khác nhau thế nào, journaling là gì

**Filesystem** là cách sắp xếp dữ liệu trên một phân vùng: tên file, thư mục, quyền, dữ liệu nằm ở khối nào ([MR4](/bai/phan-vung-va-filesystem)). ext4, XFS, NTFS là tên của ba filesystem. Xem máy đang dùng loại nào:

```text
$ df -T -h / /boot/efi /mnt/data
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/sda2      ext4  879G  368G  467G  45% /
/dev/sda1      vfat  476M  6,2M  469M   2% /boot/efi
/dev/nvme0n1p1 ext4  234G  164G   59G  74% /mnt/data
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `df` | Xem dung lượng các ổ đang gắn | [Bài 25](/bai/thong-tin-he-thong) |
| `-T` | Thêm cột `Type`: loại filesystem | [MR6](/bai/dung-luong-va-sua-loi) |
| `-h` | Đơn vị dễ đọc | [Bài 25](/bai/thong-tin-he-thong) |

Hai ổ chính dùng ext4. Phân vùng EFI dùng `vfat` (FAT32), vì chuẩn UEFI quy định phân vùng EFI dùng FAT (câu 17).

| Tiêu chí | ext4 | XFS | NTFS |
|---|---|---|---|
| Dùng chủ yếu ở | Linux. Mặc định của Ubuntu, Debian, Mint | Linux. Mặc định của RHEL, Rocky | Windows |
| Journaling | Có | Có | Có |
| File và ổ rất lớn | Tốt | Rất tốt | Tốt |
| Quyền | `rwx` của Linux | `rwx` của Linux | ACL của Windows. Gắn vào Linux thì quyền do tuỳ chọn lúc gắn đặt chung cho cả ổ, không giữ `rwx` từng file |
| Nới rộng | Được | Được | Được |
| Thu nhỏ | Được, phải gỡ ổ ra trước | Không | Được |
| Hợp với | Máy cá nhân, máy chủ thông thường | Máy chủ chứa file lớn, database | Ổ dùng chung với Windows |

Vì NTFS không giữ quyền `rwx`, đừng cài phần mềm Linux hay đặt trang web Nginx lên ổ NTFS.

### Journaling

**Journaling** (ghi nhật ký): trước khi sửa cấu trúc của ổ, filesystem ghi việc sắp làm vào một vùng nhật ký (journal), làm xong mới xoá ghi chép đó. Mất điện giữa chừng thì lần khởi động sau chỉ cần đọc nhật ký để làm nốt hoặc bỏ việc dở. Không có journal (như FAT), `fsck` phải quét cả ổ để tìm chỗ hỏng, ổ lớn có thể mất rất lâu.

Mặc định ext4 chỉ ghi nhật ký phần thông tin quản lý (tên, quyền, file nằm ở khối nào), không ghi nội dung file. Nên mất điện đột ngột thì cấu trúc ổ vẫn đúng, nhưng nội dung ghi trong vài giây cuối có thể mất.

Xem một ổ ext4 có journal không. Lệnh trong note đọc thẳng ổ thật nên cần `sudo`:

```bash
sudo dumpe2fs /dev/sda2 | grep -i journal
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Đọc thẳng ổ đĩa cần quyền root: `/dev/sda2` chỉ cho root và nhóm `disk` (câu 25) | [Bài 8](/bai/sudo-va-root) |
| `dumpe2fs` | In thông tin quản lý của filesystem ext2, ext3, ext4 | [MR6](/bai/dung-luong-va-sua-loi) |
| `/dev/sda2` | Phân vùng cần xem. Trên máy Mint này là ổ gốc `/` | [Bài 6](/bai/cay-thu-muc) |
| `grep -i journal` | Chỉ giữ dòng có chữ `journal`, không phân biệt hoa thường | [Bài 14](/bai/lenh-grep) |

Thử không cần `sudo` trên một ổ ext4 ảo là file 64 MB (máy Ubuntu 24.04):

```text
$ truncate -s 64M o-thu.img
$ mkfs.ext4 -q o-thu.img
$ dumpe2fs o-thu.img 2>/dev/null | grep -i journal
Filesystem features:      has_journal ext_attr resize_inode dir_index filetype extent 64bit flex_bg sparse_super large_file huge_file dir_nlink extra_isize metadata_csum
Journal inode:            8
Journal backup:           inode blocks
Journal features:         (none)
Total journal size:       4096k
Total journal blocks:     1024
Journal sequence:         0x00000001
Journal start:            0
```

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `truncate -s 64M o-thu.img` | Tạo file `o-thu.img` cỡ 64 MB (`-s` là **s**ize) | [MR6](/bai/dung-luong-va-sua-loi) |
| `mkfs.ext4 -q o-thu.img` | Định dạng file đó thành ext4, `-q` là không in thông báo (**q**uiet) | [MR4](/bai/phan-vung-va-filesystem) |
| `2>/dev/null` | Giấu dòng phiên bản `dumpe2fs` in ra luồng lỗi | [Bài 13](/bai/chuyen-huong-va-pipe) |

| Dòng | Nghĩa |
|---|---|
| `has_journal` trong `Filesystem features` | Filesystem này có journal |
| `Total journal size: 4096k` | Vùng nhật ký rộng 4 MB (ổ 64 MB). Ổ thật lớn hơn thì vùng này lớn hơn |
| `Journal start: 0` | Nhật ký đang trống: không có việc gì làm dở |

Muốn đọc nhanh hơn thì thêm `-h`: chỉ in phần đầu (**h**eader), bỏ phần liệt kê từng nhóm khối.

```nho
df -T → mỗi ổ dùng filesystem gì?
ext4 → mặc định Ubuntu; XFS → mặc định Rocky, không thu nhỏ được; NTFS → của Windows
journaling → ghi việc sắp làm vào sổ trước, mất điện không hỏng cấu trúc ổ
```

## Học kỹ hay biết qua (câu 16–29)

| Học kỹ: dùng hằng ngày | Biết qua: đủ để hiểu khi gặp |
|---|---|
| Quyền `x`, `chmod +x`, chạy script bằng `./` (câu 21) | `splash`, `/proc/cmdline` (câu 16) |
| Đọc `ls -la` (câu 22) | Các chỗ của GRUB, `efibootmgr` (câu 17) |
| `/etc/passwd`, `/etc/hosts`, `/etc/fstab`; `/etc/hosts` tra trước DNS, `getent hosts` (câu 24) | Kernel và distro, `uname -r` (câu 18) |
| `2>/dev/null` (câu 25) | `/root` khác `/` (câu 20) |
| `/tmp` bị xoá khi nào, xoá file đang mở (câu 26) | `/usr/local`, `dpkg -S`, `which -a` (câu 23) |
| `sh` là dash, script bash phải ghi `#!/bin/bash` (câu 19) | `/dev/zero`, `od` (câu 25) |
| Hết RAM: không swap thì bị giết (OOM, 137), có swap thì chậm (câu 27) | Swap dùng bao nhiêu là vừa, `swappiness`, `vmstat` (câu 27) |
| | `/sys/class`: thiết bị thật hay ảo, `ttyS0` có file mà không có cổng (câu 25) |
| | Lịch sử `HOSTS.TXT`, ba phần của DNS (câu 24) |
| | Pipe và socket (câu 28) |
| | So sánh ext4, XFS, NTFS, `dumpe2fs` (câu 29) |

## Nguồn chính thức (câu 24, 25, 27)

Phần trả lời câu 24, 25, 27 đối chiếu với tài liệu gốc sau (tiếng Anh):

- [RFC 1034](https://www.rfc-editor.org/rfc/rfc1034): lịch sử `HOSTS.TXT` (mục 2.1), ba phần của DNS.
- [systemd, resolved.conf](https://www.freedesktop.org/software/systemd/man/latest/resolved.conf.html): `ReadEtcHosts=` mặc định `yes`, `systemd-resolved` cũng đọc `/etc/hosts`.
- [Kernel, Linux allocated devices](https://docs.kernel.org/admin-guide/devices.html): `/dev/ttyS0` là "First UART serial port", `/dev/ttyUSB0` là "First USB serial converter".
- [Kernel, Kconfig của driver 8250](https://git.kernel.org/pub/scm/linux/kernel/git/torvalds/linux.git/tree/drivers/tty/serial/8250/Kconfig): `SERIAL_8250_RUNTIME_UARTS`, số cổng serial tạo lúc khởi động.
- [Kernel, Linux Serial Console](https://docs.kernel.org/admin-guide/serial-console.html): `console=ttyS0` gửi thông báo của kernel ra cổng serial.
- [Kernel, Concepts overview](https://docs.kernel.org/admin-guide/mm/concepts.html): Reclaim (chương trình phải chờ khi bộ nhớ cạn), OOM killer.
- [Kernel, Documentation for /proc/sys/vm](https://docs.kernel.org/admin-guide/sysctl/vm.html): `swappiness`, mặc định 60.
- [Debian Installation Guide, C.3](https://www.debian.org/releases/stable/amd64/apcs03.en.html): cỡ swap "there are many views", bằng RAM, không nhỏ hơn 512 MB.
- [GNU Bash manual, Exit Status](https://www.gnu.org/software/bash/manual/html_node/Exit-Status.html): chết vì tín hiệu N thì mã thoát 128 + N.
- [vmstat(8)](https://man7.org/linux/man-pages/man8/vmstat.8.html): cột `si`, `so`; dòng đầu là trung bình từ lúc bật máy.
- [fallocate(1)](https://man7.org/linux/man-pages/man1/fallocate.1.html): chữ `G` là GiB (1024 × 1024 × 1024 byte).
