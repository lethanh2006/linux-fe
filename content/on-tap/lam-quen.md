## 1. `whoami`

In tên tài khoản bạn đang dùng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `whoami` | Lệnh in tên tài khoản đang đăng nhập. Đọc là "who am I": tôi là ai. Lệnh này không cần tuỳ chọn hay đối số | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

**Kết quả** (với tài khoản `hocvien`):

```text
hocvien
```

Tên này cũng hiện ở đầu dấu nhắc ([Bài 5](/bai/cau-truc-he-dieu-hanh)):

```minhhoa
hocvien@ubuntu:~$
│       │      │└─ $ : tài khoản thường (root thì là #)
│       │      └─ ~ : thư mục đang đứng
│       └─ tên máy
└─ tên tài khoản, giống kết quả của whoami
```

```nho
whoami   → tôi đang dùng tài khoản nào?
```

## 2. `echo $SHELL`

In shell đăng nhập của bạn.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | Lệnh in ra màn hình những gì viết sau nó | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `$` | Đứng trước tên biến, nghĩa là "lấy giá trị của biến này" | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `SHELL` | Tên một biến có sẵn, chứa đường dẫn shell đăng nhập của bạn. Shell là chương trình nhận lệnh bạn gõ rồi chạy nó | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

**Kết quả:**

```text
/bin/bash
```

**Vì sao:** shell thay `$SHELL` bằng giá trị của biến trước, rồi mới chạy `echo`.

```minhhoa
Bạn gõ:             echo $SHELL
Shell đổi thành:    echo /bin/bash
echo in ra:         /bin/bash
```

**Thiếu `$`** thì `SHELL` chỉ là một chữ bình thường, `echo` in y nguyên:

```bash
echo SHELL
```

```text
SHELL
```

**Biến khác cũng vậy.** `$HOME` là thư mục nhà ([Bài 7](/bai/terminal-va-cu-phap)):

```bash
echo $HOME
```

```text
/home/hocvien
```

```nho
echo     → in ra màn hình
$TÊN     → lấy giá trị của biến TÊN
```

## 3. `uname -r`

In phiên bản kernel (nhân) đang chạy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `uname` | Lệnh in thông tin hệ thống (**u**nix **name**) | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `-r` | Chỉ in phiên bản kernel (**r**elease). Kernel là phần lõi của hệ điều hành, điều khiển phần cứng | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

**Kết quả** (ví dụ, máy khác có thể ra số khác):

```text
7.0.0-34-generic
```

**Bỏ `-r`** thì `uname` chỉ in tên kernel:

```bash
uname
```

```text
Linux
```

`uname -a` in mọi thông tin cùng lúc: tên kernel, tên máy, phiên bản… ([Bài 25](/bai/thong-tin-he-thong)).

```nho
uname -r → kernel đang chạy là phiên bản nào?
```

## 4. `head -2 /etc/os-release`

In 2 dòng đầu của file ghi tên và phiên bản Ubuntu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `head` | Lệnh in các dòng đầu của file, mặc định 10 dòng | [Bài 12](/bai/xem-noi-dung-file) |
| `-2` | Chỉ lấy 2 dòng đầu. Viết đầy đủ là `-n 2` | [Bài 12](/bai/xem-noi-dung-file) |
| `/etc/os-release` | File ghi tên và phiên bản bản Linux đang chạy, nằm trong `/etc` (thư mục cấu hình) | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

**Kết quả** (ví dụ trên Ubuntu 24.04):

```text
PRETTY_NAME="Ubuntu 24.04.5 LTS"
NAME="Ubuntu"
```

**Đọc kết quả:** mỗi dòng có dạng `TÊN="giá trị"`. `PRETTY_NAME` là tên đầy đủ để hiển thị. `LTS` là bản được hỗ trợ dài hạn ([Bài 5](/bai/cau-truc-he-dieu-hanh)).

**Đổi con số:** `head -5` lấy 5 dòng đầu. Không ghi số thì `head` lấy 10 dòng. Muốn xem cả file thì dùng `cat /etc/os-release`.

**`head` và `tail`:** `head` lấy các dòng **đầu** file, `tail` lấy các dòng **cuối** ([Bài 12](/bai/xem-noi-dung-file)).

```nho
head -N file → N dòng đầu
tail -N file → N dòng cuối
```

## 5. `ls -a ~`

