## 1. `mkdir -p ~/thuchanh/tomtat9 && cd ~/thuchanh/tomtat9`

Tạo thư mục thực hành rồi đi vào luôn, viết trên một dòng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Tạo thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-p` | Tạo luôn thư mục cha còn thiếu; có rồi thì không báo lỗi | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~/thuchanh/tomtat9` | Thư mục cần tạo, rồi cũng là thư mục cần vào | [Bài 9](/bai/pwd-va-cd) |
| `&&` | Lệnh trước thành công thì mới chạy lệnh sau | [Bài 7](/bai/terminal-va-cu-phap) |
| `cd` | Đổi thư mục đang đứng | [Bài 9](/bai/pwd-va-cd) |

**Vì sao dùng `&&`:** nếu `mkdir` lỗi (ví dụ không có quyền tạo), `cd` không chạy, và các lệnh sau không vô tình chạy ở chỗ khác.

```nho
A && B → A thành công thì mới chạy B
```

## 2. `cat > chao.sh <<'EOF'` … `EOF`

Ghi cả đoạn script phía sau vào file `chao.sh`. Mọi dòng từ `#!/bin/bash` tới trước dòng `EOF` là nội dung file. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | In ra những gì nhận được. Ở đây nó nhận các dòng của heredoc | [Bài 12](/bai/xem-noi-dung-file) |
| `>` | Không in ra màn hình mà ghi vào file | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `chao.sh` | File nhận nội dung: script cần viết. Đuôi `.sh` để biết đây là shell script | [MR9](/bai/bash-script-dau-tien) |
| `<<'EOF'` | Heredoc: các dòng phía sau, tới dòng chỉ có chữ `EOF`, là dữ liệu đưa vào `cat` | [Bài 13](/bai/chuyen-huong-va-pipe), [Bài 20](/bai/thuc-hanh-vi) |
| `EOF` | Dòng kết thúc heredoc (**E**nd **O**f **F**ile). Phải đứng một mình trên dòng | [Bài 13](/bai/chuyen-huong-va-pipe) |

**Nháy quanh `'EOF'` rất quan trọng:** có nháy thì các chữ như `$1`, `$ten`, `$#` được ghi **nguyên** vào file, để lúc chạy script mới thay giá trị. Không có nháy (`<<EOF`) thì shell thay ngay lúc tạo file, script hỏng. Thử với hai dòng đầu của script:

```bash
cat > c3.sh <<EOF
ten=${1:-ban}
echo "$ten"
EOF
cat c3.sh
```

```text
ten=ban
echo ""
```

Có nháy (`<<'EOF'`) thì file giữ đúng như đã viết: `head -3 chao.sh` in ra `#!/bin/bash`, `ten=${1:-ban}`, `echo "Xin chao $ten, ...`.

**Script làm gì, tóm tắt:**

```minhhoa
nhận tên (tham số 1)   → chào, và đếm có mấy tham số
vòng for 3, 5, 8       → cộng lại được 16
if 16 > 10             → in "Lon hon 10"
mảng các file *.sh     → đếm, lấy file đầu tiên
hàm binh_phuong 7      → 49
```

Các mục `###` dưới đây giải thích từng dòng của script.

```nho
cat > file <<'EOF' ... EOF → ghi nhiều dòng vào file, giữ nguyên $
```

### `#!/bin/bash`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `#!/bin/bash` | **Shebang**: dòng đầu tiên của script, báo hệ thống chạy file này bằng chương trình `/bin/bash` | [MR9](/bai/bash-script-dau-tien) |

Phải là dòng đầu tiên. Nhờ dòng này, gõ `./chao.sh` là hệ thống biết dùng bash để chạy.

### `ten=${1:-ban}`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ten=${1:-ban}` | Tạo biến `ten`: lấy tham số thứ nhất, không có thì dùng chữ `ban` | [MR10](/bai/bash-tinh-toan-tham-so) |
| `ten=` | Gán giá trị cho biến `ten`. Không có dấu cách hai bên dấu `=` | [MR8](/bai/moi-truong-shell) |
| `${1:-ban}` | `$1` là tham số thứ nhất truyền cho script; `:-ban` là "rỗng thì dùng `ban`" | [MR10](/bai/bash-tinh-toan-tham-so) |

