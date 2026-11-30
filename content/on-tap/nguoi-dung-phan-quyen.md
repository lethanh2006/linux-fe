## 1. `id`

Xem mình là ai trong mắt hệ thống: số tài khoản, nhóm chính và các nhóm phụ.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `id` | In UID, GID và các nhóm của một tài khoản. Không ghi tên thì in của chính mình | [Bài 26](/bai/quan-tri-nguoi-dung), [Bài 28](/bai/quan-tri-nhom) |

**Kết quả** (ví dụ với tài khoản `hocvien` trên máy thử):

```text
uid=1001(hocvien) gid=1001(hocvien) groups=1001(hocvien),27(sudo)
```

**Đọc kết quả:**

```minhhoa
uid=1001(hocvien)
└─ số tài khoản (UID) là 1001, tên hocvien

gid=1001(hocvien)
└─ nhóm chính: số 1001, tên hocvien

groups=1001(hocvien),27(sudo)
└─ mọi nhóm mình thuộc về: nhóm chính hocvien và nhóm phụ sudo
```

Hệ thống làm việc bằng **số**, tên chỉ để người đọc. Nhóm `sudo` nghĩa là tài khoản này được dùng `sudo` ([Bài 8](/bai/sudo-va-root)). Tài khoản tạo lúc cài Ubuntu thường có UID `1000` và thuộc thêm nhiều nhóm như `adm`, `sudo`. Lệnh `groups` in gọn chỉ tên các nhóm.

```nho
id → tôi là ai: UID, nhóm chính, các nhóm phụ
```

## 2. `grep "^$USER:" /etc/passwd`