Liệt kê mọi thứ trong thư mục nhà, kể cả file ẩn.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Lệnh liệt kê file và thư mục (**l**i**s**t) | [Bài 6](/bai/cay-thu-muc) |
| `-a` | Hiện cả file ẩn (**a**ll). File ẩn là file có tên bắt đầu bằng dấu chấm | [Bài 6](/bai/cay-thu-muc) |
| `~` | Thư mục nhà của bạn, ví dụ `/home/hocvien`. Shell tự đổi `~` thành đường dẫn đầy đủ | [Bài 6](/bai/cay-thu-muc), [Bài 9](/bai/pwd-va-cd) |

**Kết quả** (tài khoản mới tạo):

```text
.
..
.bash_logout
.bashrc
.profile
```

**Đọc kết quả:**

| Mục | Là gì |
|---|---|
| `.` | Chính thư mục này |
| `..` | Thư mục cha, ở đây là `/home` |
| `.bash_logout`, `.bashrc`, `.profile` | File cấu hình riêng của bạn. Tên bắt đầu bằng `.` nên là file ẩn |

**Bỏ `-a`** (`ls ~`) thì tài khoản mới tạo không thấy gì, vì thư mục nhà chỉ có file ẩn. Máy có giao diện thì thư mục nhà có sẵn các thư mục như `Desktop`, `Documents`, `Downloads`, và `ls -a ~` hiện thêm nhiều file ẩn khác.

```nho
ls -a → hiện cả file ẩn (tên bắt đầu bằng dấu chấm)
~     → thư mục nhà của tôi
```

## 6. `ls -ld /etc /dev/null /bin`