| Chạy | `$1` | `ten` |
|---|---|---|
| `./chao.sh An` | `An` | `An` |
| `./chao.sh` | (rỗng) | `ban` |

### `echo "Xin chao $ten, script nhan $# tham so"`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"Xin chao $ten, script nhan $# tham so"` | Câu cần in. Nháy kép để shell vẫn thay các chữ có `$` bằng giá trị | [Bài 7](/bai/terminal-va-cu-phap) |
| `$ten` | Giá trị biến `ten` | [MR8](/bai/moi-truong-shell) |
| `$#` | Số tham số truyền cho script | [MR10](/bai/bash-tinh-toan-tham-so) |

Chạy `./chao.sh An` thì in `Xin chao An, script nhan 1 tham so`. Chạy `./chao.sh An Binh` thì `$#` là `2`.

### `tong=0`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tong=0` | Tạo biến `tong` bằng 0, để cộng dồn trong vòng lặp | [MR8](/bai/moi-truong-shell) |

### `for so in 3 5 8; do` … `done`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `for` | Lặp lại với từng phần tử của một danh sách | [MR12](/bai/bash-vong-lap) |
| `so` | Tên biến: mỗi vòng, `so` nhận một phần tử | [MR12](/bai/bash-vong-lap) |
| `in` | Danh sách đứng sau chữ này | [MR12](/bai/bash-vong-lap) |
| `3 5 8` | Danh sách ba số, cách nhau bằng dấu cách | [MR12](/bai/bash-vong-lap) |
| `;` | Ngăn hai lệnh trên cùng một dòng; ở đây ngăn danh sách với `do` | [Bài 7](/bai/terminal-va-cu-phap) |
| `do` | Bắt đầu thân vòng lặp | [MR12](/bai/bash-vong-lap) |
| `done` | Kết thúc thân vòng lặp | [MR12](/bai/bash-vong-lap) |

### `tong=$((tong + so))`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tong=` | Gán lại biến `tong` | [MR8](/bai/moi-truong-shell) |
| `$(( ))` | Tính phép toán số nguyên bên trong, thay cả cụm bằng kết quả | [MR10](/bai/bash-tinh-toan-tham-so) |
| `tong + so` | Cộng giá trị hiện tại của `tong` với số của vòng này. Trong `$(( ))` không cần viết `$` trước tên biến | [MR10](/bai/bash-tinh-toan-tham-so) |

**Từng vòng chạy thế nào:**

| Vòng | `so` | `tong` trước | `tong` sau |
|---|---|---|---|
| 1 | 3 | 0 | 3 |
| 2 | 5 | 3 | 8 |
| 3 | 8 | 8 | 16 |

### `echo "Tong = $tong"`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"Tong = $tong"` | In chữ `Tong = ` rồi giá trị biến `tong`: ra `Tong = 16` | [MR8](/bai/moi-truong-shell) |

### `if (( tong > 10 )); then` … `fi`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `if` | Nếu lệnh phía sau thành công (mã thoát 0) thì chạy phần sau `then` | [MR11](/bai/bash-dieu-kien) |
| `((` | Mở phép so sánh số | [MR10](/bai/bash-tinh-toan-tham-so), [MR11](/bai/bash-dieu-kien) |
| `tong` | Biến cần so | |
| `>` | Lớn hơn. Trong `(( ))`, `>` là so sánh chứ không phải ghi vào file | [MR11](/bai/bash-dieu-kien) |
| `10` | Số đem so | |
| `))` | Đóng phép so sánh | [MR11](/bai/bash-dieu-kien) |
| `;` | Ngăn điều kiện với `then` | [Bài 7](/bai/terminal-va-cu-phap) |
| `then` | Bắt đầu phần chạy khi điều kiện đúng | [MR11](/bai/bash-dieu-kien) |
| `echo "Lon hon 10"` | Chạy khi đúng | [MR11](/bai/bash-dieu-kien) |
| `else` | Không thì: bắt đầu phần chạy khi điều kiện sai | [MR11](/bai/bash-dieu-kien) |
| `echo "Khong lon hon 10"` | Chạy khi sai | [MR11](/bai/bash-dieu-kien) |
| `fi` | Kết thúc `if` (chữ `if` viết ngược) | [MR11](/bai/bash-dieu-kien) |

