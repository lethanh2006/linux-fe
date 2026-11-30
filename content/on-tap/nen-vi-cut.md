## 1. `mkdir -p ~/thuchanh/tomtat4/du-an`

Tạo thư mục `du-an`; các lệnh sau sẽ nén thư mục này. Thành công thì lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Tạo thư mục (**m**a**k**e **dir**ectory) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-p` | Tạo luôn các thư mục cha còn thiếu (`thuchanh`, `tomtat4`); đã có thì không báo lỗi (**p**arents) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~/thuchanh/tomtat4/du-an` | Thư mục cần tạo, tính từ thư mục nhà (`~`) | [Bài 6](/bai/cay-thu-muc), [Bài 9](/bai/pwd-va-cd) |

## 2. `cd ~/thuchanh/tomtat4`

Đi vào thư mục làm việc. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Đổi thư mục đang đứng (**c**hange **d**irectory) | [Bài 9](/bai/pwd-va-cd) |
| `~/thuchanh/tomtat4` | Thư mục cần vào | [Bài 9](/bai/pwd-va-cd) |

Cây thư mục lúc này:

```minhhoa
~/thuchanh/tomtat4/     ← đang đứng ở đây
└── du-an/              (đang rỗng)
```

## 3. `seq 1 1000 > du-an/so.txt`

Tạo file `so.txt` chứa các số từ 1 tới 1000, mỗi số một dòng, để có thứ mà nén. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `seq` | In dãy số, mỗi số một dòng (**seq**uence) | [Bài 18](/bai/nen-va-luu-tru), [MR12](/bai/bash-vong-lap) |
| `1` | Số bắt đầu | [Bài 18](/bai/nen-va-luu-tru) |
| `1000` | Số kết thúc | [Bài 18](/bai/nen-va-luu-tru) |
| `>` | Ghi vào file thay vì in ra màn hình | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `du-an/so.txt` | File nhận 1000 dòng, nằm trong thư mục `du-an` | |

**`seq` in ra gì:** thử với dãy ngắn, không có `>` nên in thẳng ra màn hình:

```bash
seq 1 5
```

```text
1
2
3
4
5
```

**Kiểm tra file vừa tạo:** `head -3 du-an/so.txt` in `1`, `2`, `3`; `wc -l du-an/so.txt` in `1000 du-an/so.txt` ([Bài 12](/bai/xem-noi-dung-file)).

```nho
seq 1 N → in các số từ 1 tới N
```

## 4. `tar -czvf du-an.tar.gz du-an`

Gom thư mục `du-an` thành một file và nén lại.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tar` | Gom nhiều file, cả thư mục, thành một file (gói tar); nén luôn nếu muốn | [Bài 18](/bai/nen-va-luu-tru) |
| `-czvf` | Bốn tuỳ chọn viết gộp: `-c`, `-z`, `-v`, `-f` | [Bài 18](/bai/nen-va-luu-tru) |
| `-c` | Tạo gói mới (**c**reate) | [Bài 18](/bai/nen-va-luu-tru) |
| `-z` | Nén bằng gzip, nên tên gói có đuôi `.gz` | [Bài 18](/bai/nen-va-luu-tru) |
| `-v` | In tên từng file đang xử lý (**v**erbose) | [Bài 18](/bai/nen-va-luu-tru) |
| `-f` | Tên file gói ghi ngay sau (**f**ile). Vì vậy `f` phải đứng cuối cụm tuỳ chọn | [Bài 18](/bai/nen-va-luu-tru) |
| `du-an.tar.gz` | Tên gói tạo ra: `.tar` là gói, `.gz` là đã nén | [Bài 18](/bai/nen-va-luu-tru) |
| `du-an` | Thư mục cần gom | |

**Kết quả** (do có `-v`):

```text
du-an/
du-an/so.txt
```

**Gom và nén là hai việc:**

```minhhoa
du-an/ (thư mục + so.txt)
   │  tar: gom lại thành một file, như xếp đồ vào một thùng
   ▼
du-an.tar
   │  -z (gzip): nén cho nhỏ lại, như hút chân không cái thùng
   ▼
