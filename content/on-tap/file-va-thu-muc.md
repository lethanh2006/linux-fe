## 1. `mkdir -p ~/thuchanh/tomtat2/documents ~/thuchanh/tomtat2/backup`

Tạo hai thư mục `documents` và `backup` bên trong `~/thuchanh/tomtat2`. Thành công thì lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mkdir` | Lệnh tạo thư mục (**m**a**k**e **dir**ectory) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-p` | Tạo luôn các thư mục cha còn thiếu (`thuchanh`, `tomtat2`); thư mục đã có thì không báo lỗi (**p**arents) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `~/thuchanh/tomtat2/documents` | Thư mục thứ nhất cần tạo: từ thư mục nhà (`~`) vào `thuchanh`, rồi `tomtat2`, rồi `documents` | [Bài 6](/bai/cay-thu-muc), [Bài 9](/bai/pwd-va-cd) |
| `~/thuchanh/tomtat2/backup` | Thư mục thứ hai. Một lệnh nhận được nhiều đối số, `mkdir` tạo lần lượt từng cái | [Bài 7](/bai/terminal-va-cu-phap), [Bài 10](/bai/quan-ly-file-thu-muc) |

**Kết quả** là cây thư mục:

```minhhoa
~/thuchanh/
└── tomtat2/          ← -p tạo luôn nếu chưa có
    ├── documents/
    └── backup/
```

**Không có `-p`** thì gặp hai lỗi hay gặp:

| Trường hợp | `mkdir` báo |
|---|---|
| Thư mục cha chưa có | `No such file or directory` |
| Thư mục đã có rồi | `File exists` |

Có `-p` thì cả hai trường hợp đều không báo lỗi.

```nho
mkdir -p a/b/c → tạo cả chuỗi thư mục; có rồi thì không báo lỗi
```

## 2. `cd ~/thuchanh/tomtat2`