Tìm dòng của chính mình trong file danh sách tài khoản.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep` | In các dòng có chứa mẫu | [Bài 14](/bai/lenh-grep) |
| `"^$USER:"` | Mẫu cần tìm, trong nháy kép: shell vẫn thay `$USER` bằng tên tài khoản | [Bài 7](/bai/terminal-va-cu-phap), [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `^` | Trong regex: **đầu dòng**. Mẫu chỉ khớp khi tên đứng ngay đầu dòng | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `$USER` | Biến chứa tên tài khoản đang dùng | [Bài 14](/bai/lenh-grep) |
| `:` | Dấu `:` sau tên, để `hocvien` không khớp nhầm tài khoản tên `hocvien2` | [Bài 26](/bai/quan-tri-nguoi-dung) |
| `/etc/passwd` | File danh sách tài khoản, mỗi dòng một tài khoản, 7 cột ngăn bằng `:`. Ai cũng đọc được | [Bài 26](/bai/quan-tri-nguoi-dung) |

**Kết quả** (ví dụ):

```text
hocvien:x:1001:1001::/home/hocvien:/bin/bash
```

**Shell đổi mẫu trước khi `grep` chạy:**

```minhhoa
Bạn gõ:            grep "^$USER:"   /etc/passwd
Shell đổi thành:   grep "^hocvien:" /etc/passwd
grep tìm:          dòng BẮT ĐẦU bằng "hocvien:"
```

**Đọc 7 cột** ([Bài 26](/bai/quan-tri-nguoi-dung)):

| Cột | Giá trị | Nghĩa |
|---|---|---|
| 1 | `hocvien` | Tên đăng nhập |
| 2 | `x` | Mật khẩu không nằm ở đây mà ở `/etc/shadow` |
| 3 | `1001` | UID |
| 4 | `1001` | GID của nhóm chính |
| 5 | (trống) | Mô tả, họ tên đầy đủ |
| 6 | `/home/hocvien` | Thư mục nhà |
| 7 | `/bin/bash` | Shell đăng nhập |

**Vì sao cần `^` và `:`:** thiếu chúng thì `grep hocvien` khớp cả những dòng có chữ `hocvien` ở chỗ khác, ví dụ trong cột thư mục nhà của tài khoản khác.

```nho
/etc/passwd → danh sách tài khoản, 7 cột, ai cũng đọc được
^           → đầu dòng (trong mẫu của grep)
```

## 3. `sudo grep "^$USER:" /etc/shadow | cut -d : -f 1,3-`

Xem các mốc ngày về mật khẩu của mình, bỏ cột mật khẩu đã mã hoá đi.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy lệnh phía sau bằng quyền root. Chỉ root đọc được `/etc/shadow` | [Bài 8](/bai/sudo-va-root) |
| `grep` | In các dòng có chứa mẫu | [Bài 14](/bai/lenh-grep) |
| `"^$USER:"` | Dòng bắt đầu bằng tên tài khoản của mình rồi tới dấu `:` | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `/etc/shadow` | File chứa mật khẩu đã mã hoá và thời hạn mật khẩu, 9 cột ngăn bằng `:` | [Bài 8](/bai/sudo-va-root), [Bài 26](/bai/quan-tri-nguoi-dung) |
| `\|` | Đưa dòng tìm được sang cho `cut` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `cut` | Cắt lấy một số cột | [Bài 21](/bai/lenh-cut) |
| `-d` | Ký tự ngăn cột, ghi ngay sau (**d**elimiter) | [Bài 21](/bai/lenh-cut) |
| `:` | Dấu hai chấm, chỗ ngăn cột của `/etc/shadow` | [Bài 21](/bai/lenh-cut) |
| `-f` | Lấy các cột ghi ngay sau (**f**ield) | [Bài 21](/bai/lenh-cut) |
| `1,3-` | Cột 1, và từ cột 3 tới hết. Tức là bỏ riêng cột 2: mật khẩu đã mã hoá | [Bài 21](/bai/lenh-cut) |

**Kết quả** (ví dụ):

```text
hocvien:20784:0:99999:7:::
```

**Đọc kết quả** ([Bài 26](/bai/quan-tri-nguoi-dung)):

| Cột | Giá trị | Nghĩa |
|---|---|---|
| 1 | `hocvien` | Tên đăng nhập |
| 3 | `20784` | Ngày đổi mật khẩu lần cuối, tính bằng số ngày kể từ 1/1/1970. Đổi ra ngày: `date -d "1970-01-01 + 20784 days" +%F` |
| 4 | `0` | Phải chờ bao nhiêu ngày mới được đổi mật khẩu lần nữa; `0` là lúc nào cũng được |
| 5 | `99999` | Mật khẩu có hiệu lực bao nhiêu ngày; `99999` là coi như vô hạn |
| 6 | `7` | Báo trước 7 ngày khi mật khẩu sắp hết hạn |
| 7, 8, 9 | (trống) | Khoá sau khi hết hạn, ngày tài khoản hết hiệu lực, để dành |

**Thiếu `sudo`** thì không đọc được:

```text
grep: /etc/shadow: Permission denied
```

```nho
/etc/shadow → mật khẩu đã mã hoá và thời hạn; chỉ root đọc được
cut -f 1,3- → cột 1 và từ cột 3 tới hết
```

## 4. `sudo groupadd nhomthu`

Tạo nhóm mới tên `nhomthu`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root: tạo nhóm là sửa dữ liệu hệ thống | [Bài 8](/bai/sudo-va-root) |
| `groupadd` | Tạo nhóm (**group** **add**) | [Bài 29](/bai/lenh-quan-tri-nhom) |
| `nhomthu` | Tên nhóm mới | |

Nhóm mới được thêm một dòng vào `/etc/group` ([Bài 28](/bai/quan-tri-nhom)). Xem bằng `getent group nhomthu`, ví dụ `nhomthu:x:1002:`: tên, `x`, GID, danh sách thành viên (đang trống).

```nho
groupadd tên → tạo nhóm; nhóm nằm trong /etc/group
```

## 5. `sudo useradd -m -s /bin/bash -G nhomthu thu1`

Tạo tài khoản `thu1` có thư mục nhà, dùng bash, và cho vào nhóm `nhomthu`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root | [Bài 8](/bai/sudo-va-root) |
| `useradd` | Tạo tài khoản (**user** **add**) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `-m` | Tạo luôn thư mục nhà `/home/thu1`, chép các file mẫu từ `/etc/skel` vào (**m**ake home) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `-s` | Đặt shell đăng nhập, ghi ngay sau (**s**hell) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `/bin/bash` | Shell bash. Thiếu `-s` thì trên Ubuntu tài khoản mới nhận shell `/bin/sh`, gõ lệnh kém tiện hơn (không có phím mũi tên gọi lại lệnh cũ) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `-G` | Cho vào các nhóm phụ ghi ngay sau, nhiều nhóm ngăn bằng dấu phẩy | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `nhomthu` | Nhóm phụ vừa tạo ở lệnh 4 | |
| `thu1` | Tên tài khoản mới, luôn đứng cuối | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |

**`-G` khác `-g`:** `-G` (viết hoa) là các nhóm **phụ**; `-g` (viết thường) là nhóm **chính** ([Bài 27](/bai/lenh-quan-ly-nguoi-dung)). Không ghi `-g` thì Ubuntu tự tạo một nhóm chính trùng tên tài khoản (nhóm `thu1`).

**Chưa có mật khẩu:** tài khoản vừa tạo chưa đăng nhập được bằng mật khẩu; đặt bằng `sudo passwd thu1` ([Bài 8](/bai/sudo-va-root)).

```nho
useradd -m -s /bin/bash -G nhóm tên → tạo tài khoản có nhà, dùng bash, vào nhóm phụ
```

## 6. `id thu1`

Kiểm tra tài khoản vừa tạo.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `id` | In UID, GID và các nhóm | [Bài 26](/bai/quan-tri-nguoi-dung) |
| `thu1` | Tài khoản cần xem. Không ghi thì xem của chính mình như lệnh 1 | [Bài 26](/bai/quan-tri-nguoi-dung) |

**Kết quả** (ví dụ, số trên máy bạn có thể khác):

```text
uid=1002(thu1) gid=1003(thu1) groups=1003(thu1),1002(nhomthu)
```

**Đọc kết quả:** nhóm chính là `thu1` (Ubuntu tự tạo cùng tên), nhóm phụ là `nhomthu` (nhờ `-G nhomthu`).

## 7. `sudo chage -l thu1 | head -4`

Xem thời hạn mật khẩu của `thu1`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root, vì thông tin này nằm trong `/etc/shadow` | [Bài 8](/bai/sudo-va-root) |
| `chage` | Xem, đặt thời hạn mật khẩu và tài khoản (**ch**ange **age**) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `-l` | Chỉ xem, không sửa (**l**ist) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `thu1` | Tài khoản cần xem | |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-4` | Chỉ 4 dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ngày là hôm bạn tạo tài khoản):