du-an.tar.gz
```

`tar -czvf` làm cả hai việc trong một lệnh.

**Đặt `f` cuối cụm:** `f` lấy chữ ngay sau nó làm tên gói. Viết sai thành `tar -cfzv du-an.tar.gz du-an` thì `tar` lấy `zv` làm tên gói và tạo ra một file tên `zv`. Còn `du-an.tar.gz` bị coi là file cần gom, mà file đó chưa có nên `tar` báo lỗi:

```text
tar: du-an.tar.gz: Cannot stat: No such file or directory
tar: Exiting with failure status due to previous errors
```

```nho
tar -czvf gói.tar.gz thư-mục → gom và nén
f luôn đứng cuối cụm, ngay trước tên gói
```

## 5. `tar -tzvf du-an.tar.gz`

Xem trong gói có gì mà không giải nén.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tar` | Làm việc với gói tar | [Bài 18](/bai/nen-va-luu-tru) |
| `-tzvf` | Bốn tuỳ chọn viết gộp: `-t`, `-z`, `-v`, `-f` | [Bài 18](/bai/nen-va-luu-tru) |
| `-t` | Liệt kê các file trong gói, không bung ra (lis**t**) | [Bài 18](/bai/nen-va-luu-tru) |
| `-z` | Gói được nén bằng gzip | [Bài 18](/bai/nen-va-luu-tru) |
| `-v` | In chi tiết từng file | [Bài 18](/bai/nen-va-luu-tru) |
| `-f` | Tên gói ghi ngay sau | [Bài 18](/bai/nen-va-luu-tru) |
| `du-an.tar.gz` | Gói cần xem | |

**Kết quả** (ngày giờ là lúc bạn tạo gói):

```text
drwxr-xr-x hocvien/hocvien   0 2026-11-30 21:15 du-an/
-rw-r--r-- hocvien/hocvien 3893 2026-11-30 21:15 du-an/so.txt
```

**Đọc một dòng:**

```minhhoa
-rw-r--r--  hocvien/hocvien  3893  2026-11-30 21:15  du-an/so.txt
│           │                │     │                 └─ tên trong gói
│           │                │     └─ ngày giờ sửa
│           │                └─ số byte
│           └─ chủ/nhóm
└─ loại file, quyền
```

`-t` luôn nên chạy trước khi giải nén một gói lạ, để biết nó sẽ bung ra những gì, vào đâu.

```nho
tar -tzvf gói.tar.gz → xem trong gói có gì, không bung
```

## 6. `mkdir khoi-phuc`

Tạo thư mục để giải nén vào. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Tạo thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `khoi-phuc` | Thư mục mới, nằm trong thư mục đang đứng. Phải có sẵn trước khi dùng `tar -C` ở lệnh sau | [Bài 18](/bai/nen-va-luu-tru) |

## 7. `tar -xzvf du-an.tar.gz -C khoi-phuc`

