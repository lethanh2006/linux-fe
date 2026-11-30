## 1. `apt list --installed 2>/dev/null | wc -l`

Đếm xem máy đã cài bao nhiêu gói phần mềm.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `apt` | Trình quản lý gói của Ubuntu: cài, gỡ, nâng cấp, liệt kê phần mềm | [MR1](/bai/apt-va-dpkg) |
| `list` | Liệt kê gói | [MR1](/bai/apt-va-dpkg) |
| `--installed` | Chỉ liệt kê gói **đã cài**, không liệt kê mọi gói có trong kho | |
| `2>/dev/null` | Vứt thông báo lỗi, cảnh báo (đường số 2) vào "thùng rác" | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `\|` | Đưa danh sách sang cho `wc` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `wc` | Đếm dòng, từ, byte | [Bài 12](/bai/xem-noi-dung-file) |
| `-l` | Chỉ đếm số dòng | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ trên máy thử tối giản; máy có giao diện cài nhiều gói hơn hẳn):

```text
210
```

**Mỗi gói một dòng.** Chạy `apt list --installed 2>/dev/null | head -3` để xem vài dòng đầu:

```text
Listing...
acl/now 2.3.2-1build1.1 amd64 [installed,local]
adduser/now 3.137ubuntu1 all [installed,local]
```

Dòng đầu `Listing...` không phải gói, nên số gói thật là `210 - 1 = 209`.

**Vì sao cần `2>/dev/null`:** khi kết quả của `apt` bị đưa sang lệnh khác qua `|`, `apt` in thêm một cảnh báo vào đường lỗi:

```text
WARNING: apt does not have a stable CLI interface. Use with caution in scripts.
```

`2>/dev/null` vứt cảnh báo đó đi cho màn hình gọn. Kết quả đếm không đổi, vì `wc` chỉ nhận đường số 1.

```nho
apt list --installed → các gói đã cài, mỗi gói một dòng
2>/dev/null          → vứt cảnh báo, lỗi cho gọn
```

## 2. `dpkg -l bash | tail -1`

Xem gói `bash` đã cài chưa, bản nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `dpkg` | Công cụ cấp thấp của Ubuntu: cài file `.deb`, xem gói đã cài và file của từng gói | [MR1](/bai/apt-va-dpkg) |
| `-l` | Liệt kê gói (**l**ist). Có tên gói thì chỉ xem gói đó | [MR1](/bai/apt-va-dpkg) |
| `bash` | Tên gói cần xem | [MR1](/bai/apt-va-dpkg) |
| `\|` | Đưa kết quả sang `tail` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `tail` | Lấy các dòng cuối | [Bài 12](/bai/xem-noi-dung-file) |
| `-1` | Chỉ dòng cuối cùng, bỏ 5 dòng tiêu đề phía trên | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ):

```text
ii  bash           5.2.21-2ubuntu4 amd64        GNU Bourne Again SHell
```

**Đọc kết quả:**

| Phần | Nghĩa |
|---|---|
| `ii` | Chữ đầu `i`: muốn cài; chữ sau `i`: đã cài xong. `ii` là gói đang được cài đặt bình thường |
| `bash` | Tên gói |
| `5.2.21-2ubuntu4` | Phiên bản |
| `amd64` | Dành cho CPU 64-bit |
| `GNU Bourne Again SHell` | Mô tả ngắn |

**Bỏ `| tail -1`** thì có thêm 5 dòng tiêu đề giải thích các cột, bắt đầu bằng `Desired=Unknown/Install/...`.

```nho
dpkg -l tên-gói → gói đã cài chưa (ii), bản nào
```

## 3. `dpkg -S /usr/bin/ls`

Hỏi ngược: file `/usr/bin/ls` thuộc gói nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `dpkg` | Công cụ quản lý gói cấp thấp | [MR1](/bai/apt-va-dpkg) |
| `-S` | Tìm gói đã cài file này (**S**earch) | [MR1](/bai/apt-va-dpkg) |
| `/usr/bin/ls` | File cần hỏi. Đường dẫn của một lệnh lấy bằng `which`, ví dụ `which ls` ([Bài 17](/bai/whereis-va-which)) | [MR1](/bai/apt-va-dpkg) |