```text
Last password change					: Nov 30, 2026
Password expires					: never
Password inactive					: never
Account expires						: never
```

| Dòng | Nghĩa |
|---|---|
| `Last password change` | Ngày đổi mật khẩu lần cuối: cột 3 của `/etc/shadow`, đã đổi ra ngày tháng |
| `Password expires: never` | Mật khẩu không bao giờ hết hạn |
| `Password inactive: never` | Không tự khoá sau khi mật khẩu hết hạn |
| `Account expires: never` | Tài khoản không có ngày hết hiệu lực |

`chage -l` là cách dễ đọc của các cột trong `/etc/shadow` ở lệnh 3.

```nho
chage -l tên → mật khẩu, tài khoản khi nào hết hạn
```

## 8. `mkdir -p ~/thuchanh/tomtat6`

Tạo thư mục thực hành phân quyền. Thành công thì không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Tạo thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-p` | Tạo luôn thư mục cha còn thiếu; có rồi thì không báo lỗi | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~/thuchanh/tomtat6` | Thư mục cần tạo, trong thư mục nhà | [Bài 9](/bai/pwd-va-cd) |

## 9. `cd ~/thuchanh/tomtat6`

Đi vào thư mục vừa tạo.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Đổi thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |
| `~/thuchanh/tomtat6` | Thư mục cần vào | [Bài 9](/bai/pwd-va-cd) |

## 10. `touch rs.txt`

Tạo file rỗng `rs.txt` để thử đổi quyền.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `touch` | Tạo file rỗng | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `rs.txt` | Tên file | |

File mới tạo có quyền mặc định `rw-rw-r--` (số `664`): chủ và nhóm đọc, ghi được; người khác chỉ đọc. Quyền mặc định do `umask` quyết định ([Bài 30](/bai/phan-quyen-file)).

## 11. `chmod 740 rs.txt`

Đặt lại quyền của file bằng ba chữ số. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `chmod` | Đổi quyền đọc, ghi, chạy (**ch**ange **mod**e) | [Bài 31](/bai/lenh-phan-quyen) |
| `740` | Quyền viết bằng số: chữ số 1 cho chủ, chữ số 2 cho nhóm, chữ số 3 cho người khác | [Bài 30](/bai/phan-quyen-file), [Bài 31](/bai/lenh-phan-quyen) |
| `rs.txt` | File cần đổi quyền | |

