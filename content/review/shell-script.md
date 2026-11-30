## [Mở rộng 8. Môi trường shell](/bai/moi-truong-shell)

| Lệnh, file | Làm gì |
|---|---|
| `env`, `echo $HOME` | Xem biến môi trường |
| `echo $PATH` | Các thư mục shell tìm chương trình, cách nhau bằng `:` |
| `export PATH="$HOME/bin:$PATH"` | Thêm thư mục vào PATH |
| `TEN=gia-tri`, rồi `export TEN` | Tạo biến, rồi đưa vào môi trường cho chương trình con |
| `alias ll='ls -alF'` / `unalias ll` | Tạo / xoá tên tắt |
| `source ~/.bashrc` | Áp dụng `.bashrc` ngay, không cần mở terminal mới |
| `~/.bashrc`, `~/.profile` | Cấu hình cho riêng mình |
| `/etc/profile.d/*.sh` | Cấu hình cho mọi người dùng |
| `/etc/skel/` | Mẫu chép cho tài khoản mới |

Đăng nhập (qua SSH, màn hình chữ) là login shell: đọc `/etc/profile` rồi `~/.profile`, và `~/.profile` gọi tiếp `~/.bashrc`. Mở thêm terminal trên desktop chỉ đọc `~/.bashrc`.

## [Mở rộng 9. Script Bash đầu tiên](/bai/bash-script-dau-tien)

| Cách viết | Làm gì |
|---|---|
| `#!/bin/bash` | Dòng đầu script: chạy bằng bash |
| `chmod +x s.sh` / `./s.sh` | Cho phép chạy / chạy script |
| `# ...` | Chú thích |
| `echo "..."`, `printf "%s\n" "..."` | In ra |
| `echo "lỗi" >&2` | In vào luồng lỗi |
| `read -p "Tên: " ten` | Hỏi người dùng, lưu vào biến `ten`. Thêm `-s` để ẩn khi gõ mật khẩu |
| `while read dong; do ...; done < file` | Đọc file từng dòng |
| `exit 0` / `exit 1` | Kết thúc: thành công / lỗi |

## [Mở rộng 10. Tính toán và tham số](/bai/bash-tinh-toan-tham-so)

| Cách viết | Làm gì |
|---|---|
| `$((a + b))`, `$((a % b))`, `$((a ** 2))` | Tính số nguyên: cộng, chia lấy dư, luỹ thừa |
| `((i++))`, `((i += 5))` | Tăng biến |
| `echo "scale=2; $a / $b" \| bc` | Tính số thực (bash chỉ tính số nguyên: `$((7 / 2))` ra `3`) |
| `$1`, `$2`, `${10}` | Tham số thứ 1, 2, 10 |
| `$#` / `"$@"` | Số tham số / tất cả tham số |
| `$0` | Tên script |
| `shift` | Bỏ tham số đầu, các tham số sau dịch lên |
| `${1:-mặc định}` | Dùng giá trị mặc định khi không có tham số |

## [Mở rộng 11. Câu lệnh điều kiện](/bai/bash-dieu-kien)

| Cách viết | Làm gì |
|---|---|
| `if ...; then ...; elif ...; then ...; else ...; fi` | Cấu trúc if |
| `(( a > b ))`, `[ "$a" -gt "$b" ]` | So sánh số (`-eq`, `-ne`, `-lt`, `-le`, `-gt`, `-ge`) |
| `[[ $a == "$b" ]]`, `[ "$a" = "$b" ]` | So sánh chuỗi |
| `-z "$s"` / `-n "$s"` | Chuỗi rỗng / không rỗng |
| `-f` / `-d` / `-e` | Là file / là thư mục / có tồn tại |
| `[[ $f == *.log ]]`, `[[ $x =~ ^[0-9]+$ ]]` | Khớp mẫu, khớp regex |
| `if grep -q mẫu file; then` | Dùng kết quả một lệnh làm điều kiện |
| `case "$x" in a) ...;; *) ...;; esac` | Chọn theo nhiều trường hợp |
| `đk && lệnh`, `đk \|\| { echo lỗi; exit 1; }` | Viết gọn |

`if` dựa vào mã thoát của lệnh: `0` là đúng, khác `0` là sai. Luôn đặt biến trong nháy kép (`"$a"`) để biến rỗng hay có dấu cách không làm hỏng câu lệnh.

## [Mở rộng 12. Vòng lặp](/bai/bash-vong-lap)

