## 1. `mkdir -p ~/thuchanh/tomtat3`

Tạo thư mục `tomtat3` để thực hành. Thành công thì lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Lệnh tạo thư mục (**m**a**k**e **dir**ectory) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-p` | Tạo luôn các thư mục cha còn thiếu; thư mục đã có thì không báo lỗi (**p**arents) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~/thuchanh/tomtat3` | Thư mục cần tạo: trong thư mục nhà (`~`) có `thuchanh`, trong `thuchanh` có `tomtat3` | [Bài 6](/bai/cay-thu-muc), [Bài 9](/bai/pwd-va-cd) |

**Vì sao cần `-p`:** nếu `thuchanh` chưa có, `mkdir` không có chỗ để đặt `tomtat3` nên báo lỗi:

```bash
mkdir ~/khongcocha/con
```

```text
mkdir: cannot create directory ‘/home/hocvien/khongcocha/con’: No such file or directory
```

Có `-p` thì `mkdir` tạo lần lượt từng thư mục còn thiếu, từ ngoài vào trong. Chạy lại khi thư mục đã có cũng không báo lỗi, nên các khối lệnh thực hành hay mở đầu bằng `mkdir -p`.

## 2. `cd ~/thuchanh/tomtat3`

Đi vào thư mục vừa tạo. Dấu nhắc đổi thành `hocvien@ubuntu:~/thuchanh/tomtat3$`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Đổi thư mục đang đứng (**c**hange **d**irectory) | [Bài 9](/bai/pwd-va-cd) |
| `~/thuchanh/tomtat3` | Thư mục cần vào | [Bài 9](/bai/pwd-va-cd) |

Shell đổi `~` thành thư mục nhà, nên với tài khoản `hocvien`:

```minhhoa
~/thuchanh/tomtat3   chính là   /home/hocvien/thuchanh/tomtat3
```

Từ giờ, tên file viết trơn như `app.log` là file nằm trong thư mục này.

## 3. `printf 'INFO web ready\nERROR api timeout\ninfo web ok\n' > app.log`

Tạo file `app.log` có 3 dòng, giống một file nhật ký nhỏ. Lệnh không in gì ra màn hình.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `printf` | In chữ theo mẫu. Khác `echo`, nó hiểu `\n` là xuống dòng | [Bài 13](/bai/chuyen-huong-va-pipe), [MR9](/bai/bash-script-dau-tien) |
| `'INFO web ready\nERROR api timeout\ninfo web ok\n'` | Nội dung cần in. Nháy đơn giữ nguyên mọi ký tự bên trong, shell không đụng vào | [Bài 7](/bai/terminal-va-cu-phap) |
| `\n` | Xuống dòng. Ba chỗ `\n` tạo ra 3 dòng | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `>` | Ghi vào file thay vì in ra màn hình. File có rồi thì ghi đè | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `app.log` | File nhận nội dung. Đuôi `.log` chỉ để người đọc biết đây là file nhật ký | |

**Lệnh có hai nửa:**

```minhhoa
printf '...'          > app.log
│                     └─ ghi 3 dòng đó vào file app.log
│                        (không in ra màn hình)
└─ tạo ra 3 dòng chữ
```

Xem nội dung file vừa tạo:

```bash
cat app.log
```

```text
INFO web ready
ERROR api timeout
info web ok
```

Để ý dòng 1 viết hoa `INFO`, dòng 3 viết thường `info`. Các lệnh `grep` phía sau dựa vào chỗ khác nhau này.

**`>` ghi đè:** ghi hai lần vào cùng một file thì chỉ còn nội dung của lần sau.

```bash
echo "hello" > a.txt
echo "bye" > a.txt
cat a.txt
```

```text
bye
```

Muốn ghi thêm vào cuối file mà giữ nội dung cũ thì dùng `>>` ([Bài 13](/bai/chuyen-huong-va-pipe)).

```nho
printf '...\n...\n' > file → tạo nhanh file nhiều dòng
```

## 4. `grep -n ERROR app.log`