Giải nén gói vào thư mục `khoi-phuc`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tar` | Làm việc với gói tar | [Bài 18](/bai/nen-va-luu-tru) |
| `-xzvf` | Bốn tuỳ chọn viết gộp: `-x`, `-z`, `-v`, `-f` | [Bài 18](/bai/nen-va-luu-tru) |
| `-x` | Giải nén, bung gói ra (e**x**tract) | [Bài 18](/bai/nen-va-luu-tru) |
| `-z` | Gói được nén bằng gzip | [Bài 18](/bai/nen-va-luu-tru) |
| `-v` | In tên từng file được bung ra | [Bài 18](/bai/nen-va-luu-tru) |
| `-f` | Tên gói ghi ngay sau | [Bài 18](/bai/nen-va-luu-tru) |
| `du-an.tar.gz` | Gói cần giải nén | |
| `-C` | Bung vào thư mục ghi ngay sau, thay vì thư mục đang đứng | [Bài 18](/bai/nen-va-luu-tru) |
| `khoi-phuc` | Thư mục nhận file | |

**Kết quả:**

```text
du-an/
du-an/so.txt
```

**Ba lệnh `tar` chỉ khác chữ đầu:**

| Lệnh | Chữ đầu | Làm gì |
|---|---|---|
| `tar -czvf gói.tar.gz thư-mục` | `c` (create) | Tạo gói |
| `tar -tzvf gói.tar.gz` | `t` (list) | Xem trong gói |
| `tar -xzvf gói.tar.gz` | `x` (extract) | Bung gói |

**Thư mục sau `-C` phải có sẵn**, không thì `tar` báo lỗi:

```text
tar: khongco: Cannot open: No such file or directory
tar: Error is not recoverable: exiting now
```

```nho
tar -xzvf gói.tar.gz -C nơi → bung vào thư mục khác (phải có sẵn)
c tạo, t xem, x bung
```

## 8. `ls khoi-phuc/du-an`

Kiểm tra file đã bung ra.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `khoi-phuc/du-an` | Thư mục `du-an` vừa bung ra bên trong `khoi-phuc` | |

**Kết quả:**

```text
so.txt
```

Gói chứa cả thư mục `du-an/`, nên bung ra được `khoi-phuc/du-an/so.txt`, không phải `khoi-phuc/so.txt`.

```nho
gói chứa cả thư mục → bung ra vẫn có thư mục đó
```

## 9. `gzip -c du-an/so.txt > so.txt.gz`

Nén riêng file `so.txt` thành `so.txt.gz`, vẫn giữ file gốc. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `gzip` | Nén từng file thành file `.gz` | [Bài 18](/bai/nen-va-luu-tru) |
| `-c` | Ghi kết quả nén ra màn hình và giữ nguyên file gốc | [Bài 18](/bai/nen-va-luu-tru) |
| `du-an/so.txt` | File cần nén | |
| `>` | Hứng kết quả nén vào file thay vì để nó in ra màn hình | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `so.txt.gz` | File nén tạo ra | |

**Có và không có `-c`:**

| Lệnh | Sau khi chạy |
|---|---|
| `gzip du-an/so.txt` | `so.txt` biến mất, thay bằng `du-an/so.txt.gz` |
| `gzip -c du-an/so.txt > so.txt.gz` | `du-an/so.txt` còn nguyên, có thêm `so.txt.gz` |

```minhhoa
gzip -c du-an/so.txt ──(dữ liệu đã nén)──> > ──> so.txt.gz
```

```nho
gzip file             → nén, file gốc mất
gzip -c file > file.gz → nén, giữ file gốc
```

## 10. `ls -lh du-an/so.txt so.txt.gz`

So kích thước file gốc và file nén.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-lh` | Hai tuỳ chọn viết gộp: `-l` và `-h` | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-l` | Dạng dài, có cột kích thước (**l**ong) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-h` | Kích thước dễ đọc: K, M, G (**h**uman) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `du-an/so.txt` | File gốc | |
| `so.txt.gz` | File nén | |

**Kết quả** (ngày giờ sẽ khác):

```text
-rw-r--r-- 1 hocvien hocvien 3.9K Nov 30 21:15 du-an/so.txt
-rw-r--r-- 1 hocvien hocvien 1.9K Nov 30 21:15 so.txt.gz
```

File nén `1.9K` nhỏ hơn một nửa file gốc `3.9K`. Chữ số lặp lại nhiều nên nén được nhiều. Bỏ `-h` thì cột này là số byte, ví dụ `3893`.

```nho
ls -lh → xem kích thước dễ đọc (K, M, G)
```

## 11. `cut -d : -f 1,7 /etc/passwd | head -3`

Lấy tên tài khoản và shell đăng nhập của 3 tài khoản đầu tiên.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cut` | Cắt lấy một phần của mỗi dòng: vài ký tự hoặc vài cột | [Bài 21](/bai/lenh-cut) |
| `-d` | Ký tự ngăn cách các cột, ghi ngay sau (**d**elimiter) | [Bài 21](/bai/lenh-cut) |
| `:` | Dấu hai chấm. Các cột trong `/etc/passwd` ngăn bởi dấu này | [Bài 21](/bai/lenh-cut) |
| `-f` | Lấy các cột ghi ngay sau (**f**ield) | [Bài 21](/bai/lenh-cut) |
| `1,7` | Cột 1 (tên tài khoản) và cột 7 (shell đăng nhập) | [Bài 21](/bai/lenh-cut), [Bài 26](/bai/quan-tri-nguoi-dung) |
| `/etc/passwd` | File danh sách tài khoản, mỗi dòng một tài khoản, 7 cột | [Bài 21](/bai/lenh-cut), [Bài 26](/bai/quan-tri-nguoi-dung) |
| `\|` | Đưa kết quả của `cut` sang cho `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-3` | Chỉ 3 dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
root:/bin/bash
daemon:/usr/sbin/nologin
bin:/usr/sbin/nologin
```

**Một dòng của `/etc/passwd` có 7 cột** (học kỹ ở [Bài 26](/bai/quan-tri-nguoi-dung)):

```minhhoa
root : x : 0 : 0 : root : /root : /bin/bash
 1     2   3   4    5      6        7
 │                                  └─ shell đăng nhập
 └─ tên tài khoản
```

`cut -d : -f 1,7` giữ cột 1 và cột 7, nối lại bằng chính dấu `:`. `/usr/sbin/nologin` nghĩa là tài khoản đó không đăng nhập được: đó là tài khoản hệ thống, dùng để chạy dịch vụ.