**Đổi số ra chữ:** mỗi quyền có một giá trị, **r = 4, w = 2, x = 1**, không có là 0. Cộng lại cho từng đối tượng ([Bài 30](/bai/phan-quyen-file)):

```minhhoa
    7            4            0
  chủ (u)      nhóm (g)     người khác (o)
  4+2+1        4+0+0        0+0+0
  r w x        r - -        - - -       →   rwxr-----
```

Nghĩa là: chủ làm được mọi thứ, nhóm chỉ đọc, người khác không được gì.

**Ba quyền nghĩa là gì với file** ([Bài 30](/bai/phan-quyen-file)):

| Quyền | Với file |
|---|---|
| `r` | Xem nội dung (`cat`, `less`, chép file) |
| `w` | Sửa nội dung |
| `x` | Chạy file như một chương trình |

```nho
chmod 740 file → gán lại toàn bộ quyền bằng số; r=4, w=2, x=1
```

## 12. `stat -c "%a %A" rs.txt`

In quyền của file ở cả hai dạng: số và chữ.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `stat` | Xem thông tin chi tiết của file: quyền, chủ, kích thước, các mốc thời gian | [Bài 30](/bai/phan-quyen-file) |
| `-c` | Chỉ in theo mẫu tự chọn ghi ngay sau | [Bài 30](/bai/phan-quyen-file) |
| `"%a %A"` | Mẫu: `%a` là quyền dạng số, `%A` là quyền dạng chữ. Để trong nháy vì có dấu cách | [Bài 30](/bai/phan-quyen-file) |
| `rs.txt` | File cần xem | |

**Kết quả:**

```text
740 -rwxr-----
```

Dấu `-` đầu tiên của `-rwxr-----` là loại file: file thường ([Bài 6](/bai/cay-thu-muc)). Chín ký tự sau là quyền của chủ, nhóm, người khác.

```nho
stat -c "%a %A" file → quyền dạng số và dạng chữ
```

## 13. `chmod o+r rs.txt`

Cho người khác được đọc thêm, giữ nguyên các quyền còn lại. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `chmod` | Đổi quyền | [Bài 31](/bai/lenh-phan-quyen) |
| `o+r` | Dạng chữ: `o` (người khác) `+` (thêm) `r` (quyền đọc) | [Bài 30](/bai/phan-quyen-file), [Bài 31](/bai/lenh-phan-quyen) |
| `rs.txt` | File cần đổi quyền | |

**Đọc `o+r`:**

```minhhoa
o        +           r
│        │           └─ quyền: r đọc, w ghi, x chạy
│        └─ + thêm, - bớt, = gán bằng
└─ ai: u chủ, g nhóm, o người khác, a tất cả
```

**Số khác chữ:** `chmod 740` gán lại **toàn bộ** quyền; `chmod o+r` chỉ **thêm** một quyền vào quyền đang có ([Bài 31](/bai/lenh-phan-quyen)). Quyền đổi từ `740` thành `744`. Thử thêm: `chmod g-r rs.txt` bỏ quyền đọc của nhóm, quyền thành `704`.

```nho
chmod o+r → thêm quyền đọc cho người khác, giữ các quyền khác
u g o a (ai)   + - = (thêm, bớt, gán)   r w x (quyền gì)
```

## 14. `ls -l rs.txt`