**Kết quả:**

```text
coreutils: /usr/bin/ls
```

Lệnh `ls` nằm trong gói `coreutils`, cùng với `cp`, `mv`, `cat` và nhiều lệnh cơ bản khác. Muốn biết một lệnh lạ đến từ đâu: `which tên-lệnh` lấy đường dẫn, rồi `dpkg -S đường-dẫn`.

```nho
dpkg -S /đường/dẫn → file này thuộc gói nào?
```

## 4. `dpkg -L bash | head -5`

Hỏi xuôi: gói `bash` đã cài những file nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `dpkg` | Công cụ quản lý gói cấp thấp | [MR1](/bai/apt-va-dpkg) |
| `-L` | Liệt kê mọi file mà gói đã cài (**L**ist files) | [MR1](/bai/apt-va-dpkg) |
| `bash` | Tên gói | |
| `\|` | Đưa danh sách sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-5` | Chỉ 5 dòng đầu, vì danh sách rất dài | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả:**

```text
/.
/etc
/etc/bash.bashrc
/etc/skel
/etc/skel/.bash_logout
```

Gói `bash` cài cả file cấu hình chung `/etc/bash.bashrc` và các file mẫu trong `/etc/skel`. File trong `/etc/skel` được chép vào thư mục nhà mỗi khi tạo tài khoản mới bằng `useradd -m` ([Bài 27](/bai/lenh-quan-ly-nguoi-dung)).

**`-S` khác `-L`:**

| Lệnh | Hỏi |
|---|---|
| `dpkg -S file` | File này thuộc gói nào? |
| `dpkg -L gói` | Gói này có những file nào? |

```nho
dpkg -L tên-gói → gói này cài những file nào?
```

## 5. `apt-cache policy bash | head -3`

Xem bản `bash` đang cài và bản mới nhất có trong kho.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `apt-cache` | Lệnh cũ của apt chuyên để tra cứu gói. Kết quả ổn định nên hay dùng trong script | [MR1](/bai/apt-va-dpkg) |
| `policy` | Xem bản đã cài, bản sẽ được cài, đến từ kho nào. Viết `apt policy bash` cũng được | [MR1](/bai/apt-va-dpkg) |
| `bash` | Tên gói | |
| `\|` | Đưa kết quả sang `head` | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `head` | Lấy các dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |
| `-3` | Chỉ 3 dòng đầu | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ):

```text
bash:
  Installed: 5.2.21-2ubuntu4
  Candidate: 5.2.21-2ubuntu4
```

| Dòng | Nghĩa |
|---|---|
| `Installed` | Bản đang cài trên máy |
| `Candidate` | Bản sẽ được cài nếu chạy `apt install` hay `apt upgrade` lúc này |

`Candidate` mới hơn `Installed` nghĩa là có bản cập nhật. Danh sách bản mới lấy từ kho, nên chạy `sudo apt update` trước thì con số mới đúng ([MR1](/bai/apt-va-dpkg)).

**`apt` hay `apt-cache`:** gõ tay thì dùng `apt`. Trong script dùng `apt-cache`, `apt-get`, vì `apt` báo "does not have a stable CLI interface" như ở lệnh 1.

```nho
apt-cache policy gói → bản đang cài (Installed) và bản mới nhất (Candidate)
```

## 6. `ldd /usr/bin/ls`

Xem chương trình `ls` cần những thư viện dùng chung nào.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `ldd` | Liệt kê các thư viện dùng chung (file `.so`) mà một chương trình cần | [MR3](/bai/thu-vien-dung-chung) |
| `/usr/bin/ls` | Chương trình cần xem. Phải ghi đường dẫn đầy đủ của file | [MR3](/bai/thu-vien-dung-chung) |

**Kết quả** (các số trong ngoặc mỗi lần chạy mỗi khác):

```text
	linux-vdso.so.1 (0x0000796df1d33000)
	libselinux.so.1 => /lib/x86_64-linux-gnu/libselinux.so.1 (0x0000796df1cd6000)
	libc.so.6 => /lib/x86_64-linux-gnu/libc.so.6 (0x0000796df1ac3000)
	libpcre2-8.so.0 => /lib/x86_64-linux-gnu/libpcre2-8.so.0 (0x0000796df1a29000)
	/lib64/ld-linux-x86-64.so.2 (0x0000796df1d35000)