Đi vào thư mục vừa tạo. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cd` | Đổi thư mục đang đứng (**c**hange **d**irectory) | [Bài 9](/bai/pwd-va-cd) |
| `~/thuchanh/tomtat2` | Thư mục cần vào, tính từ thư mục nhà (`~`) | [Bài 9](/bai/pwd-va-cd) |

Từ đây, các đường dẫn không bắt đầu bằng `/` hay `~` được tính từ `~/thuchanh/tomtat2` (đường dẫn tương đối, [Bài 6](/bai/cay-thu-muc)). Ví dụ `documents/file1.txt` là `~/thuchanh/tomtat2/documents/file1.txt`.

```nho
đường dẫn không bắt đầu bằng / hay ~ → tính từ chỗ đang đứng
```

## 3. `touch documents/file1.txt documents/file2.txt documents/file12.txt documents/baocao.doc documents/baocao.docx`

Tạo 5 file rỗng trong thư mục `documents`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `touch` | Tạo file rỗng; file đã có thì chỉ cập nhật giờ sửa | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `documents/file1.txt` | File cần tạo, viết bằng đường dẫn tương đối: thư mục `documents` nằm trong thư mục đang đứng, bên trong là file `file1.txt` | [Bài 6](/bai/cay-thu-muc), [Bài 10](/bai/quan-ly-file-thu-muc) |
| `documents/file2.txt` | File thứ hai | |
| `documents/file12.txt` | File thứ ba. Tên có hai chữ số, để thử dấu `?` ở lệnh 4 | |
| `documents/baocao.doc` | File đuôi `.doc` | |
| `documents/baocao.docx` | File đuôi `.docx`, để thử mẫu `*.doc*` ở lệnh 6 | |

Xem lại bằng `ls documents`:

```text
baocao.doc
baocao.docx
file1.txt
file12.txt
file2.txt
```

`ls` xếp các tên theo thứ tự chữ cái. Trên máy bạn, thứ tự có thể hơi khác (ví dụ `file12.txt` đứng trước `file1.txt`), vì cách xếp còn tuỳ ngôn ngữ cài trên máy. Các kết quả khác trong trang cũng vậy.

```nho
touch file → tạo file rỗng
```

## 4. `ls documents/file?.txt`

Liệt kê các file có tên là `file`, rồi đúng một ký tự, rồi `.txt`.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `documents/file?.txt` | Mẫu tên file trong thư mục `documents`. Shell đổi mẫu thành danh sách các file khớp rồi mới đưa cho `ls` | [Bài 11](/bai/ky-tu-dai-dien) |
| `?` | Ký tự đại diện: đúng **một** ký tự bất kỳ | [Bài 11](/bai/ky-tu-dai-dien) |

**Kết quả:**

```text
documents/file1.txt
documents/file2.txt
```

**Vì sao:** so từng tên với mẫu `file?.txt`:

```minhhoa
file1.txt      file + 1 + .txt     ← khớp: "1" là một ký tự
file2.txt      file + 2 + .txt     ← khớp
file12.txt     file + 12 + .txt    ✗ "12" là hai ký tự
baocao.doc                         ✗ không bắt đầu bằng "file"
```

**Đổi `?` thành `*`** thì khớp cả `file12.txt`, vì `*` là chuỗi bất kỳ, dài bao nhiêu cũng được:

```bash
ls documents/file*.txt
```

```text
documents/file1.txt
documents/file12.txt
documents/file2.txt
```

```nho
? → đúng 1 ký tự bất kỳ
```

## 5. `cp documents/*.txt backup/`

Chép cả 3 file `.txt` sang thư mục `backup`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cp` | Chép file (**c**o**p**y). Viết nguồn trước, đích sau | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `documents/*.txt` | Mọi file trong `documents` có đuôi `.txt` | [Bài 11](/bai/ky-tu-dai-dien) |
| `*` | Ký tự đại diện: chuỗi bất kỳ, kể cả rỗng | [Bài 11](/bai/ky-tu-dai-dien) |
| `backup/` | Thư mục đích. Chép vào thì giữ nguyên tên file | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 11](/bai/ky-tu-dai-dien) |

**Shell đổi mẫu trước khi `cp` chạy.** Dùng `echo` để xem mẫu được đổi thành gì:

```bash
echo documents/*.txt
```

```text
documents/file1.txt documents/file12.txt documents/file2.txt
```

Nghĩa là lệnh thật sự chạy là:

```minhhoa
cp documents/file1.txt documents/file12.txt documents/file2.txt backup/
   └──────────────── 3 file nguồn ───────────────────────┘ └ đích ┘
```

Có nhiều file nguồn thì đích phải là một thư mục.

```nho
*  → chuỗi bất kỳ, kể cả rỗng
cp → chép, bản gốc còn
```

## 6. `mv documents/*.doc* backup/`

Chuyển cả `baocao.doc` lẫn `baocao.docx` sang `backup`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `mv` | Chuyển file sang chỗ khác (**m**o**v**e). Cũng dùng để đổi tên | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `documents/*.doc*` | Tên có `.doc`, trước và sau là gì cũng được. Khớp cả `baocao.doc` lẫn `baocao.docx` | [Bài 11](/bai/ky-tu-dai-dien) |
| `backup/` | Thư mục đích | [Bài 10](/bai/quan-ly-file-thu-muc) |

**Vì sao khớp cả `.docx`:** `*` ở cuối cho phép có thêm ký tự sau `.doc`, kể cả không có gì.

```minhhoa
baocao.doc      baocao + .doc + (không có gì)   ← khớp
baocao.docx     baocao + .doc + x               ← khớp
```

**`cp` khác `mv`:** sau lệnh 5, ba file `.txt` vẫn còn trong `documents` (chép thì bản gốc còn). Sau lệnh 6, hai file `.doc*` không còn trong `documents` (chuyển thì bản gốc đi mất). `ls documents` lúc này chỉ còn:

```text
file1.txt
file12.txt
file2.txt
```

```nho
mv → chuyển hoặc đổi tên, bản gốc mất
```

## 7. `tree`

Vẽ cây thư mục từ chỗ đang đứng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tree` | Vẽ cây thư mục. Ubuntu chưa cài sẵn, cài bằng `sudo apt install tree` | [Bài 6](/bai/cay-thu-muc) |

**Kết quả:**

```text
.
├── backup
│   ├── baocao.doc
│   ├── baocao.docx
│   ├── file1.txt
│   ├── file12.txt
│   └── file2.txt
└── documents
    ├── file1.txt
    ├── file12.txt
    └── file2.txt

3 directories, 8 files
```

**Đọc kết quả:** `.` ở đầu là thư mục đang đứng. `backup` có 5 file: 3 file `.txt` chép sang và 2 file `.doc*` chuyển sang. `documents` còn 3 file `.txt`. Dòng cuối đếm 3 thư mục (tính cả `.`) và 8 file.

```nho
tree → vẽ cây thư mục (phải cài thêm)
```

## 8. `echo "dong 1" > ghichu.txt`

Tạo file `ghichu.txt` có một dòng `dong 1`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ ra màn hình | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"dong 1"` | Chữ cần in. Để trong nháy kép thì `dong 1` (có dấu cách) là một đối số | [Bài 7](/bai/terminal-va-cu-phap) |
| `>` | Không in ra màn hình mà ghi vào file. Chưa có file thì tạo; có rồi thì **xoá nội dung cũ** | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 13](/bai/chuyen-huong-va-pipe) |
| `ghichu.txt` | File nhận chữ | |

**Hai nửa của lệnh:**

```minhhoa
echo "dong 1"          > ghichu.txt
└─ tạo ra chữ dong 1   └─ ghi chữ đó vào file, không in ra màn hình
```

```nho
> → ghi vào file, xoá nội dung cũ
```

## 9. `echo "dong 2" >> ghichu.txt`

Thêm dòng `dong 2` vào cuối `ghichu.txt`. Lệnh không in gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `echo` | In chữ ra màn hình | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `"dong 2"` | Chữ cần in | [Bài 7](/bai/terminal-va-cu-phap) |
| `>>` | Ghi thêm xuống cuối file, giữ nội dung cũ | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 13](/bai/chuyen-huong-va-pipe) |
| `ghichu.txt` | File nhận thêm dòng | |

**`>` khác `>>`:**

| Ký hiệu | File chưa có | File đã có nội dung |
|---|---|---|
| `>` | Tạo file mới | Xoá hết nội dung cũ, chỉ còn chữ mới |
| `>>` | Tạo file mới | Giữ nội dung cũ, thêm chữ mới xuống cuối |

Nếu lệnh 9 dùng `>` thay vì `>>`, file chỉ còn đúng một dòng `dong 2`.

```nho
>> → ghi thêm xuống cuối file
```

## 10. `cat ghichu.txt`

In nội dung file.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | In nội dung file ra màn hình | [Bài 10](/bai/quan-ly-file-thu-muc), [Bài 12](/bai/xem-noi-dung-file) |
| `ghichu.txt` | File cần xem | |

**Kết quả:**

```text
dong 1
dong 2
```

Dòng 1 do `>` tạo ở lệnh 8, dòng 2 do `>>` thêm ở lệnh 9.

```nho
cat file → in cả file
```

## 11. `tail -1 ghichu.txt`

In dòng cuối của file.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `tail` | In các dòng cuối của file, mặc định 10 dòng | [Bài 12](/bai/xem-noi-dung-file) |
| `-1` | Chỉ lấy 1 dòng cuối. Viết đầy đủ là `-n 1` | [Bài 12](/bai/xem-noi-dung-file) |
| `ghichu.txt` | File cần xem | |

**Kết quả:**

```text
dong 2
```

**Đổi `tail` thành `head`** thì lấy dòng đầu: `head -1 ghichu.txt` in `dong 1`. `tail` hay dùng để xem các dòng mới nhất của file nhật ký, vì dòng mới luôn được ghi xuống cuối.

```nho
tail -N file → N dòng cuối, hay dùng để xem log mới nhất
```

## 12. `du -sh .`

Xem cả thư mục đang đứng chiếm bao nhiêu chỗ trên đĩa.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `du` | Xem file, thư mục chiếm bao nhiêu chỗ trên đĩa (**d**isk **u**sage) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-sh` | Hai tuỳ chọn viết gộp: `-s` và `-h` | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-s` | Chỉ in một con số tổng, không in từng thư mục con (**s**ummary) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-h` | Đơn vị dễ đọc: K, M, G (**h**uman) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `.` | Thư mục đang đứng | [Bài 6](/bai/cay-thu-muc) |

**Kết quả** (ví dụ):

```text
16K	.
```

**Bỏ `-s`** thì `du` in thêm từng thư mục con, dòng cuối mới là tổng:

```bash
du -h .
```

```text
4.0K	./documents
4.0K	./backup
16K	.
```

Đĩa cấp chỗ theo từng khối 4 KB. Mỗi thư mục chiếm một khối; `ghichu.txt` dù chỉ có vài chữ cũng chiếm một khối; các file rỗng không chiếm khối nào. Ba thư mục (`.`, `documents`, `backup`) cộng `ghichu.txt` là 4 khối, tức `16K`.

```nho
du -sh thư-mục → thư mục nặng bao nhiêu
```

## 13. `rm -r backup`

Xoá thư mục `backup` cùng mọi file bên trong. Lệnh không in gì và không hỏi lại.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `rm` | Xoá (**r**e**m**ove). Xoá là mất luôn, không có thùng rác | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `-r` | Xoá cả thư mục và mọi thứ bên trong (**r**ecursive) | [Bài 10](/bai/quan-ly-file-thu-muc) |
| `backup` | Thư mục cần xoá | |

**Thiếu `-r`** thì `rm` không xoá thư mục:

```bash
rm backup
```

```text
rm: cannot remove 'backup': Is a directory
```

**Cẩn thận:** `rm -r` xoá hết không hỏi. Gõ `pwd` và `ls` để chắc đang xoá đúng chỗ trước khi chạy.

```nho
rm -r thư-mục → xoá cả thư mục; không có thùng rác, không hỏi lại
```

## 14. `ls`

Liệt kê thư mục đang đứng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ls` | Liệt kê file và thư mục. Không ghi đường dẫn thì liệt kê thư mục đang đứng | [Bài 10](/bai/quan-ly-file-thu-muc) |

**Kết quả:**

```text
documents
ghichu.txt
```

`backup` đã bị xoá ở lệnh 13.

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `mkdir -p a/b/c` | Tạo thư mục, tạo luôn thư mục cha còn thiếu |
| `touch file` | Tạo file rỗng |
| `cp nguồn đích` | Chép, bản gốc còn |
| `mv nguồn đích` | Chuyển hoặc đổi tên, bản gốc mất |
| `rm -r thư-mục` | Xoá thư mục cùng mọi thứ bên trong |
| `tree` | Vẽ cây thư mục |
| `cat file` | In cả file |
| `head -N`, `tail -N` | N dòng đầu, N dòng cuối |
| `du -sh thư-mục` | Tổng dung lượng thư mục |

**Ký tự đại diện và ghi file:**

| Ký hiệu | Nghĩa |
|---|---|
| `?` | Đúng một ký tự bất kỳ |
| `*` | Chuỗi bất kỳ, dài bao nhiêu cũng được, kể cả rỗng |
| `>` | Ghi vào file, xoá nội dung cũ |
| `>>` | Ghi thêm xuống cuối file |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng hằng ngày | `mkdir -p`, `cp`, `mv`, `rm -r`, `cat`, `tail`, `>`, `>>`, `*` | Tạo, chép, chuyển, xoá, xem file là việc làm hằng ngày trên máy chủ |
| Biết là đủ | `tree`, `?`, `du -sh` | `tree` phải cài thêm; `?` ít dùng hơn `*`; `du -sh` dùng khi cần tìm thư mục chiếm nhiều chỗ |
