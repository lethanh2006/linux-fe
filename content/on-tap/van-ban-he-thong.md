## 1. `mkdir -p ~/thuchanh/tomtat11 && cd ~/thuchanh/tomtat11`

Tạo thư mục thực hành rồi đi vào luôn.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Tạo thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-p` | Tạo luôn thư mục cha còn thiếu; có rồi thì không báo lỗi | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~/thuchanh/tomtat11` | Thư mục cần tạo, rồi cũng là thư mục cần vào | [Bài 9](/bai/pwd-va-cd) |
| `&&` | Lệnh trước thành công thì mới chạy lệnh sau | [Bài 7](/bai/terminal-va-cu-phap) |
| `cd` | Đổi thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |

## 2. `printf '%s\n' "192.168.1.5 GET /index.html 200 512" "10.0.0.7 GET /api 500 128" "192.168.1.5 GET /about 200 256" "10.0.0.9 POST /api 404 64" > access.log`

Tạo một file log truy cập web nhỏ, 4 dòng, để tập lọc. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `printf` | In chữ theo mẫu | [Bài 13](/bai/chuyen-huong-va-pipe), [MR9](/bai/bash-script-dau-tien) |
| `'%s\n'` | Mẫu: `%s` là chỗ điền một chuỗi, `\n` là xuống dòng. Có bao nhiêu chuỗi phía sau thì mẫu được dùng lại bấy nhiêu lần: mỗi chuỗi một dòng | [MR9](/bai/bash-script-dau-tien) |
| `"192.168.1.5 GET /index.html 200 512"` | Dòng 1. Mỗi chuỗi để trong nháy kép để dấu cách bên trong không tách nó ra | [Bài 7](/bai/terminal-va-cu-phap) |
| `"10.0.0.7 GET /api 500 128"` | Dòng 2 | |
| `"192.168.1.5 GET /about 200 256"` | Dòng 3 | |
| `"10.0.0.9 POST /api 404 64"` | Dòng 4 | |
| `>` | Ghi vào file thay vì in ra màn hình | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `access.log` | File nhận 4 dòng | |

**Mỗi dòng có 5 cột** cách nhau bằng dấu cách, giống log của máy chủ web:

```minhhoa
192.168.1.5   GET   /index.html   200   512
cột 1         2     3             4     5
IP máy gọi    kiểu  trang nào     mã    số byte trả về
```

Cột 4 là mã trạng thái HTTP: `200` thành công, `404` không có trang, `500` lỗi máy chủ ([MR24](/bai/kiem-tra-mang)).

```nho
printf '%s\n' "a" "b" "c" → in mỗi chuỗi một dòng
```

## 3. `awk '{print $1}' access.log | sort | uniq -c | sort -rn`

Đếm mỗi IP gọi bao nhiêu lần, nhiều nhất lên đầu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `awk` | Xử lý văn bản theo cột: in cột, lọc dòng, tính tổng | [MR19](/bai/loc-van-ban) |
| `'{print $1}'` | Chương trình cho `awk`: với mỗi dòng, in cột 1. Phải để trong nháy đơn | [MR19](/bai/loc-van-ban) |
| `$1` | Trong `awk`: cột 1 của dòng đang đọc. Khác `$1` của shell (tham số thứ nhất) | [MR19](/bai/loc-van-ban) |
| `access.log` | File cần đọc | |
| `\|` | Đưa kết quả sang lệnh sau | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `sort` | Sắp xếp các dòng, để các dòng giống nhau nằm liền nhau | [Bài 13](/bai/chuyen-huong-va-pipe), [Bài 21](/bai/lenh-cut) |
| `uniq` | Gộp các dòng giống nhau **nằm liền nhau** | [Bài 21](/bai/lenh-cut) |
| `-c` | Của `uniq`: in kèm số lần lặp ở đầu dòng (**c**ount) | [Bài 21](/bai/lenh-cut) |
| `sort` | Sắp xếp lần nữa, lần này theo con số đếm được | [MR19](/bai/loc-van-ban) |
| `-rn` | Hai tuỳ chọn gộp: `-r` đảo ngược (lớn lên đầu), `-n` so như số | [MR19](/bai/loc-van-ban) |

**Kết quả:**

```text
      2 192.168.1.5
      1 10.0.0.9
      1 10.0.0.7
```

**Dữ liệu đi qua từng bước:**