**Đường đi của dữ liệu:**

```minhhoa
/etc/passwd
   │  mọi dòng, mỗi dòng 7 cột
   ▼
cut -d : -f 1,7      giữ cột 1 và cột 7
   │  mọi dòng, mỗi dòng còn 2 cột
   ▼  (đi qua dấu |)
head -3              chỉ lấy 3 dòng đầu
   │
   ▼
màn hình
```

```nho
cut -d : -f 1,7 file → lấy cột 1 và 7, cột ngăn bằng dấu :
```

## 12. `printf 'An\tCNTT1\nBinh\tKTPM2\n' | cut -f 2`

Tạo hai dòng có hai cột ngăn bởi Tab, rồi lấy cột 2.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `printf` | In chữ theo mẫu, hiểu `\t` và `\n` | [Bài 13](/bai/chuyen-huong-va-pipe), [MR9](/bai/bash-script-dau-tien) |
| `'An\tCNTT1\nBinh\tKTPM2\n'` | Hai dòng, mỗi dòng hai cột: tên và lớp. Nháy đơn giữ nguyên các ký tự bên trong | [Bài 7](/bai/terminal-va-cu-phap) |
| `\t` | Ký tự Tab, dùng làm chỗ ngăn cột | [Bài 21](/bai/lenh-cut) |
| `\n` | Xuống dòng | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `\|` | Đưa hai dòng sang cho `cut` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `cut` | Cắt lấy một phần của mỗi dòng | [Bài 21](/bai/lenh-cut) |
| `-f` | Lấy cột số mấy (**f**ield) | [Bài 21](/bai/lenh-cut) |
| `2` | Cột 2 | [Bài 21](/bai/lenh-cut) |

**Kết quả:**

```text
CNTT1
KTPM2
```

**`printf` tạo ra gì:** chạy riêng `printf` (không có `| cut`):

```text
An	CNTT1
Binh	KTPM2
```

```minhhoa
An   [Tab]  CNTT1
Binh [Tab]  KTPM2
└ cột 1     └ cột 2   ← cut -f 2 lấy cột này
```

**Không có `-d`** thì `cut` coi Tab là chỗ ngăn cột, nên lệnh này không cần `-d`. Với `/etc/passwd` ở lệnh 11, cột ngăn bằng `:` nên phải ghi `-d :`. Đổi thành `cut -f 1` thì ra `An` và `Binh`.

```nho
cut -f 2 → lấy cột 2; không ghi -d thì cột ngăn bằng Tab
```

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `seq 1 N` | In các số từ 1 tới N |
| `tar -czvf gói.tar.gz thư-mục` | Gom và nén |
| `tar -tzvf gói.tar.gz` | Xem trong gói có gì |
| `tar -xzvf gói.tar.gz -C nơi` | Bung gói vào thư mục `nơi` (phải có sẵn) |
| `gzip -c file > file.gz` | Nén một file, giữ file gốc |
| `ls -lh` | Xem kích thước dễ đọc |
| `cut -d X -f 1,3 file` | Lấy cột 1 và 3, cột ngăn bằng ký tự X |
| `cut -f 2` | Lấy cột 2, cột ngăn bằng Tab |

**Các chữ trong cụm tuỳ chọn của `tar`:**

| Chữ | Nghĩa |
|---|---|
| `c` | Tạo gói (**c**reate) |
| `t` | Xem trong gói (lis**t**) |
| `x` | Bung gói (e**x**tract) |
| `z` | Dùng gzip (`.gz`) |
| `v` | In tên từng file |
| `f` | Tên gói ghi ngay sau; đặt cuối cụm |
| `C` (viết hoa, tách riêng) | Bung vào thư mục khác |

Tập trình soạn thảo `vi` của chặng này xem ở [Bài 19](/bai/trinh-soan-thao-vi) và [Bài 20](/bai/thuc-hanh-vi).

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng nhiều | `tar -czvf`, `tar -tzvf`, `tar -xzvf ... -C` | Sao lưu, chuyển cả thư mục sang máy khác, bung mã nguồn tải về đều dùng `tar` |
| Học kỹ | `cut -d ... -f ...` | Lấy đúng cột cần thiết từ file cấu hình, file log |
| Biết là đủ | `gzip` riêng lẻ, `seq` | `tar -z` đã gọi gzip giúp bạn; `seq` chủ yếu để tạo dữ liệu thử |
