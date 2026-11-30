## [Mở rộng 19. Lọc văn bản](/bai/loc-van-ban)

Các bộ lọc ghép với nhau bằng đường ống để xử lý log, file cấu hình, file CSV ngay trên máy chủ.

| Lệnh | Làm gì |
|---|---|
| `cut -d: -f1,3 file` | Lấy cột khi các cột ngăn bằng một ký tự |
| `awk '{print $1, $3}' file` | Lấy cột khi các cột cách nhau bằng khoảng trắng (một hay nhiều dấu cách đều được) |
| `sort -k5 -rn file` | Sắp theo cột 5, kiểu số, giảm dần |
| `sort \| uniq -c \| sort -rn` | Đếm số lần xuất hiện, nhiều nhất lên đầu |
| `tr a-z A-Z`, `tr -d '\r'` | Đổi chữ thường thành hoa / xoá một ký tự |
| `paste a.txt b.txt` | Ghép hai file theo cột |
| `sed -i.bak 's/cũ/mới/g' file` | Thay chữ ngay trong file, giữ bản cũ là `file.bak` |
| `awk '$4 >= 400' file` | In các dòng có cột 4 từ 400 trở lên |
| `awk '{s += $5} END {print s}' file` | Cộng tất cả giá trị ở cột 5 |

## [Mở rộng 20. Quyền đặc biệt](/bai/quyen-dac-biet)

| Bit | Số | Thấy ở | Tác dụng | Ví dụ | Đặt bằng |
|---|---|---|---|---|---|
| SUID | 4 | `rws` ở cụm chủ | Chương trình chạy bằng quyền của **chủ file** | `/usr/bin/passwd` (của root) sửa được `/etc/shadow` | `chmod u+s` |
| SGID | 2 | `rws` ở cụm nhóm | Trên thư mục: file tạo bên trong mang **nhóm của thư mục** | Thư mục làm việc chung của một nhóm | `chmod g+s` |
| Sticky | 1 | `t` ở cuối | Trong thư mục ai cũng ghi được, chỉ **chủ file** mới xoá được file của mình | `/tmp` (`drwxrwxrwt`) | `chmod +t` |

| Lệnh | Làm gì |
|---|---|
| `chmod 4755 file`, `chmod 2775 thư-mục`, `chmod 1777 thư-mục` | Đặt SUID, SGID, sticky bằng số (chữ số đầu là bit đặc biệt) |
| `find / -perm -4000 -type f 2>/dev/null` | Tìm các file SUID, để kiểm tra bảo mật |
| `setfacl -m u:tên:r file`, `getfacl file` | ACL: cấp quyền riêng cho từng người dùng. File có ACL hiện dấu `+` trong `ls -l` |

## [Mở rộng 21. Ngôn ngữ, bảng mã, múi giờ](/bai/ngon-ngu-mui-gio)

Locale quyết định ngôn ngữ thông báo, cách hiện ngày tháng, số, thứ tự sắp xếp và bảng mã ký tự. Dùng UTF-8 để tiếng Việt có dấu hiển thị đúng.

| Lệnh | Làm gì |
|---|---|
| `locale` / `locale -a` | Locale đang dùng / các locale đã có |
| `sudo locale-gen vi_VN.UTF-8` | Tạo locale tiếng Việt |
| `sudo localectl set-locale LANG=en_US.UTF-8` | Đổi locale của cả máy |
| `LC_ALL=C sort file` | Đặt locale cho riêng một lệnh |
| `LC_ALL` > `LC_*` > `LANG` | Thứ tự ưu tiên của các biến |
| `file -i file` | Xem bảng mã của file |
| `iconv -f CP1258 -t UTF-8 vao.txt -o ra.txt` | Đổi bảng mã |
| `iconv -f UTF-8 -t ASCII//TRANSLIT` | Bỏ dấu tiếng Việt |

Gõ tiếng Việt trên Ubuntu desktop (video TITV 36): `sudo apt install ibus-unikey`, đăng xuất rồi đăng nhập lại, vào **Settings → Keyboard → Input Sources** thêm **Vietnamese (Unikey)**, chuyển bàn phím bằng `Super + Space`.

## [Mở rộng 22. Giao diện đồ hoạ, máy in, mail](/bai/do-hoa-may-in-mail)

Ba mảng có trong chuẩn LPIC-1 nhưng ít gặp trên máy chủ, chỉ cần nắm khái niệm và vài lệnh:

| Mảng | Cần nhớ |
|---|---|
| Đồ hoạ | X11 (X server và X client, biến `DISPLAY`, `ssh -X`); Wayland là thế hệ thay X11; display manager (GDM, SDDM); môi trường desktop (GNOME, KDE, Xfce) |
| Trợ năng | Đọc màn hình Orca, kính lúp, bàn phím ảo, sticky keys, slow keys, bounce keys |
| In | CUPS (dịch vụ `cupsd`, cổng 631); `lp -d máy-in file` để in, `lpstat -p -o` xem máy in và hàng đợi, `cancel` huỷ lệnh in, `lpadmin` thêm máy in |
| Mail | MTA là chương trình gửi mail (Postfix, Exim, Sendmail); `mail -s "tiêu đề"` gửi thư, `mailq` xem hàng đợi, `/etc/aliases` rồi `newaliases` để chuyển thư, `~/.forward` chuyển thư của riêng mình |

## Thử nhanh

Chép cả khối vào terminal: tạo một file log nhỏ để lọc, rồi xem các quyền đặc biệt và locale.

```bash
mkdir -p ~/thuchanh/tomtat11 && cd ~/thuchanh/tomtat11
printf '%s\n' "192.168.1.5 GET /index.html 200 512" "10.0.0.7 GET /api 500 128" "192.168.1.5 GET /about 200 256" "10.0.0.9 POST /api 404 64" > access.log
awk '{print $1}' access.log | sort | uniq -c | sort -rn
awk '$4 >= 400' access.log
awk '{s += $5} END {print s}' access.log
sort -k5 -rn access.log | head -2
sed 's/GET/LAY/' access.log | head -2
echo "xin chao" | tr a-z A-Z
ls -l /usr/bin/passwd
ls -ld /tmp
mkdir chung && chmod g+s chung && ls -ld chung
locale | head -3
echo "Tiếng Việt có dấu" | iconv -f UTF-8 -t ASCII//TRANSLIT
```

Bạn sẽ thấy:

- Đếm IP: `2 192.168.1.5` đứng đầu. `awk '$4 >= 400'` in 2 dòng lỗi (500 và 404); tổng cột 5 là `960`.
- `sed` không có `-i` chỉ in kết quả ra màn hình, file gốc giữ nguyên.
- `/usr/bin/passwd` có chữ `s` ở cụm chủ (`-rwsr-xr-x`, SUID); `/tmp` có chữ `t` ở cuối (`drwxrwxrwt`, sticky); thư mục `chung` có chữ `s` ở cụm nhóm (`drwxr-sr-x`, SGID).
- Dòng cuối in `Tieng Viet co dau`.