```

**Đọc một dòng:**

```minhhoa
libc.so.6
└─ tên thư viện mà chương trình cần

=> /lib/x86_64-linux-gnu/libc.so.6
└─ file thư viện tìm thấy trên máy

(0x...)
└─ vị trí trong bộ nhớ, bỏ qua
```

**Thư viện dùng chung là gì:** nhiều chương trình cùng dùng một đoạn mã (ví dụ `libc` để đọc ghi file, in chữ). Mã đó nằm trong một file `.so` dùng chung, thay vì chép vào từng chương trình ([MR3](/bai/thu-vien-dung-chung)). Thấy chữ `not found` trong kết quả `ldd` là thiếu thư viện, chương trình sẽ không chạy được.

```nho
ldd /đường/dẫn/chương-trình → cần thư viện .so nào; "not found" là thiếu
```

## 7. `lsblk`

Vẽ cây các ổ đĩa và phân vùng.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `lsblk` | Liệt kê các thiết bị khối (ổ đĩa, phân vùng) dạng cây, kể cả ổ chưa gắn (**l**i**s**t **bl**oc**k** devices) | [Bài 25](/bai/thong-tin-he-thong), [MR4](/bai/phan-vung-va-filesystem) |

**Kết quả có dạng** (ví dụ ổ thứ hai `vdb` trên máy thử ở [MR4](/bai/phan-vung-va-filesystem)):

```text
NAME             MAJ:MIN RM  SIZE RO TYPE MOUNTPOINTS
vdb              253:16   0    2G  0 disk
|-vdb1           253:17   0  512M  0 part
|-vdb2           253:18   0  512M  0 part
|-vdb3           253:19   0  256M  0 part
`-vdb4           253:20   0  766M  0 part
  `-vgdata-lvapp 252:0    0  500M  0 lvm  /srv/app