Tìm dòng có chữ `ERROR` trong `app.log`, in kèm số thứ tự dòng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep` | In những dòng có chứa mẫu cần tìm | [Bài 14](/bai/lenh-grep) |
| `-n` | In kèm số thứ tự dòng trước mỗi dòng tìm thấy (line **n**umber) | [Bài 14](/bai/lenh-grep) |
| `ERROR` | Mẫu cần tìm. Có phân biệt chữ hoa, chữ thường | [Bài 14](/bai/lenh-grep) |
| `app.log` | File để tìm trong đó | |

**Kết quả:**

```text
2:ERROR api timeout
```

**Vì sao:** `grep` đọc từng dòng của file, dòng nào có chữ `ERROR` thì in ra.

```minhhoa
1  INFO web ready
2  ERROR api timeout     ← có ERROR
3  info web ok
```

`-n` gắn số dòng vào trước, ngăn với nội dung bằng dấu `:`.

```minhhoa
2:ERROR api timeout
│ └─ nội dung dòng
└─ số dòng
```

**Bỏ `-n`** thì chỉ còn nội dung:

```bash
grep ERROR app.log
```

```text
ERROR api timeout
```

**Lưu ý:** `grep error app.log` (chữ thường) không in gì, vì file không có chữ `error` viết thường.

```nho
grep mẫu file → in các dòng có chứa mẫu
-n            → kèm số dòng
```

## 5. `grep -ic info app.log`

Đếm số dòng có chữ `info`, không kể viết hoa hay thường.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep` | In những dòng có chứa mẫu | [Bài 14](/bai/lenh-grep) |
| `-ic` | Hai tuỳ chọn viết gộp: `-i` và `-c` | [Bài 14](/bai/lenh-grep) |
| `-i` | Không phân biệt chữ hoa, chữ thường (**i**gnore case) | [Bài 14](/bai/lenh-grep) |
| `-c` | Không in các dòng ra, chỉ in số dòng khớp (**c**ount) | [Bài 14](/bai/lenh-grep) |
| `info` | Mẫu cần tìm | |
| `app.log` | File để tìm trong đó | |

**Kết quả:**

```text
2
```

**Vì sao:** có `-i` nên `info` khớp cả `INFO` lẫn `info`.

```minhhoa
INFO web ready        ← khớp (INFO)
ERROR api timeout
info web ok           ← khớp (info)
```

Có 2 dòng khớp, `-c` in số `2` thay vì in hai dòng đó.

**Thêm, bớt từng tuỳ chọn:**

| Lệnh | Kết quả | Vì sao |
|---|---|---|
| `grep info app.log` | `info web ok` | Chỉ khớp chữ thường |
| `grep -i info app.log` | `INFO web ready` và `info web ok` | Không phân biệt hoa thường |
| `grep -c info app.log` | `1` | Đếm, chỉ chữ thường |
| `grep -ic info app.log` | `2` | Đếm, không phân biệt hoa thường |

**Lưu ý:** `-c` đếm số **dòng** khớp, không đếm số lần chữ xuất hiện. Một dòng có ba chữ `info` vẫn chỉ tính là 1:

```bash
echo "info info info" | grep -c info
```

```text
1
```

```nho
-i → không phân biệt hoa thường
-c → chỉ đếm số DÒNG khớp
```

## 6. `grep -v INFO app.log`

In các dòng **không** có chữ `INFO`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `grep` | In những dòng có chứa mẫu | [Bài 14](/bai/lenh-grep) |
| `-v` | Đảo lại: in các dòng không khớp (in**v**ert) | [Bài 14](/bai/lenh-grep) |
| `INFO` | Mẫu, viết hoa | |
| `app.log` | File để tìm trong đó | |

**Kết quả:**

```text
ERROR api timeout
info web ok
```

**Vì sao:** `-v` lật ngược việc lọc: dòng khớp bị bỏ, dòng không khớp được giữ.

```minhhoa
INFO web ready        ← có INFO, bị bỏ
ERROR api timeout     ← giữ
info web ok           ← giữ: "info" viết thường không khớp "INFO"
```

**Thêm `-i`** thì `info` viết thường cũng tính là khớp, nên bị bỏ luôn:

```bash
grep -vi INFO app.log
```

```text
ERROR api timeout
```

`-v` hay dùng để bỏ dòng thừa, ví dụ bỏ các dòng ghi chú bắt đầu bằng `#` trong file cấu hình: `grep -v "^#" /etc/resolv.conf` ở chặng 7 ([Bài 33](/bai/cau-hinh-mang)).

```nho
-v → lấy các dòng KHÔNG khớp
```

## 7. `cat app.log | wc -l`

Đếm số dòng của file.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | In nội dung file | [Bài 12](/bai/xem-noi-dung-file) |
| `app.log` | File cần in | |
| `\|` | Đường ống (pipe): không in ra màn hình mà đưa kết quả của `cat` làm dữ liệu vào cho `wc` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `wc` | Đếm số dòng, số từ, số byte (**w**ord **c**ount) | [Bài 12](/bai/xem-noi-dung-file) |
| `-l` | Chỉ đếm số dòng (**l**ines) | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
3
```

**Đường đi của dữ liệu:**

```minhhoa
cat app.log ──(3 dòng chữ)──> | ──> wc -l ──> in ra: 3
```

`cat` không in ra màn hình nữa. `|` chuyển 3 dòng đó vào `wc`, và `wc -l` đếm được 3 dòng.

**`wc` không có `-l`** in cả ba con số: số dòng, số từ, số byte.

```bash
wc app.log
```

```text
 3  9 45 app.log