Xem quyền, chủ, nhóm của file sau khi đổi.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-l` | Dạng dài: quyền, chủ, nhóm, kích thước, ngày sửa (**l**ong) | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 30](/bai/phan-quyen-file) |
| `rs.txt` | File cần xem | |

**Kết quả** (ngày giờ sẽ khác):

```text
-rwxr--r-- 1 hocvien hocvien 0 Nov 30 14:30 rs.txt
```

**Đọc từng cột:**

```minhhoa
-rwxr--r--  1  hocvien  hocvien  0  Nov 30 14:30  rs.txt
│           │  │        │        │  │             └─ tên
│           │  │        │        │  └─ ngày giờ sửa
│           │  │        │        └─ kích thước (byte)
│           │  │        └─ nhóm sở hữu
│           │  └─ chủ sở hữu
│           └─ số link (lệnh 20 nói rõ)
└─ loại file và quyền: r-- ở cuối là người khác được đọc
```

## 15. `sudo chown thu1:nhomthu rs.txt`

Đổi chủ file thành `thu1` và nhóm thành `nhomthu`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root. Chỉ root được đổi chủ của file | [Bài 8](/bai/sudo-va-root) |
| `chown` | Đổi chủ, nhóm sở hữu file (**ch**ange **own**er) | [Bài 31](/bai/lenh-phan-quyen) |
| `thu1:nhomthu` | Chủ mới `thu1`, nhóm mới `nhomthu`, ngăn bằng dấu `:`. Chỉ ghi `thu1` thì chỉ đổi chủ; ghi `:nhomthu` thì chỉ đổi nhóm | [Bài 31](/bai/lenh-phan-quyen) |
| `rs.txt` | File cần đổi | |

**Thiếu `sudo`** thì bị từ chối, kể cả khi bạn đang là chủ file:

```text
chown: changing ownership of 'rs.txt': Operation not permitted
```

Không cho người thường tự đổi chủ file là để không ai đẩy file của mình sang tên người khác.

```nho
sudo chown chủ:nhóm file → đổi chủ và nhóm; phải có sudo
```

## 16. `ls -l rs.txt`

Xem lại file sau khi đổi chủ.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-l` | Dạng dài | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `rs.txt` | File cần xem | |

**Kết quả:**

```text
-rwxr--r-- 1 thu1 nhomthu 0 Nov 30 14:30 rs.txt
```

So với lệnh 14: cột chủ đổi từ `hocvien` thành `thu1`, cột nhóm đổi thành `nhomthu`; quyền giữ nguyên. Giờ `hocvien` chỉ còn quyền của "người khác" (`r--`) trên file này.

## 17. `echo "du lieu" > goc.txt`

Tạo file `goc.txt` có một dòng chữ, để thử link.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"du lieu"` | Chữ cần in | [Bài 7](/bai/terminal-va-cu-phap) |
| `>` | Ghi vào file thay vì in ra màn hình | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 13](/bai/chuyen-huong-va-pipe) |
| `goc.txt` | File nhận chữ | |

## 18. `ln goc.txt hard.txt`

Tạo **hard link**: thêm một tên thứ hai cho cùng một file. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ln` | Tạo link (**l**i**n**k). Không có `-s` là hard link | [Bài 32](/bai/hard-link-soft-link) |
| `goc.txt` | File đã có | [Bài 32](/bai/hard-link-soft-link) |
| `hard.txt` | Tên mới trỏ vào **đúng dữ liệu** của `goc.txt` | [Bài 32](/bai/hard-link-soft-link) |

Hai tên cùng trỏ vào một chỗ dữ liệu, như một người có hai tên gọi. Sửa qua tên nào thì tên kia cũng thấy.

## 19. `ln -s goc.txt soft.txt`