| Sau bước | Kết quả |
|---|---|
| `awk '{print $1}'` | `192.168.1.5`, `10.0.0.7`, `192.168.1.5`, `10.0.0.9` (cột 1 của 4 dòng) |
| `sort` | `10.0.0.7`, `10.0.0.9`, `192.168.1.5`, `192.168.1.5` (hai dòng giống nhau nằm cạnh nhau) |
| `uniq -c` | `1 10.0.0.7`, `1 10.0.0.9`, `2 192.168.1.5` |
| `sort -rn` | `2 192.168.1.5` lên đầu: IP gọi nhiều nhất |

**Vì sao phải `sort` trước `uniq`:** `uniq` chỉ gộp các dòng giống nhau **liền nhau**. Bỏ `sort` thì hai dòng `192.168.1.5` không đứng cạnh nhau, nên không gộp được:

```bash
awk '{print $1}' access.log | uniq -c
```

```text
      1 192.168.1.5
      1 10.0.0.7
      1 192.168.1.5
      1 10.0.0.9
```

Chuỗi `sort | uniq -c | sort -rn` là "công thức" đếm và xếp hạng, dùng rất nhiều khi đọc log: IP nào gọi nhiều nhất, trang nào lỗi nhiều nhất.

```nho
awk '{print $N}'           → in cột N
sort | uniq -c | sort -rn  → đếm mỗi giá trị xuất hiện mấy lần, nhiều nhất lên đầu
```

## 4. `awk '$4 >= 400' access.log`

Lọc các dòng có mã trạng thái từ 400 trở lên, tức các lần gọi bị lỗi.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `awk` | Xử lý văn bản theo cột | [MR19](/bai/loc-van-ban) |
| `'$4 >= 400'` | Điều kiện: cột 4 lớn hơn hoặc bằng 400. Chỉ có điều kiện, không có `{ }`, thì `awk` in cả dòng thoả điều kiện | [MR19](/bai/loc-van-ban) |
| `access.log` | File cần đọc | |

**Kết quả:**

```text
10.0.0.7 GET /api 500 128
10.0.0.9 POST /api 404 64
```

**Vì sao:** so cột 4 của từng dòng với 400:

```minhhoa
192.168.1.5 GET /index.html 200 512    200 >= 400? không
10.0.0.7    GET /api        500 128    500 >= 400? có  ← in
192.168.1.5 GET /about      200 256    200 >= 400? không
10.0.0.9    POST /api       404 64     404 >= 400? có  ← in
```

`grep` lọc theo **chữ**, còn `awk` lọc được theo **giá trị số của một cột**. Muốn chỉ in vài cột của dòng lỗi thì thêm `{ }`, ví dụ `awk '$4 >= 400 {print $1, $4}' access.log` ([MR19](/bai/loc-van-ban)).

```nho
awk 'cột-điều-kiện' file → in các dòng thoả điều kiện, ví dụ '$4 >= 400'
```

## 5. `awk '{s += $5} END {print s}' access.log`

Cộng tổng cột 5 (số byte đã trả về) của mọi dòng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `awk` | Xử lý văn bản theo cột | [MR19](/bai/loc-van-ban) |
| `'{s += $5} END {print s}'` | Chương trình gồm hai khối | [MR19](/bai/loc-van-ban) |
| `{s += $5}` | Chạy với **mỗi dòng**: cộng cột 5 vào biến `s` (ban đầu `s` là 0) | [MR19](/bai/loc-van-ban) |
| `END` | Khối phía sau chỉ chạy **một lần**, sau khi đọc hết file | [MR19](/bai/loc-van-ban) |
| `{print s}` | In tổng | [MR19](/bai/loc-van-ban) |
| `access.log` | File cần đọc | |

**Kết quả:**

```text
960
```

**Cộng dồn qua từng dòng:**

| Dòng | Cột 5 | `s` sau dòng đó |
|---|---|---|
| 1 | 512 | 512 |
| 2 | 128 | 640 |
| 3 | 256 | 896 |
| 4 | 64 | 960 |
| `END` | | in `960` |

```nho
awk '{s += $5} END {print s}' → tổng cột 5
```

## 6. `sort -k5 -rn access.log | head -2`