```

**Đọc các cột chính:**

| Cột | Nghĩa |
|---|---|
| `NAME` | Tên thiết bị. Thụt vào là "nằm trong": `vdb1` là phân vùng của ổ `vdb` |
| `SIZE` | Dung lượng |
| `TYPE` | `disk` ổ đĩa, `part` phân vùng, `lvm` ổ ảo của LVM |
| `MOUNTPOINTS` | Gắn vào thư mục nào. Trống là chưa gắn, chưa dùng được |

Tên ổ thường gặp: `sda` (ổ SATA), `nvme0n1` (ổ NVMe), `vda` (ổ của máy ảo) ([MR4](/bai/phan-vung-va-filesystem)).

```nho
lsblk → máy có những ổ, phân vùng nào; gắn vào đâu
```

## 8. `df -hT -x tmpfs`

Xem các ổ đang gắn còn trống bao nhiêu, kèm loại filesystem, bỏ các ổ tạm trong RAM.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `df` | Dung lượng các filesystem đang gắn: tổng, đã dùng, còn trống (**d**isk **f**ree) | [Bài 25](/bai/thong-tin-he-thong), [MR6](/bai/dung-luong-va-sua-loi) |
| `-hT` | Hai tuỳ chọn viết gộp: `-h` và `-T` | [MR6](/bai/dung-luong-va-sua-loi) |
| `-h` | Đơn vị dễ đọc | [MR6](/bai/dung-luong-va-sua-loi) |
| `-T` | Thêm cột loại filesystem (**T**ype): `ext4`, `xfs`, `vfat`… | [MR6](/bai/dung-luong-va-sua-loi) |
| `-x` | Bỏ các filesystem thuộc loại ghi ngay sau (e**x**clude) | [MR6](/bai/dung-luong-va-sua-loi) |
| `tmpfs` | Loại filesystem tạm nằm trong RAM, như `/run`. Không phải ổ đĩa thật nên bỏ cho gọn | [MR6](/bai/dung-luong-va-sua-loi) |

**Kết quả có dạng** (ví dụ trên máy thử):

```minhhoa
Filesystem     Type  Size  Used Avail Use% Mounted on
/dev/vda1      ext4   11G  1.7G  9.0G  16% /
/dev/vda16     ext4  881M   64M  756M   8% /boot
/dev/vda15     vfat  105M  6.2M   99M   6% /boot/efi
```

So với `df -h` ở chặng 5: có thêm cột `Type`, và các dòng `tmpfs` biến mất.

```nho
df -hT -x tmpfs → các ổ thật đang gắn: loại gì, còn trống bao nhiêu
```

## 9. `findmnt /`

Xem thư mục gốc `/` đang được gắn từ phân vùng nào, loại gì, với tuỳ chọn gì.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `findmnt` | Xem các filesystem đang gắn (mount): gắn ở đâu, từ phân vùng nào | [MR5](/bai/mount-va-fstab) |
| `/` | Chỉ xem chỗ gắn của thư mục gốc | [MR5](/bai/mount-va-fstab) |

**Kết quả có dạng** (ví dụ trên máy thử):

```minhhoa
TARGET SOURCE    FSTYPE OPTIONS
/      /dev/vda1 ext4   rw,relatime,discard,errors=remount-ro,commit=30
```

| Cột | Nghĩa |
|---|---|
| `TARGET` | Thư mục gắn vào |
| `SOURCE` | Phân vùng chứa dữ liệu |
| `FSTYPE` | Loại filesystem |
| `OPTIONS` | Tuỳ chọn khi gắn: `rw` đọc ghi được; `errors=remount-ro` là gặp lỗi đĩa thì chuyển sang chỉ đọc để bảo vệ dữ liệu |

**Gắn (mount) là gì:** một phân vùng chỉ dùng được khi được gắn vào một thư mục trong cây thư mục. Vào thư mục đó là đang đọc ghi trên phân vùng đó ([MR5](/bai/mount-va-fstab)).

```nho
findmnt thư-mục → thư mục này đang gắn phân vùng nào
```

## 10. `cat /etc/fstab`

Xem danh sách các ổ được tự gắn mỗi khi khởi động.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `cat` | In nội dung file | [Bài 12](/bai/xem-noi-dung-file) |
| `/etc/fstab` | File ghi ổ nào gắn vào đâu lúc khởi động, mỗi dòng một ổ (**f**ile**s**ystem **tab**le) | [MR5](/bai/mount-va-fstab) |

**Kết quả** (ví dụ trên máy thử):

```text
LABEL=cloudimg-rootfs	/	 ext4	discard,commit=30,errors=remount-ro	0 1
LABEL=BOOT	/boot	ext4	defaults	0 2
LABEL=UEFI	/boot/efi	vfat	umask=0077	0 1
```

**Đọc dòng** `LABEL=BOOT  /boot  ext4  defaults  0 2` ([MR5](/bai/mount-va-fstab)):

| Cột | Giá trị | Nghĩa |
|---|---|---|
| 1 | `LABEL=BOOT` | Ổ nào: theo nhãn (`LABEL=`) hoặc theo `UUID=` |
| 2 | `/boot` | Gắn vào thư mục nào |
| 3 | `ext4` | Loại filesystem |
| 4 | `defaults` | Tuỳ chọn khi gắn |
| 5 | `0` | Sao lưu bằng `dump`: luôn để 0 |
| 6 | `2` | Thứ tự kiểm tra đĩa lúc khởi động: 1 cho `/`, 2 cho ổ khác, 0 là không kiểm tra |

**Cẩn thận:** viết sai `/etc/fstab` có thể làm máy không khởi động được. Sửa xong chạy `sudo findmnt --verify` để kiểm tra trước khi khởi động lại ([MR5](/bai/mount-va-fstab)).

```nho
/etc/fstab → ổ nào tự gắn vào đâu mỗi lần khởi động; sửa xong nhớ findmnt --verify
```

## 11. `swapon --show`

Xem máy có vùng swap không.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `swapon` | Bật vùng swap. Swap là chỗ trên ổ đĩa dùng tạm khi RAM đầy | [MR4](/bai/phan-vung-va-filesystem) |
| `--show` | Không bật gì, chỉ liệt kê các vùng swap đang dùng | [MR4](/bai/phan-vung-va-filesystem) |

**Kết quả:** máy không có swap thì không in gì. Máy có swap in dạng (ví dụ file swap tạo ở [MR4](/bai/phan-vung-va-filesystem)):

```text
NAME      TYPE SIZE USED PRIO
/swapfile file 512M   0B   -2
```

| Cột | Nghĩa |
|---|---|
| `NAME` | Vùng swap: một phân vùng hoặc một file |
| `TYPE` | `partition` (phân vùng) hay `file` |
| `SIZE`, `USED` | Dung lượng, đã dùng |

Swap chậm hơn RAM nhiều. `USED` lớn thường xuyên nghĩa là máy thiếu RAM. Dòng `Swap` của `free -h` ở chặng 5 cũng cho biết tổng swap.

```nho
swapon --show → có swap không; không in gì là không có
```

## 12. `sudo du -h -d 1 /var 2>/dev/null | sort -h | tail -3`

Tìm thư mục con nào trong `/var` chiếm nhiều chỗ nhất.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `sudo` | Chạy bằng quyền root, để đọc được cả các thư mục chỉ root vào được | [Bài 8](/bai/sudo-va-root) |
| `du` | Xem thư mục chiếm bao nhiêu chỗ | [Bài 10](/bai/quan-ly-file-thu-muc), [MR6](/bai/dung-luong-va-sua-loi) |
| `-h` | Đơn vị dễ đọc | [MR6](/bai/dung-luong-va-sua-loi) |
| `-d` | Độ sâu: in tổng của từng thư mục tới cấp ghi ngay sau (viết dài là `--max-depth`) | [MR6](/bai/dung-luong-va-sua-loi) |
| `1` | Chỉ các thư mục con cấp 1 của `/var`, và dòng tổng của chính `/var` | [MR6](/bai/dung-luong-va-sua-loi) |
| `/var` | Thư mục cần xem. Log, gói tải về, cơ sở dữ liệu nằm ở đây nên hay đầy | [Bài 6](/bai/cay-thu-muc) |
| `2>/dev/null` | Vứt các thông báo lỗi (nếu có) cho gọn | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `\|` | Đưa kết quả sang lệnh sau | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `sort` | Sắp xếp các dòng | [Bài 13](/bai/chuyen-huong-va-pipe) |
| `-h` | Của `sort`: sắp theo con số có đơn vị dễ đọc, hiểu `43M` lớn hơn `48K` | [MR6](/bai/dung-luong-va-sua-loi) |
| `tail` | Lấy các dòng cuối | [Bài 12](/bai/xem-noi-dung-file) |
| `-3` | 3 dòng cuối, tức 3 dòng lớn nhất (vì đã sắp từ nhỏ tới lớn) | [Bài 12](/bai/xem-noi-dung-file) |

**Kết quả** (ví dụ trên máy thử):

```text
43M	/var/cache
100M	/var/lib
167M	/var
```

**Đường đi của dữ liệu:**

```minhhoa
du -h -d 1 /var       dung lượng từng thư mục con của /var, và tổng
   │
   ▼  sort -h         xếp từ nhỏ tới lớn: 48K ... 43M ... 100M ... 167M
   │
   ▼  tail -3         lấy 3 dòng cuối = 3 dòng lớn nhất