`tong` là 16, `16 > 10` đúng, nên in `Lon hon 10`. `(( 16 > 10 ))` trả mã thoát 0 (đúng); `(( 5 > 10 ))` trả 1 (sai).

### `cacfile=(*.sh)`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cacfile=` | Gán cho biến `cacfile` | [MR13](/bai/bash-mang-va-ham) |
| `( )` | Dấu ngoặc tròn sau `=`: tạo **mảng**, mỗi phần tử là một chữ | [MR13](/bai/bash-mang-va-ham) |
| `*.sh` | Ký tự đại diện: mọi file đuôi `.sh` trong thư mục đang đứng. Mỗi file thành một phần tử | [Bài 11](/bai/ky-tu-dai-dien), [MR13](/bai/bash-mang-va-ham) |

Thư mục lúc này chỉ có `chao.sh`, nên mảng có 1 phần tử. Thêm file `.sh` nào thì mảng dài thêm.

### `echo "Co ${#cacfile[@]} file .sh, file dau tien: ${cacfile[0]}"`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"Co ${#cacfile[@]} file .sh, file dau tien: ${cacfile[0]}"` | Câu cần in, có hai chỗ lấy từ mảng | [Bài 7](/bai/terminal-va-cu-phap) |
| `${#cacfile[@]}` | Số phần tử của mảng: `#` là "đếm", `[@]` là "mọi phần tử" | [MR13](/bai/bash-mang-va-ham) |
| `${cacfile[0]}` | Phần tử đầu tiên. Mảng đánh số từ 0. Phải có ngoặc nhọn `{ }` | [MR13](/bai/bash-mang-va-ham) |

In ra `Co 1 file .sh, file dau tien: chao.sh`.

### `binh_phuong() { echo $(( $1 * $1 )); }`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `binh_phuong()` | Khai báo một hàm tên `binh_phuong`. Hàm là một nhóm lệnh có tên, gọi lại được nhiều lần | [MR13](/bai/bash-mang-va-ham) |
| `{` | Mở thân hàm. Phải có dấu cách sau `{` | [MR13](/bai/bash-mang-va-ham) |
| `echo` | In kết quả | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `$(( $1 * $1 ))` | Tính `$1` nhân `$1` | [MR10](/bai/bash-tinh-toan-tham-so) |
| `$1` | Trong hàm, `$1` là tham số thứ nhất **của hàm**, không phải của script | [MR13](/bai/bash-mang-va-ham) |
| `*` | Phép nhân (trong `$(( ))`, `*` không phải ký tự đại diện) | [MR10](/bai/bash-tinh-toan-tham-so) |
| `;` | Kết thúc lệnh trước `}`. Viết hàm trên một dòng thì bắt buộc có | [MR13](/bai/bash-mang-va-ham) |
| `}` | Đóng thân hàm | [MR13](/bai/bash-mang-va-ham) |