Lấy 2 dòng có số byte (cột 5) lớn nhất.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sort` | Sắp xếp các dòng | [MR19](/bai/loc-van-ban) |
| `-k5` | Sắp theo cột 5 (**k**ey). Cột mặc định ngăn bằng khoảng trắng | [MR19](/bai/loc-van-ban) |
| `-rn` | `-r` lớn lên đầu, `-n` so như số | [MR19](/bai/loc-van-ban) |
| `access.log` | File cần sắp | |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-2` | 2 dòng đầu, tức 2 dòng lớn nhất | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
192.168.1.5 GET /index.html 200 512
192.168.1.5 GET /about 200 256
```

**Thiếu `-n` thì sai:** `sort` thường so theo chữ, từng ký tự từ trái qua phải, nên `64` bị xếp **sau** `512` vì ký tự `6` lớn hơn `5`. Chạy `sort -k5 access.log` (không `-n`, không `-r`):

```text
10.0.0.7 GET /api 500 128
192.168.1.5 GET /about 200 256
192.168.1.5 GET /index.html 200 512
10.0.0.9 POST /api 404 64
```

Có `-n` thì `64 < 128 < 256 < 512`, đúng như số.

```nho
sort -k N -n → sắp theo cột N như số; thêm -r để lớn nhất lên đầu
```

## 7. `sed 's/GET/LAY/' access.log | head -2`

Thay chữ `GET` bằng `LAY` khi in ra, xem 2 dòng đầu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sed` | Sửa chữ hàng loạt theo mẫu: thay thế, xoá dòng | [MR19](/bai/loc-van-ban) |
| `'s/GET/LAY/'` | Lệnh thay thế: `s` (**s**ubstitute) / chữ cần tìm / chữ thay vào / | [MR19](/bai/loc-van-ban) |
| `access.log` | File cần đọc | |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-2` | 2 dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
192.168.1.5 LAY /index.html 200 512
10.0.0.7 LAY /api 500 128
```

**File gốc không đổi:** `sed` không có `-i` chỉ in kết quả ra màn hình. `cat access.log` vẫn thấy `GET`. Muốn sửa thẳng vào file thì thêm `-i` (như chặng 7).

**Mỗi dòng chỉ thay chỗ đầu tiên**, thêm `g` (**g**lobal) để thay mọi chỗ:

| Lệnh | Kết quả với dòng `GET GET` |
|---|---|
| `sed 's/GET/LAY/'` | `LAY GET` |
| `sed 's/GET/LAY/g'` | `LAY LAY` |

```nho
sed 's/cũ/mới/'  → thay chỗ đầu tiên mỗi dòng; thêm g để thay hết
sed không có -i  → chỉ in ra, file không đổi
```

## 8. `echo "xin chao" | tr a-z A-Z`

Đổi chữ thường thành chữ hoa.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"xin chao"` | Chữ cần đổi | [Bài 7](/bai/terminal-va-cu-phap) |
| `\|` | Đưa chữ sang `tr` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `tr` | Đổi từng ký tự thành ký tự khác (**tr**anslate) | [Bài 21](/bai/lenh-cut), [MR19](/bai/loc-van-ban) |
| `a-z` | Bộ ký tự nguồn: các chữ thường từ `a` tới `z` | [MR19](/bai/loc-van-ban) |
| `A-Z` | Bộ ký tự đích: chữ hoa tương ứng. `a` thành `A`, `b` thành `B`… | [MR19](/bai/loc-van-ban) |

**Kết quả:**

```text
XIN CHAO
```

Dấu cách không nằm trong `a-z` nên giữ nguyên. Đổi ngược lại: `tr A-Z a-z`.

**Lưu ý:** `tr` chỉ nhận dữ liệu qua `|` hoặc `<`, không nhận tên file như `sed`, `awk`.

```nho
tr a-z A-Z → đổi chữ thường thành chữ hoa (từng ký tự)
```

## 9. `ls -l /usr/bin/passwd`

Xem quyền của chương trình `passwd` (đổi mật khẩu): có quyền đặc biệt SUID.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-l` | Dạng dài, có cột quyền | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 30](/bai/phan-quyen-file) |
| `/usr/bin/passwd` | Chương trình đổi mật khẩu | [Bài 8](/bai/sudo-va-root), [MR20](/bai/quyen-dac-biet) |

**Kết quả** (kích thước, ngày tháng có thể khác):

```text
-rwsr-xr-x 1 root root 64152 May 30  2024 /usr/bin/passwd
```

**Chữ `s` ở cụm quyền của chủ:**