```

Dòng cuối luôn là tổng của chính `/var`. Hai dòng trên nó là hai thư mục con nặng nhất: ở đây `/var/lib` (dữ liệu của chương trình) và `/var/cache` (file tạm, gói tải về).

**Vì sao `sort -h` mà không phải `sort` thường:** `sort` thường xếp theo chữ, coi `100M` nhỏ hơn `48K` vì ký tự `1` đứng trước `4`. `-h` hiểu đơn vị K, M, G.

```nho
du -h -d 1 thư-mục | sort -h | tail → thư mục con nào nặng nhất
```

## 13. `[ -d /sys/firmware/efi ] && echo UEFI || echo BIOS`

Hỏi máy khởi động theo kiểu UEFI hay BIOS.

| Phần | Ý nghĩa | Học ở |
|---|---|---|
| `[` | Mở đầu một phép kiểm tra (giống lệnh `test`). Phải có dấu cách sau `[` | [MR11](/bai/bash-dieu-kien) |
| `-d` | Đúng nếu đường dẫn sau nó là một thư mục có thật (**d**irectory) | [MR11](/bai/bash-dieu-kien) |
| `/sys/firmware/efi` | Thư mục chỉ có khi máy khởi động bằng UEFI | [MR7](/bai/trinh-nap-khoi-dong) |
| `]` | Đóng phép kiểm tra. Phải có dấu cách trước `]` | [MR11](/bai/bash-dieu-kien) |
| `&&` | Nếu lệnh trước **đúng** (thành công) thì chạy lệnh sau | [Bài 7](/bai/terminal-va-cu-phap), [MR11](/bai/bash-dieu-kien) |
| `echo UEFI` | In chữ `UEFI` | [Bài 5](/bai/cau-truc-he-dieu-hanh) |
| `\|\|` | Nếu phần trước **sai** (thất bại) thì chạy lệnh sau | [MR11](/bai/bash-dieu-kien) |
| `echo BIOS` | In chữ `BIOS` | [Bài 5](/bai/cau-truc-he-dieu-hanh) |

**Kết quả:** một dòng, `UEFI` hoặc `BIOS`.

**Đọc như một câu "nếu… thì… không thì…":**

```minhhoa
[ -d /sys/firmware/efi ]   &&  echo UEFI   ||  echo BIOS
nếu có thư mục efi         thì in UEFI     không thì in BIOS
```

**BIOS và UEFI** là chương trình chạy đầu tiên khi bật máy, trước cả Linux ([Bài 24](/bai/khoi-dong-he-thong), [MR7](/bai/trinh-nap-khoi-dong)). Máy mới hầu hết dùng UEFI.

```nho
[ -d thư-mục ] && A || B → có thư mục thì làm A, không thì làm B
```

## Tóm tắt chặng

| Lệnh | Làm gì |
|---|---|
| `apt list --installed` | Các gói đã cài |
| `dpkg -l gói` | Gói đã cài chưa, bản nào |
| `dpkg -S file` | File thuộc gói nào |
| `dpkg -L gói` | Gói có những file nào |
| `apt-cache policy gói` | Bản đang cài và bản mới nhất |
| `ldd chương-trình` | Cần thư viện nào |
| `lsblk` | Cây ổ đĩa, phân vùng |
| `df -hT -x tmpfs` | Ổ đang gắn, loại, còn trống |
| `findmnt thư-mục`, `/etc/fstab` | Đang gắn gì; tự gắn gì lúc khởi động |
| `swapon --show` | Có swap không |
| `du -h -d 1 thư-mục \| sort -h \| tail` | Thư mục con nặng nhất |

## Học kỹ hay biết qua

| Mức | Lệnh | Vì sao |
|---|---|---|
| Học kỹ, dùng nhiều | `apt` (`update`, `install`, `list --installed`), `df -h`, `du ... \| sort -h \| tail` | Cài phần mềm và xử lý đầy ổ đĩa là việc thường ngày trên máy chủ |
| Học kỹ | `lsblk`, `/etc/fstab`, `findmnt` | Gắn thêm ổ đĩa cho máy chủ là việc hay gặp; sai fstab là máy không khởi động |
| Biết là đủ | `dpkg -S`, `dpkg -L`, `apt-cache policy`, `ldd`, `swapon --show`, kiểm tra UEFI | Dùng khi cần tra cứu, gỡ lỗi; nhớ mỗi lệnh trả lời câu hỏi gì là được |