Xem loại của ba thứ: thư mục, thiết bị hay link.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục | [Bài 6](/bai/cay-thu-muc) |
| `-ld` | Hai tuỳ chọn viết gộp: `-l` và `-d` | [Bài 6](/bai/cay-thu-muc) |
| `-l` | Dạng dài, mỗi thứ một dòng: loại file, quyền, chủ, kích thước, ngày sửa (**l**ong) | [Bài 6](/bai/cay-thu-muc), [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-d` | Với thư mục thì in chính thư mục đó, không liệt kê bên trong (**d**irectory) | [Bài 6](/bai/cay-thu-muc) |
| `/etc` | Thư mục chứa cấu hình của hệ thống | [Bài 6](/bai/cay-thu-muc) |
| `/dev/null` | "Thùng rác": ghi gì vào cũng mất | [Bài 6](/bai/cay-thu-muc), [Bài 13](/bai/chuyen-huong-va-pipe) |
| `/bin` | Nơi chứa các lệnh cơ bản | [Bài 6](/bai/cay-thu-muc) |

**Kết quả** (ngày giờ trên máy bạn sẽ khác):

```text
lrwxrwxrwx 1 root root    7 Apr 22  2024 /bin -> usr/bin
crw-rw-rw- 1 root root 1, 3 Nov 30 21:15 /dev/null
drwxr-xr-x 1 root root 4096 Nov 30 21:15 /etc
```

**Đọc ký tự đầu tiên của mỗi dòng:**

| Ký tự đầu | Loại | Ở đây là |
|---|---|---|
| `d` | Thư mục (**d**irectory) | `/etc` |
| `c` | Thiết bị ký tự (**c**haracter device) | `/dev/null` |
| `l` | Link, đường tắt tới chỗ khác | `/bin -> usr/bin`: mở `/bin` là vào `/usr/bin` |
| `-` | File thường | (lệnh này không có) |

Các cột còn lại (quyền, chủ, nhóm, kích thước, ngày sửa) học ở [Bài 10](/bai/quan-ly-file-thu-muc).

**Bỏ `-d`** thì `ls -l /etc` liệt kê từng file **bên trong** `/etc` (rất nhiều dòng), thay vì một dòng cho chính `/etc`.

```nho
ls -ld → một dòng cho chính thư mục, không vào bên trong
ký tự đầu dòng → d thư mục, - file, l link, c thiết bị
```

## 7. `cd /var/log`

Đi vào thư mục chứa nhật ký (log) của hệ thống. Lệnh không in gì; dấu nhắc đổi thành `hocvien@ubuntu:/var/log$`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Lệnh đổi thư mục đang đứng (**c**hange **d**irectory) | [Bài 9](/bai/pwd-va-cd) |
| `/var/log` | Đường dẫn tuyệt đối: bắt đầu bằng `/` (thư mục gốc), vào `var` rồi vào `log`. `/var` chứa dữ liệu hay thay đổi, `/var/log` chứa nhật ký | [Bài 6](/bai/cay-thu-muc), [Bài 9](/bai/pwd-va-cd) |

**Đường dẫn tuyệt đối và tương đối** ([Bài 6](/bai/cay-thu-muc)):

| Loại | Bắt đầu bằng | Ví dụ | Tính từ đâu |
|---|---|---|---|
| Tuyệt đối | `/` | `/var/log` | Từ thư mục gốc, đứng ở đâu gõ cũng đúng |
| Tương đối | Tên thư mục, `.` hoặc `..` | `log` (khi đang ở `/var`) | Từ thư mục đang đứng |

```nho
/var/log → đường dẫn tuyệt đối: bắt đầu bằng /, đứng đâu gõ cũng đúng
```

## 8. `pwd`

In thư mục đang đứng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `pwd` | In đường dẫn tuyệt đối của thư mục đang đứng (**p**rint **w**orking **d**irectory) | [Bài 9](/bai/pwd-va-cd) |

**Kết quả:**

```text
/var/log
```

Nên gõ `pwd` để chắc mình đang ở đâu trước khi chạy các lệnh như `rm`.

```nho
pwd → tôi đang đứng ở đâu?
```

## 9. `cd ..`

Lên thư mục cha: từ `/var/log` lên `/var`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Đổi thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |
| `..` | Thư mục cha, tức là lên một cấp. Thư mục nào cũng có mục `..` | [Bài 6](/bai/cay-thu-muc), [Bài 9](/bai/pwd-va-cd) |

```minhhoa
/
└── var        ← cd .. lên tới đây
    └── log    ← đang đứng ở đây
```

**Lên hai cấp:** `cd ../..` đi từ `/var/log` lên thẳng `/` ([Bài 9](/bai/pwd-va-cd)).

```nho
..  → thư mục cha, lên một cấp
```

## 10. `pwd`

In lại thư mục đang đứng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `pwd` | In đường dẫn của thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |

**Kết quả:**

```text
/var
```

## 11. `cd -`

Quay lại thư mục vừa đứng trước đó, giống nút Back.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Đổi thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |
| `-` | Thư mục vừa đứng trước đó | [Bài 9](/bai/pwd-va-cd) |

**Kết quả:** `cd -` in luôn tên thư mục vừa quay về.

```text
/var/log
```

`cd -` chỉ nhớ một bước: gõ `cd -` thêm lần nữa thì lại về `/var`. Tiện khi phải đi qua đi lại giữa hai thư mục.

```nho
cd - → quay lại thư mục vừa đứng
```

## 12. `cd ~`

Về thư mục nhà. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Đổi thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |
| `~` | Thư mục nhà của bạn | [Bài 9](/bai/pwd-va-cd) |

**Ba cách về nhà cho cùng kết quả:** `cd ~`, `cd` (không kèm gì), `cd $HOME`.

```nho
cd ~, cd → về thư mục nhà
```

## 13. `pwd`

In thư mục đang đứng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `pwd` | In đường dẫn của thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |

**Kết quả:**

```text
/home/hocvien
```

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `whoami` | In tên tài khoản đang dùng |
| `echo $TÊN_BIẾN` | In giá trị của biến, ví dụ `$SHELL`, `$HOME` |
| `uname -r` | In phiên bản kernel |
| `head -N file` | In N dòng đầu của file |
| `ls -a` | Liệt kê cả file ẩn |
| `ls -ld` | Một dòng cho chính thư mục; ký tự đầu dòng là loại file |
| `cd đường-dẫn` | Đổi thư mục đang đứng |
| `pwd` | In thư mục đang đứng |

**Các ký hiệu trong đường dẫn:**

| Ký hiệu | Nghĩa |
|---|---|
| `/` ở đầu | Thư mục gốc |
| `/` ở giữa | Dấu ngăn giữa các thư mục: `/var/log` là `log` nằm trong `var` |
| `~` | Thư mục nhà |
| `.` | Thư mục đang đứng |
| `..` | Thư mục cha |
| `-` sau `cd` | Thư mục vừa đứng trước đó |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng hằng ngày | `cd`, `pwd`, `ls -a`, `ls -l`, các ký hiệu `/`, `~`, `.`, `..` | Lệnh nào cũng cần đường dẫn, và việc đầu tiên khi vào máy là biết mình đang ở đâu, trong thư mục có gì |
| Học kỹ | `echo $TÊN_BIẾN` | Biến xuất hiện khắp nơi: `$HOME`, `$PATH`, và trong mọi script |
| Biết là đủ | `whoami`, `uname -r`, `head /etc/os-release`, `cd -` | Thỉnh thoảng mới cần: hỏi máy đang chạy bản gì, mình là ai |