| Cách viết | Làm gì |
|---|---|
| `for x in a b c; do ...; done` | Lặp qua danh sách |
| `for i in {1..10}`, `for ((i=0; i<n; i++))` | Lặp qua khoảng số |
| `for f in *.log; do [ -e "$f" ] \|\| continue; ...; done` | Lặp qua file, bỏ qua khi không có file nào khớp |
| `while đk; do ...; done` / `until đk; do ...; done` | Lặp khi còn đúng / lặp đến khi đúng |
| `while true; do ...; done` | Lặp mãi |
| `continue` / `break` | Bỏ qua lượt này / thoát vòng lặp |
| `while IFS= read -r dong; do ...; done < file` | Đọc file từng dòng |
| `while read ...; do ...; done < <(lệnh)` | Đọc kết quả của lệnh từng dòng |

## [Mở rộng 13. Mảng và hàm](/bai/bash-mang-va-ham)

| Cách viết | Làm gì |
|---|---|
| `a=(x y z)` / `a+=(w)` | Tạo mảng / thêm phần tử |
| `${a[0]}` / `"${a[@]}"` / `${#a[@]}` | Một phần tử / tất cả / số phần tử |
| `mapfile -t a < file` | Đọc file vào mảng, mỗi dòng một phần tử |
| `declare -A m; m[key]=val` | Mảng kết hợp, khoá là chuỗi. `"${!m[@]}"` là danh sách khoá |
| `${p##*/}` / `${p%/*}` / `${p##*.}` | Tên file / thư mục chứa / đuôi file của đường dẫn `p` |
| `${s%.txt}` / `${s//cũ/mới}` | Bỏ đuôi / thay chuỗi |
| `ten() { ...; }` / `ten tham-số` | Định nghĩa / gọi hàm. Trong hàm, tham số là `$1`, `$2` |
| `local x=...` | Biến chỉ dùng trong hàm |
| `echo` rồi `kq=$(ten ...)` / `return 0` hoặc `1` | Trả dữ liệu / trả trạng thái đúng sai |

## [Mở rộng 14. Bài tập tổng hợp và gỡ lỗi](/bai/bash-thuc-hanh-va-go-loi)

Ba bài tập theo video TITV 52–54: kiểm tra số nguyên tố, tìm min của mảng, đọc dữ liệu từ file rồi sắp xếp và ghi ra file. Gỡ lỗi theo video 55:

| Lệnh | Làm gì |
|---|---|
| `bash -n script.sh` | Kiểm tra cú pháp, không chạy |
| `bash -x script.sh`, hoặc `set -x` … `set +x` | In từng lệnh trước khi chạy |
| `PS4='+ dòng ${LINENO}: '` | Thêm số dòng vào phần in của `-x` |
| `set -euo pipefail` | Dừng ngay khi có lệnh lỗi, khi dùng biến chưa gán, khi một lệnh trong pipe lỗi |
| `lệnh \|\| true` | Cho phép riêng lệnh này lỗi |
| `trap 'rm -f "$tmp"' EXIT` | Dọn dẹp khi script thoát |
| `shellcheck script.sh` | Soát các lỗi hay gặp (cài bằng `sudo apt install shellcheck`) |

## Thử nhanh

Chép cả khối vào terminal: khối này tạo script `chao.sh` dùng tham số, vòng lặp, điều kiện, mảng, hàm, rồi chạy và gỡ lỗi nó.

```bash
mkdir -p ~/thuchanh/tomtat9 && cd ~/thuchanh/tomtat9
cat > chao.sh <<'EOF'
#!/bin/bash
ten=${1:-ban}
echo "Xin chao $ten, script nhan $# tham so"
tong=0
for so in 3 5 8; do
  tong=$((tong + so))
done
echo "Tong = $tong"
if (( tong > 10 )); then
  echo "Lon hon 10"
else
  echo "Khong lon hon 10"
fi
cacfile=(*.sh)
echo "Co ${#cacfile[@]} file .sh, file dau tien: ${cacfile[0]}"
binh_phuong() { echo $(( $1 * $1 )); }
echo "7 binh phuong = $(binh_phuong 7)"
EOF
chmod +x chao.sh
./chao.sh An
./chao.sh
bash -n chao.sh && echo "Cu phap dung"
bash -x chao.sh An 2>&1 | head -4
echo $PATH
```

Bạn sẽ thấy:

- `./chao.sh An` in `Xin chao An, script nhan 1 tham so`, `Tong = 16`, `Lon hon 10`, `Co 1 file .sh, file dau tien: chao.sh`, `7 binh phuong = 49`.
- `./chao.sh` không có tham số thì dùng giá trị mặc định: `Xin chao ban, script nhan 0 tham so`.
- `bash -x` in các dòng bắt đầu bằng `+`, ví dụ `+ ten=An`: lệnh nào sắp chạy, với giá trị thật của biến.