Tạo **soft link**: một file nhỏ chỉ ghi đường dẫn tới `goc.txt`, như shortcut trên Windows. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ln` | Tạo link | [Bài 32](/bai/hard-link-soft-link) |
| `-s` | Link mềm (**s**ymbolic) thay vì hard link | [Bài 32](/bai/hard-link-soft-link) |
| `goc.txt` | Nơi link trỏ tới | [Bài 32](/bai/hard-link-soft-link) |
| `soft.txt` | Tên của link | [Bài 32](/bai/hard-link-soft-link) |

## 20. `ls -li goc.txt hard.txt soft.txt`

So ba file: cái nào là cùng một file, cái nào chỉ là đường tắt.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-li` | Hai tuỳ chọn viết gộp: `-l` và `-i` | [Bài 32](/bai/hard-link-soft-link) |
| `-l` | Dạng dài | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-i` | Thêm cột số inode ở đầu dòng. Inode là số hiệu của dữ liệu file trên ổ đĩa | [Bài 32](/bai/hard-link-soft-link) |
| `goc.txt` | File gốc | |
| `hard.txt` | Hard link | |
| `soft.txt` | Soft link | |

**Kết quả** (số inode trên máy bạn sẽ khác):

```text
23747907 -rw-rw-r-- 2 hocvien hocvien 8 Nov 30 14:30 goc.txt
23747907 -rw-rw-r-- 2 hocvien hocvien 8 Nov 30 14:30 hard.txt
23747908 lrwxrwxrwx 1 hocvien hocvien 7 Nov 30 14:30 soft.txt -> goc.txt
```

**Đọc kết quả:**

| Thấy gì | Nghĩa |
|---|---|
| `goc.txt` và `hard.txt` cùng số inode `23747907` | Là **một** file, hai tên |
| Số link là `2` | Dữ liệu này đang có 2 tên |
| `soft.txt` có inode riêng, chữ `l` ở đầu, `-> goc.txt` ở cuối | Là một file khác, chỉ chứa đường dẫn tới `goc.txt` |
| `soft.txt` dài 7 byte | Đúng bằng độ dài chữ `goc.txt` |

**Xoá file gốc thì sao** ([Bài 32](/bai/hard-link-soft-link)):

| Sau khi `rm goc.txt` | Kết quả |
|---|---|
| `cat hard.txt` | Vẫn in `du lieu`: dữ liệu còn, vì vẫn còn một tên trỏ vào |
| `cat soft.txt` | Báo `No such file or directory`: link trỏ tới cái tên đã mất, thành link hỏng |

```nho
hard link → thêm một tên cho cùng dữ liệu (cùng inode); xoá gốc vẫn đọc được
soft link → đường tắt tới một tên (-s); xoá gốc là hỏng
```

## 21. `sudo userdel -r thu1`

Xoá tài khoản thử `thu1` cùng thư mục nhà của nó.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root | [Bài 8](/bai/sudo-va-root) |
| `userdel` | Xoá tài khoản (**user** **del**ete) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `-r` | Xoá luôn thư mục nhà và hộp thư (**r**emove) | [Bài 27](/bai/lenh-quan-ly-nguoi-dung) |
| `thu1` | Tài khoản cần xoá | |

**Kết quả:**

```text
userdel: thu1 mail spool (/var/mail/thu1) not found
```

Dòng này chỉ là thông báo: `thu1` chưa có hộp thư nên không có gì để xoá ([Bài 27](/bai/lenh-quan-ly-nguoi-dung)). Tài khoản vẫn bị xoá bình thường.

**Lưu ý:** `rs.txt` ở lệnh 15 vẫn còn. Chủ và nhóm của nó đã bị xoá, nên sau lệnh 22, `ls -l rs.txt` hiện số (ví dụ `1002`) ở cột chủ và cột nhóm thay vì tên: hệ thống chỉ lưu số, tên được tra từ `/etc/passwd` và `/etc/group`.

## 22. `sudo groupdel nhomthu`

Xoá nhóm thử. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root | [Bài 8](/bai/sudo-va-root) |
| `groupdel` | Xoá nhóm (**group** **del**ete). Không xoá được nhóm đang là nhóm chính của ai đó | [Bài 29](/bai/lenh-quan-tri-nhom) |
| `nhomthu` | Nhóm cần xoá | |

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `id`, `id tên` | UID, nhóm chính, nhóm phụ |
| `/etc/passwd`, `/etc/shadow`, `/etc/group` | Tài khoản; mật khẩu và thời hạn (chỉ root đọc); nhóm |
| `groupadd`, `groupdel` | Tạo, xoá nhóm |
| `useradd -m -s /bin/bash -G nhóm tên` | Tạo tài khoản |
| `userdel -r tên` | Xoá tài khoản và thư mục nhà |
| `chage -l tên` | Thời hạn mật khẩu |
| `chmod 740 file`, `chmod o+r file` | Đổi quyền bằng số, bằng chữ |
| `sudo chown chủ:nhóm file` | Đổi chủ, nhóm |
| `stat -c "%a %A" file` | Xem quyền dạng số và chữ |
| `ln file tên`, `ln -s file tên` | Hard link, soft link |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng rất nhiều | `ls -l` (đọc quyền), `chmod`, `sudo chown` | Lỗi "Permission denied" khi chạy web, chạy script hầu hết là do quyền và chủ file |
| Học kỹ | `id`, `useradd`, `-G`, `userdel -r` | Máy chủ nào cũng cần tạo tài khoản cho người, cho dịch vụ, và cho vào đúng nhóm |
| Học kỹ | `ln -s` | Cấu hình web, phiên bản phần mềm hay dùng soft link |
| Biết là đủ | `chage`, `/etc/shadow`, hard link, `stat -c` | Ít khi phải đụng tới; biết đọc khi gặp là được |