### `echo "7 binh phuong = $(binh_phuong 7)"`

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"7 binh phuong = $(binh_phuong 7)"` | Câu cần in | [Bài 7](/bai/terminal-va-cu-phap) |
| `$( )` | Chạy lệnh bên trong trước, rồi thay cả cụm bằng kết quả của nó | [Bài 13](/bai/chuyen-huong-va-pipe), [MR10](/bai/bash-tinh-toan-tham-so) |
| `binh_phuong 7` | Gọi hàm với tham số `7`: trong hàm, `$1` là `7`, in ra `49` | [MR13](/bai/bash-mang-va-ham) |

In ra `7 binh phuong = 49`.

## 3. `chmod +x chao.sh`

Cho phép chạy file `chao.sh` như một chương trình. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `chmod` | Đổi quyền | [Bài 31](/bai/lenh-phan-quyen) |
| `+x` | Thêm quyền chạy (`x`). Không ghi `u`, `g`, `o` thì thêm cho cả ba | [Bài 31](/bai/lenh-phan-quyen), [MR9](/bai/bash-script-dau-tien) |
| `chao.sh` | File script | |

**Thiếu bước này** thì `./chao.sh` bị từ chối:

```text
bash: ./chao.sh: Permission denied
```

Vẫn chạy được bằng `bash chao.sh`: khi đó `bash` mới là chương trình được chạy, nó chỉ đọc file nên không cần quyền `x` ([MR9](/bai/bash-script-dau-tien)).

## 4. `./chao.sh An`

Chạy script, truyền một tham số là `An`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `./chao.sh` | Chạy file `chao.sh` nằm ở thư mục đang đứng. `./` nghĩa là "ở đây" | [MR9](/bai/bash-script-dau-tien) |
| `An` | Tham số thứ nhất: trong script, `$1` là `An` | [MR10](/bai/bash-tinh-toan-tham-so) |

**Kết quả:**

```text
Xin chao An, script nhan 1 tham so
Tong = 16
Lon hon 10
Co 1 file .sh, file dau tien: chao.sh
7 binh phuong = 49
```

**Vì sao phải có `./`:** shell chỉ tìm lệnh trong các thư mục ghi ở `PATH`, mà thư mục đang đứng không có trong đó. Gõ thiếu `./` thì:

```text
chao.sh: command not found
```

```nho
./script.sh tham-số → chạy script ở thư mục đang đứng; cần quyền x và shebang
```

## 5. `./chao.sh`

Chạy lại script, lần này không truyền tham số nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `./chao.sh` | Chạy script ở thư mục đang đứng, không có tham số | [MR9](/bai/bash-script-dau-tien) |

**Kết quả:**

```text
Xin chao ban, script nhan 0 tham so
Tong = 16
Lon hon 10
Co 1 file .sh, file dau tien: chao.sh
7 binh phuong = 49
```

Không có `$1` nên `${1:-ban}` dùng giá trị mặc định `ban`, và `$#` là `0`. Các dòng còn lại không phụ thuộc tham số nên giống lệnh 4.

## 6. `bash -n chao.sh && echo "Cu phap dung"`

Kiểm tra script có viết sai cú pháp không, **không chạy** script.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `bash` | Shell bash, đọc và chạy script | [MR9](/bai/bash-script-dau-tien) |
| `-n` | Chỉ đọc và kiểm tra cú pháp, không chạy lệnh nào (**n**o exec) | [MR14](/bai/bash-thuc-hanh-va-go-loi) |
| `chao.sh` | Script cần kiểm tra | |
| `&&` | `bash -n` không thấy lỗi (thành công) thì mới chạy lệnh sau | [Bài 7](/bai/terminal-va-cu-phap) |
| `echo "Cu phap dung"` | In thông báo cú pháp đúng | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

**Kết quả:**

```text
Cu phap dung
```

**Khi có lỗi:** thử một script quên `fi`:

```bash
printf 'if true; then\n  echo hi\n' > bad.sh
bash -n bad.sh
```

```text
bad.sh: line 3: syntax error: unexpected end of file
```

`bash -n` báo lỗi và trả mã thoát khác 0, nên phần sau `&&` không chạy. "Unexpected end of file" thường là thiếu `fi`, `done` hay dấu đóng ngoặc.

```nho
bash -n script → kiểm tra cú pháp, không chạy
```

## 7. `bash -x chao.sh An 2>&1 | head -4`

Chạy script ở chế độ gỡ lỗi: in từng lệnh trước khi chạy, xem 4 dòng đầu.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `bash` | Shell bash | [MR9](/bai/bash-script-dau-tien) |
| `-x` | Chạy script và in mỗi lệnh (đã thay giá trị biến) trước khi chạy, đầu dòng có dấu `+` | [MR14](/bai/bash-thuc-hanh-va-go-loi) |
| `chao.sh` | Script cần chạy | |
| `An` | Tham số thứ nhất cho script | [MR10](/bai/bash-tinh-toan-tham-so) |
| `2>&1` | Đưa đường lỗi (2) vào cùng chỗ với đường kết quả (1). Các dòng `+` của `-x` đi đường lỗi, nên cần dòng này thì `head` mới nhận được chúng | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `\|` | Đưa tất cả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-4` | Chỉ 4 dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
+ ten=An
+ echo 'Xin chao An, script nhan 1 tham so'
Xin chao An, script nhan 1 tham so
+ tong=0
```