```minhhoa
-  rws  r-x  r-x
   │
   └─ chủ: chữ s thay chỗ x → SUID
```

**SUID là gì** ([MR20](/bai/quyen-dac-biet)): ai chạy chương trình này cũng được chạy với quyền của **chủ file** (ở đây là `root`). Nhờ vậy người thường gõ `passwd` vẫn sửa được `/etc/shadow`, file chỉ root ghi được ([Bài 26](/bai/quan-tri-nguoi-dung)).

```nho
rws ở cụm chủ → SUID: chạy với quyền của chủ file
```

## 10. `ls -ld /tmp`

Xem quyền của thư mục `/tmp`: có quyền đặc biệt sticky bit.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-ld` | Hai tuỳ chọn gộp: `-l` (dạng dài) và `-d` (chính thư mục, không vào bên trong) | [Bài 6](/bai/cay-thu-muc), [Bài 10](/bai/quan-ly-file-thu-muc) |
| `/tmp` | Thư mục file tạm, ai cũng ghi được | [Bài 6](/bai/cay-thu-muc) |

**Kết quả** (ngày tháng sẽ khác):

```text
drwxrwxrwt 2 root root 4096 Nov 10 21:56 /tmp
```

**Chữ `t` ở cuối:**

```minhhoa
d  rwx  rwx  rwt
             │
             └─ người khác: chữ t thay chỗ x → sticky bit
```

**Sticky bit là gì** ([MR20](/bai/quyen-dac-biet)): ai cũng tạo được file trong `/tmp` (quyền `rwx` cho mọi người), nhưng chỉ **chủ file** mới xoá, đổi tên được file của mình. Không có nó, ai cũng xoá được file tạm của người khác.

```nho
t ở cuối (thư mục) → sticky: chỉ chủ file mới xoá được file của mình
```

## 11. `mkdir chung && chmod g+s chung && ls -ld chung`

Tạo thư mục `chung`, bật SGID cho nó, rồi xem quyền.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Tạo thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `chung` | Tên thư mục mới | |
| `&&` | Lệnh trước thành công thì mới chạy lệnh sau | [Bài 7](/bai/terminal-va-cu-phap) |
| `chmod` | Đổi quyền | [Bài 31](/bai/lenh-phan-quyen) |
| `g+s` | Thêm (`+`) quyền đặc biệt `s` cho cụm nhóm (`g`): SGID | [Bài 31](/bai/lenh-phan-quyen), [MR20](/bai/quyen-dac-biet) |
| `ls` | Liệt kê | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-ld` | Dạng dài, của chính thư mục | [Bài 6](/bai/cay-thu-muc), [Bài 10](/bai/quan-ly-file-thu-muc) |

**Kết quả** (ví dụ):

```text
drwxr-sr-x 2 hocvien hocvien 4096 Nov 30 21:51 chung
```

**Chữ `s` ở cụm quyền của nhóm:**

```minhhoa
d  rwx  r-s  r-x
        │
        └─ nhóm: chữ s thay chỗ x → SGID
```

Trên máy bạn có thể ra `drwxrwsr-x` (nhóm được ghi), tuỳ thiết lập quyền mặc định (umask). Chỗ cần nhìn là chữ `s` ở cụm nhóm.

**SGID trên thư mục là gì** ([MR20](/bai/quyen-dac-biet)): file mới tạo bên trong thuộc **nhóm của thư mục**, thay vì nhóm chính của người tạo. Dùng cho thư mục làm chung của một nhóm người.

**Ba quyền đặc biệt:**

| Quyền | Thấy ở | Bật bằng | Dùng cho |
|---|---|---|---|
| SUID | `s` ở cụm chủ | `chmod u+s` | Chương trình chạy bằng quyền của chủ (`passwd`) |
| SGID | `s` ở cụm nhóm | `chmod g+s` | Thư mục chung: file mới theo nhóm của thư mục |
| Sticky | `t` ở cuối | `chmod +t` | Thư mục ai cũng ghi được (`/tmp`) |

```nho
chmod g+s thư-mục → SGID: file mới bên trong theo nhóm của thư mục
```

## 12. `locale | head -3`