```

**Đưa tên file thẳng cho `wc`** cũng đếm được, chỉ khác là in kèm tên file:

```bash
wc -l app.log
```

```text
3 app.log
```

Khối lệnh dùng `cat ... |` để tập đường ống. Đường ống nối được nhiều lệnh liền nhau, ví dụ `cut ... | head -3` ở chặng 4.

```nho
A | B → kết quả của A đi vào B
wc -l → đếm số dòng
```

## 8. `ls /khongco 2> loi.txt`

Cố tình liệt kê một thư mục không có, và cất thông báo lỗi vào file.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `/khongco` | Thư mục không có thật, để gây lỗi | |
| `2>` | Ghi thông báo lỗi (đường số 2, gọi là stderr) vào file thay vì in ra màn hình | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `loi.txt` | File nhận thông báo lỗi | [Bài 13](/bai/chuyen-huong-va-pipe) |

**Kết quả:** màn hình không in gì.

**Ba đường dữ liệu của một lệnh** ([Bài 13](/bai/chuyen-huong-va-pipe)):

| Số | Tên | Là gì |
|---|---|---|
| 0 | stdin | Dữ liệu đi vào, mặc định lấy từ bàn phím |
| 1 | stdout | Kết quả bình thường, mặc định in ra màn hình |
| 2 | stderr | Thông báo lỗi, mặc định cũng in ra màn hình |

Không đổi hướng thì lỗi hiện ra màn hình:

```bash
ls /khongco
```

```text
ls: cannot access '/khongco': No such file or directory
```

`2>` chỉ bắt đường số 2 và đưa vào file:

```minhhoa
ls /khongco ──lỗi (đường 2)──> 2> ──> loi.txt
màn hình: không hiện gì
```

**`>` khác `2>`:** `>` chỉ đổi hướng đường số 1 (kết quả). Lỗi đi đường số 2 nên vẫn hiện ra màn hình, còn file `ra.txt` rỗng:

```bash
ls /khongco > ra.txt
```

```text
ls: cannot access '/khongco': No such file or directory
```

```nho
>  → cất kết quả (đường 1) vào file
2> → cất thông báo lỗi (đường 2) vào file
```

## 9. `cat loi.txt`

Xem thông báo lỗi vừa cất vào file.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | In nội dung file | [Bài 12](/bai/xem-noi-dung-file) |
| `loi.txt` | File chứa thông báo lỗi của lệnh 8 | [Bài 13](/bai/chuyen-huong-va-pipe) |

**Kết quả:**

```text
ls: cannot access '/khongco': No such file or directory
```

Đây chính là thông báo lỗi lúc nãy không hiện ra màn hình. Cách này dùng để lưu lỗi lại xem sau. Muốn vứt hẳn lỗi đi thì ghi vào "thùng rác": `2>/dev/null` ([Bài 13](/bai/chuyen-huong-va-pipe)).

## 10. `echo "Goi +84912345678 hoac +84 987654321" | grep -oE '\+84\s?[0-9]{9}'`

Lọc ra các số điện thoại bắt đầu bằng `+84` trong một câu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"Goi +84912345678 hoac +84 987654321"` | Câu có hai số điện thoại; số thứ hai có dấu cách sau `+84` | [Bài 7](/bai/terminal-va-cu-phap) |
| `\|` | Đưa câu vừa in sang cho `grep` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `grep` | Tìm theo mẫu | [Bài 14](/bai/lenh-grep) |
| `-oE` | Hai tuỳ chọn viết gộp: `-o` và `-E` | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `-o` | Chỉ in phần khớp, mỗi phần một dòng, không in cả dòng (**o**nly) | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `-E` | Dùng biểu thức chính quy (regex) mở rộng: viết `?`, `{9}` mà không cần thêm `\` | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `'\+84\s?[0-9]{9}'` | Mẫu regex. Để trong nháy đơn để shell không đụng vào các ký tự `\`, `?`, `[`, `{` | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `\+` | Đúng dấu `+`. Không có `\` thì `+` trong regex nghĩa là "lặp 1 lần trở lên" | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `84` | Hai chữ số 8 và 4 | |
| `\s?` | `\s` là một khoảng trắng; `?` là "có hoặc không có". Nên có dấu cách sau `+84` hay không đều khớp | [Bài 15](/bai/bieu-thuc-chinh-quy) |
| `[0-9]{9}` | `[0-9]` là một chữ số; `{9}` là lặp đúng 9 lần: đúng 9 chữ số liền nhau | [Bài 15](/bai/bieu-thuc-chinh-quy) |

**Kết quả:**

```text
+84912345678
+84 987654321
```

**Đọc mẫu từ trái qua phải:**

```minhhoa
\+84       \s?                   [0-9]{9}
│          │                     └─ đúng 9 chữ số
│          └─ một khoảng trắng, có hoặc không
└─ chữ "+84" (dấu + thật)
```

**Áp mẫu vào hai số trong câu:**

| Đoạn trong câu | `\+84` | `\s?` | `[0-9]{9}` |
|---|---|---|---|
| `+84912345678` | `+84` | không có dấu cách | `912345678` |
| `+84 987654321` | `+84` | một dấu cách | `987654321` |

Cả hai đều khớp, và `-o` in riêng từng số trên một dòng.

**Bỏ bớt một phần thì sao:**

| Bỏ đi | Kết quả | Vì sao |
|---|---|---|
| `-o` | In nguyên câu `Goi +84912345678 hoac +84 987654321` | Không có `-o` thì `grep` in cả dòng có chỗ khớp |
| `\s?` | Chỉ ra `+84912345678` | Mẫu không còn cho phép dấu cách sau `+84` |
| `-E` | Không in gì | Thiếu `-E`, `grep` đọc mẫu theo kiểu cơ bản: `?` và `{9}` bị coi là ký tự thường, câu không có chúng |

```nho
-o        → chỉ in phần khớp
-E        → regex mở rộng
\s?       → có hoặc không có dấu cách
[0-9]{9}  → đúng 9 chữ số
```

## 11. `find ~/thuchanh -maxdepth 2 -name "*.log"`

Tìm các file có đuôi `.log` trong thư mục `~/thuchanh`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `find` | Tìm file theo tên, loại, kích thước… | [Bài 16](/bai/lenh-find) |
| `~/thuchanh` | Thư mục bắt đầu tìm | [Bài 16](/bai/lenh-find) |
| `-maxdepth` | Chỉ đi sâu tối đa số cấp ghi ngay sau | [Bài 16](/bai/lenh-find) |
| `2` | Hai cấp tính từ `~/thuchanh` | [Bài 16](/bai/lenh-find) |
| `-name` | Tìm theo tên file | [Bài 16](/bai/lenh-find) |
| `"*.log"` | Mẫu tên: tên nào kết thúc bằng `.log` cũng được. Phải để trong nháy để shell không tự đổi `*` trước khi `find` nhận được mẫu | [Bài 11](/bai/ky-tu-dai-dien), [Bài 16](/bai/lenh-find) |

**Kết quả:**

```text
/home/hocvien/thuchanh/tomtat3/app.log
```

**Cách đọc lệnh `find`:** tìm ở đâu, rồi tới các điều kiện.

```minhhoa
find  ~/thuchanh    -maxdepth 2     -name "*.log"
      └─ tìm ở đâu  └─ sâu mấy cấp  └─ tên thế nào
```

**Độ sâu tính thế nào:**

```minhhoa
~/thuchanh               cấp 0: chỗ bắt đầu
├── tomtat2              cấp 1
└── tomtat3              cấp 1
    └── app.log          cấp 2  ← -maxdepth 2 vẫn tới được
```

Với `-maxdepth 1`, `find` chỉ xét các mục nằm ngay trong `thuchanh` nên không thấy `app.log` và không in gì. Bỏ hẳn `-maxdepth` thì `find` đi xuống mọi cấp.

**Lưu ý nháy kép:** viết `-name *.log` không có nháy thì shell đổi `*.log` thành tên các file `.log` ở thư mục đang đứng trước khi `find` chạy. Thư mục đang đứng có từ hai file `.log` trở lên là `find` báo lỗi:

```text
find: paths must precede expression: `b.log'
find: possible unquoted pattern after predicate `-name'?
```

```nho
find nơi -name "mẫu" → tìm FILE theo tên (mẫu để trong nháy)
-maxdepth N         → sâu tối đa N cấp
```

## 12. `which ls`

Cho biết gõ `ls` thì file nào được chạy.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `which` | In đường dẫn file sẽ chạy khi gõ một lệnh, tìm trong các thư mục ghi ở biến `PATH` | [Bài 17](/bai/whereis-va-which) |
| `ls` | Lệnh cần tìm | [Bài 17](/bai/whereis-va-which) |

**Kết quả:**

```text
/usr/bin/ls
```

**Shell tìm lệnh thế nào:** gõ `ls`, shell lần lượt tìm file tên `ls` trong các thư mục ghi ở biến `PATH`. Các thư mục ngăn nhau bằng dấu `:`:

```bash
echo $PATH
```

```text
/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
```

Máy của bạn có thể có thêm vài thư mục. File `ls` nằm trong `/usr/bin`, nên `which ls` in `/usr/bin/ls`.

**Lưu ý:** `which cd` không in gì, vì `cd` là lệnh có sẵn trong shell (builtin), không phải một file nằm trong `PATH` ([Bài 7](/bai/terminal-va-cu-phap)).

```nho
which → gõ lệnh này thì chương trình nào chạy?
$PATH → shell tìm chương trình trong những thư mục nào?
```

## 13. `whereis -b grep`

Tìm file chạy của lệnh `grep`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `whereis` | Tìm file chạy, trang hướng dẫn (man) và mã nguồn của một lệnh | [Bài 17](/bai/whereis-va-which) |
| `-b` | Chỉ tìm file chạy (**b**inary) | [Bài 17](/bai/whereis-va-which) |
| `grep` | Lệnh cần tìm | [Bài 17](/bai/whereis-va-which) |

**Kết quả:**

```text
grep: /usr/bin/grep
```

**Bỏ `-b`** thì `whereis` in thêm cả các trang hướng dẫn:

```bash
whereis grep
```

```text
grep: /usr/bin/grep /usr/share/man/man1/grep.1.gz /usr/share/info/grep.info.gz
```

`/usr/share/man/man1/grep.1.gz` là trang hướng dẫn mở ra khi gõ `man grep` ([Bài 7](/bai/terminal-va-cu-phap)).

**`which` khác `whereis`:**

| Lệnh | Trả lời câu hỏi |
|---|---|
| `which ls` | Gõ `ls` thì file nào được chạy? Chỉ tìm trong `PATH` |
| `whereis grep` | Các file của chương trình `grep` nằm đâu: file chạy, trang man, mã nguồn? |

```nho
whereis → chương trình và trang hướng dẫn của nó nằm ở đâu?
```

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `mkdir -p thư-mục` | Tạo thư mục, tạo luôn thư mục cha còn thiếu |
| `printf '...' > file` | Ghi chữ vào file (ghi đè) |
| `grep mẫu file` | In các dòng có chứa mẫu |
| `grep -n`, `-i`, `-c`, `-v` | Kèm số dòng; không phân biệt hoa thường; chỉ đếm; lấy dòng không khớp |
| `grep -oE 'regex'` | Chỉ in phần khớp, dùng regex mở rộng |
| `lệnh1 \| lệnh2` | Kết quả của lệnh 1 thành dữ liệu vào của lệnh 2 |
| `wc -l` | Đếm số dòng |
| `lệnh 2> file` | Ghi thông báo lỗi vào file |
| `find nơi -maxdepth N -name "mẫu"` | Tìm file theo tên, sâu tối đa N cấp |
| `which lệnh` | File nào được chạy khi gõ lệnh |
| `whereis -b lệnh` | File chạy của lệnh nằm đâu |

**Bốn lệnh "tìm" hay bị lẫn:**

| Lệnh | Tìm cái gì |
|---|---|
| `grep` | Chữ **bên trong** file |
| `find` | **File, thư mục** theo tên, loại, kích thước… |
| `which` | Chương trình sẽ **chạy** khi gõ một lệnh |
| `whereis` | Các **file của một chương trình**: file chạy, trang man |

**Ba ký hiệu đổi hướng:**

| Ký hiệu | Đưa cái gì, đi đâu |
|---|---|
| `>` | Kết quả (đường 1) vào file |
| `2>` | Thông báo lỗi (đường 2) vào file |
| `\|` | Kết quả của lệnh trước vào lệnh sau |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng rất nhiều | `grep` (`-n`, `-i`, `-c`, `-v`), `\|`, `>`, `2>`, `find` | Tìm chữ trong log, tìm file, nối lệnh với nhau, cất kết quả và lỗi: làm việc với máy chủ ngày nào cũng cần |
| Biết đọc là đủ | Regex như `\+84\s?[0-9]{9}` | Cần đọc hiểu được mẫu đơn giản; mẫu dài thì tra lại [Bài 15](/bai/bieu-thuc-chinh-quy) khi cần |
| Biết là đủ, đừng học sâu | `which`, `whereis` | Chỉ cần nhớ mỗi lệnh trả lời câu hỏi gì (khung Cần nhớ ở lệnh 12, 13) |