**Đọc kết quả:**

```minhhoa
+ ten=An
  └─ lệnh sắp chạy; ${1:-ban} đã thành An
+ echo 'Xin chao An, script nhan 1 tham so'
  └─ lệnh sắp chạy; biến đã được thay bằng giá trị
Xin chao An, script nhan 1 tham so
  └─ kết quả thật của echo (không có dấu +)
+ tong=0
  └─ lệnh tiếp theo
```

Bỏ `| head -4` để xem hết: thấy rõ vòng `for` chạy 3 lần, `tong` lần lượt là `3`, `8`, `16`. Đây là cách nhanh nhất để biết script chạy sai ở dòng nào.

**Thiếu `2>&1`** thì các dòng `+` không đi qua `|`, nên `head -4` chỉ đếm các dòng kết quả, còn các dòng `+` vẫn tràn ra màn hình.

```nho
bash -x script → chạy và in từng lệnh (dấu +) để gỡ lỗi
2>&1           → gộp đường lỗi vào đường kết quả, để | nhận cả hai
```

## 8. `echo $PATH`

Xem các thư mục shell tìm lệnh.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `$PATH` | Biến chứa danh sách thư mục, ngăn bằng dấu `:`. Gõ một lệnh, shell tìm file chạy trong các thư mục này, theo thứ tự | [Bài 17](/bai/whereis-va-which), [MR8](/bai/moi-truong-shell) |

**Kết quả** (ví dụ; máy bạn có thể có thêm thư mục):

```text
/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin
```

`~/thuchanh/tomtat9` không có trong danh sách, vì vậy lệnh 4 phải gõ `./chao.sh`. Muốn gõ `chao.sh` ở đâu cũng chạy thì chép script vào một thư mục trong `PATH`, ví dụ `~/.local/bin` hoặc `/usr/local/bin` ([MR8](/bai/moi-truong-shell)).

```nho
$PATH → shell tìm lệnh trong những thư mục nào
```

## Tóm tắt chặng

| Viết | Nghĩa |
|---|---|
| `#!/bin/bash` | Dòng đầu script: chạy bằng bash |
| `ten=giá-trị`, `$ten` | Gán biến (không dấu cách quanh `=`), lấy giá trị |
| `$1`, `$#`, `${1:-mặc-định}` | Tham số 1, số tham số, giá trị mặc định |
| `$(( a + b ))`, `(( a > b ))` | Tính toán; so sánh số |
| `for x in ...; do ... done` | Vòng lặp |
| `if ...; then ... else ... fi` | Điều kiện |
| `mang=(a b c)`, `${mang[0]}`, `${#mang[@]}` | Mảng, phần tử đầu, số phần tử |
| `ham() { ...; }`, `$(ham 7)` | Hàm, lấy kết quả của hàm |
| `chmod +x`, `./script.sh` | Cho chạy, chạy script |
| `bash -n`, `bash -x` | Kiểm tra cú pháp; chạy và in từng lệnh |

## Học kỹ hay biết qua

| Mức | Nội dung | Vì sao |
|---|---|---|
| Học kỹ, dùng nhiều | Biến, `$1`, `${1:-mặc-định}`, `if`, `for`, `$( )`, shebang, `chmod +x`, `./` | Script nhỏ để tự động hoá (sao lưu, kiểm tra dịch vụ) dùng các thứ này là đủ |
| Học kỹ | `bash -x`, `bash -n` | Script chạy sai thì đây là cách nhanh nhất để tìm dòng lỗi |
| Biết là đủ | Mảng, hàm | Dùng khi script dài; script ngắn ít cần tới |