Xem máy đang dùng ngôn ngữ và bảng mã nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `locale` | In các thiết lập ngôn ngữ, bảng mã đang dùng (locale) | [MR21](/bai/ngon-ngu-mui-gio) |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-3` | 3 dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ trên máy thử):

```text
LANG=C.UTF-8
LANGUAGE=
LC_CTYPE="C.UTF-8"
```

Máy cài tiếng Anh thường thấy `LANG=en_US.UTF-8`, máy cài tiếng Việt thấy `LANG=vi_VN.UTF-8`.

**Đọc kết quả** ([MR21](/bai/ngon-ngu-mui-gio)):

| Biến | Nghĩa |
|---|---|
| `LANG` | Thiết lập chung: ngôn ngữ thông báo, cách hiện ngày tháng, số |
| `LANGUAGE` | Danh sách ngôn ngữ ưu tiên cho thông báo; trống là theo `LANG` |
| `LC_CTYPE` | Bảng mã, cách hiểu từng ký tự. `UTF-8` hiển thị được tiếng Việt có dấu |

**Locale đổi cách lệnh in ra:** cùng lệnh `date -d 2026-11-27 +%A`, locale tiếng Anh in `Friday`, còn `LC_ALL=vi_VN.UTF-8 date -d 2026-11-27 +%A` in `Thứ sáu` (máy phải có sẵn locale tiếng Việt).

```nho
locale → máy dùng ngôn ngữ, bảng mã gì (LANG)
```

## 13. `echo "Tiếng Việt có dấu" | iconv -f UTF-8 -t ASCII//TRANSLIT`

Bỏ dấu tiếng Việt: đổi chữ có dấu thành chữ không dấu gần giống nhất.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"Tiếng Việt có dấu"` | Chữ có dấu cần chuyển | [Bài 7](/bai/terminal-va-cu-phap) |
| `\|` | Đưa chữ sang `iconv` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `iconv` | Chuyển chữ từ bảng mã này sang bảng mã khác | [MR21](/bai/ngon-ngu-mui-gio) |
| `-f` | Bảng mã nguồn, ghi ngay sau (**f**rom) | [MR21](/bai/ngon-ngu-mui-gio) |
| `UTF-8` | Bảng mã của chữ đưa vào: UTF-8, có đủ chữ tiếng Việt | [MR21](/bai/ngon-ngu-mui-gio) |
| `-t` | Bảng mã đích, ghi ngay sau (**t**o) | [MR21](/bai/ngon-ngu-mui-gio) |
| `ASCII//TRANSLIT` | Đích là ASCII (chỉ có chữ Latin không dấu); `//TRANSLIT` là chữ nào không có thì thay bằng chữ gần giống | [MR21](/bai/ngon-ngu-mui-gio) |

**Kết quả:**

```text
Tieng Viet co dau
```

**Bỏ `//TRANSLIT`** thì `iconv` gặp chữ `ế` không có trong ASCII là dừng và báo lỗi:

```text
iconv: illegal input sequence at position 2
```

Dùng để tạo tên file, đường dẫn web không dấu từ tiếng Việt.

```nho
iconv -f UTF-8 -t ASCII//TRANSLIT → bỏ dấu tiếng Việt
```

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `awk '{print $N}' file` | In cột N |
| `awk '$4 >= 400' file` | Lọc dòng theo giá trị số của cột |
| `awk '{s += $5} END {print s}'` | Tổng một cột |
| `sort \| uniq -c \| sort -rn` | Đếm, xếp hạng |
| `sort -k N -rn` | Sắp theo cột N như số, lớn nhất lên đầu |
| `sed 's/cũ/mới/g'` | Thay chữ (thêm `-i` để sửa thẳng vào file) |
| `tr a-z A-Z` | Đổi từng ký tự |
| `s` ở cụm chủ, `s` ở cụm nhóm, `t` ở cuối | SUID, SGID, sticky |
| `locale`, `iconv` | Ngôn ngữ, bảng mã; chuyển bảng mã |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng rất nhiều | `awk '{print $N}'`, `sort \| uniq -c \| sort -rn`, `sed 's/.../.../'` | Đọc, thống kê log và sửa file cấu hình hằng ngày |
| Học kỹ | `sort -k -n`, `tr` | Sắp xếp, đổi chữ khi xử lý dữ liệu |
| Biết đọc là đủ | SUID, SGID, sticky | Hiểu khi thấy `s`, `t` trong `ls -l`; ít khi phải tự bật |
| Biết là đủ | `locale`, `iconv` | Dùng khi gặp lỗi hiển thị tiếng Việt, hoặc cần bỏ dấu |
