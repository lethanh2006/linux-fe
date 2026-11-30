## [Mở rộng 1. Quản lý gói trên Ubuntu: apt và dpkg](/bai/apt-va-dpkg)

`apt` tải gói từ kho và tự cài các gói phụ thuộc. `dpkg` làm việc với từng file `.deb` và biết gói nào đã cài, gồm những file nào.

| Lệnh | Làm gì |
|---|---|
| `sudo apt update` / `sudo apt upgrade` | Làm mới danh sách gói / nâng cấp các gói đã cài |
| `apt search từ` / `apt show tên` | Tìm gói / xem thông tin một gói |
| `sudo apt install tên` | Cài gói |
| `sudo apt remove tên` / `sudo apt purge tên` | Gỡ gói / gỡ sạch cả file cấu hình |
| `sudo apt autoremove` / `sudo apt clean` | Dọn gói phụ thuộc không còn cần / xoá file gói đã tải |
| `sudo apt install ./file.deb` | Cài file `.deb` tải về, tự lo phụ thuộc |
| `dpkg -l` | Danh sách gói đã cài |
| `dpkg -L tên` | Gói này có những file nào |
| `dpkg -S /usr/bin/ls` | File này thuộc gói nào. Phải ghi đường dẫn thật (`/usr/bin/ls`, không phải `/bin/ls`) |
| `sudo apt-mark hold tên` | Giữ phiên bản, không cho nâng cấp |

Danh sách kho phần mềm nằm trong `/etc/apt/sources.list.d/`.

## [Mở rộng 2. Quản lý gói trên Red Hat, Rocky: dnf và rpm](/bai/dnf-va-rpm)

Họ Red Hat (RHEL, Rocky, AlmaLinux, Fedora) dùng gói `.rpm`. `dnf` (trước đây là `yum`) giống `apt`, `rpm` giống `dpkg`.

| Lệnh | Làm gì | Bên Ubuntu |
|---|---|---|
| `dnf install` / `remove` / `upgrade` | Cài / gỡ / nâng cấp | `apt install` / `remove` / `upgrade` |
| `dnf check-update` | Có bản cập nhật không | `apt list --upgradable` |
| `dnf search` / `dnf info` | Tìm / xem thông tin | `apt search` / `apt show` |
| `dnf provides /usr/bin/dig` | Gói nào có file này, kể cả gói chưa cài | |
| `dnf history`, `dnf history undo ID` | Xem lịch sử, hoàn tác một lần cài | |
| `rpm -qa` / `rpm -qi tên` / `rpm -ql tên` | Gói đã cài / thông tin / file của gói | `dpkg -l` / `dpkg -s` / `dpkg -L` |
| `rpm -qf file` | File thuộc gói nào | `dpkg -S` |
| `dnf repolist` | Danh sách kho (file trong `/etc/yum.repos.d/`) | |

Trên họ Red Hat, nhóm được dùng `sudo` là `wheel` (Ubuntu là `sudo`).

## [Mở rộng 3. Thư viện dùng chung](/bai/thu-vien-dung-chung)

Phần lớn chương trình không chứa hết mã của mình mà dùng chung các thư viện `.so` với chương trình khác.

| Lệnh | Làm gì |
|---|---|
| `ldd /usr/bin/ls` | Chương trình cần những thư viện nào |
| `ldconfig -p` | Các thư viện hệ thống đang biết |
| File trong `/etc/ld.so.conf.d/`, rồi `sudo ldconfig` | Thêm thư mục thư viện lâu dài |
| `LD_LIBRARY_PATH=/thư/mục lệnh` | Thêm thư mục thư viện tạm cho một lệnh |

Lỗi `error while loading shared libraries: X: cannot open shared object file` nghĩa là chương trình không tìm thấy thư viện X.

## [Mở rộng 4. Phân vùng, filesystem, swap và LVM](/bai/phan-vung-va-filesystem)

Dùng một ổ mới gồm ba bước: chia phân vùng (máy mới dùng bảng GPT), tạo filesystem, rồi gắn vào cây thư mục (bài sau). LVM cho phép nới rộng dung lượng sau này mà không phải chia lại ổ.

| Lệnh | Làm gì |
|---|---|
| `lsblk`, `sudo fdisk -l` | Xem ổ và phân vùng |
| `sudo fdisk /dev/vdb` | Chia phân vùng: `g` tạo bảng GPT, `n` thêm, `t` đổi loại, `p` xem, `w` ghi |
| `sudo mkfs.ext4 -L nhãn /dev/vdb1` | Tạo filesystem ext4 |
| `sudo mkfs.xfs /dev/vdb2` | Tạo filesystem xfs |
| `lsblk -f`, `sudo blkid` | Xem loại filesystem, nhãn, UUID |
| `sudo mkswap /dev/vdb3`, `sudo swapon /dev/vdb3` | Tạo và bật swap |
| `swapon --show` | Xem swap đang dùng |
| `sudo fallocate -l 1G /swapfile`, rồi `chmod 600`, `mkswap`, `swapon` | Swap bằng một file, không cần chia ổ |
| `pvcreate` → `vgcreate` → `lvcreate` → `mkfs` | Tạo ổ logic bằng LVM |
| `sudo lvextend -r -L +10G /dev/vg/lv` | Nới ổ logic và filesystem bên trong |

`mkfs` xoá sạch dữ liệu trên phân vùng: kiểm tra đúng tên ổ bằng `lsblk` trước khi chạy.

## [Mở rộng 5. Gắn ổ: mount, umount, /etc/fstab](/bai/mount-va-fstab)

| Lệnh | Làm gì |
|---|---|
| `sudo mount /dev/vdb1 /mnt/x` | Gắn (dùng được cả `UUID=...`, `LABEL=...`) |
| `sudo umount /mnt/x` | Gỡ |
| `findmnt`, `df -h`, `lsblk` | Xem cái gì đang gắn ở đâu |
| `sudo lsof +f -- /mnt/x`, `sudo fuser -vm /mnt/x` | Ai đang dùng thư mục (khi `umount` báo `target is busy`) |
| `sudo mount -o remount,ro /mnt/x` | Đổi tuỳ chọn khi đang gắn |
| `sudo findmnt --verify && sudo mount -a` | Kiểm tra `/etc/fstab` trước khi khởi động lại |

Một dòng trong `/etc/fstab` để tự gắn mỗi khi khởi động:

```text
UUID=...  /mnt/dulieu  ext4  defaults,nofail  0  2
```

| Cột | Ý nghĩa |
|---|---|
| 1 | Ổ nào. Nên dùng `UUID=` (lấy bằng `lsblk -f`), vì tên `/dev/sdb` có thể đổi |
| 2 | Gắn vào thư mục nào |
| 3 | Loại filesystem |
| 4 | Tuỳ chọn, như `mount -o`. `nofail`: ổ hỏng vẫn khởi động được |
| 5 | Sao lưu bằng `dump`, gần như luôn là `0` |
| 6 | Thứ tự kiểm tra lỗi khi khởi động: `1` cho `/`, `2` cho ổ khác, `0` là không kiểm tra |

fstab sai có thể làm máy dừng ở chế độ khẩn cấp lúc khởi động, nên luôn chạy `findmnt --verify` trước.

## [Mở rộng 6. Dung lượng và sửa lỗi filesystem](/bai/dung-luong-va-sua-loi)

| Lệnh | Làm gì |
|---|---|
| `df -h`, `df -hT -x tmpfs` | Ổ nào sắp đầy |
| `df -i` | Có hết inode không (còn chỗ mà vẫn báo đầy) |
| `sudo du -h -d 1 /var 2>/dev/null \| sort -h \| tail` | Thư mục con nào lớn nhất |
| `sudo du -sh thư-mục` | Tổng dung lượng một thư mục |
| `sudo lsof +L1` | File đã xoá nhưng vẫn chiếm chỗ, vì chương trình còn mở |
| `sudo truncate -s 0 file.log` | Làm rỗng log đang được ghi, không xoá file |
| `sudo fsck -f /dev/x` | Kiểm tra, sửa ext4 (phải gỡ ổ trước) |
| `sudo xfs_repair -n /dev/x` | Kiểm tra xfs |
| `sudo tune2fs -l /dev/x` | Thông số của ext4 |

## [Mở rộng 7. Trình nạp khởi động GRUB 2](/bai/trinh-nap-khoi-dong)

GRUB hiện menu chọn hệ điều hành, nạp kernel và initramfs, truyền tham số cho kernel.

| File, lệnh | Làm gì |
|---|---|
| `[ -d /sys/firmware/efi ] && echo UEFI` | Máy khởi động kiểu UEFI hay BIOS |
| `/boot/vmlinuz-*`, `/boot/initrd.img-*` | Kernel và initramfs |
| `/etc/default/grub` | Thiết lập GRUB. Không sửa tay `/boot/grub/grub.cfg` |
| `sudo update-grub` | Sinh lại `grub.cfg` sau khi sửa (họ Red Hat: `grub2-mkconfig -o ...`) |
| `cat /proc/cmdline` | Tham số kernel đang dùng |
| Ở menu GRUB bấm `e`, sửa dòng `linux`, bấm `Ctrl+X` | Sửa tạm tham số cho một lần khởi động |
| `sudo grub-install /dev/vda` | Ghi lại GRUB vào ổ (máy BIOS) |
| `sudo update-initramfs -u` | Tạo lại initramfs |

## Thử nhanh

Chép cả khối vào terminal. Các lệnh chỉ đọc, không thay đổi gì trên máy.

```bash
apt list --installed 2>/dev/null | wc -l
dpkg -l bash | tail -1
dpkg -S /usr/bin/ls
dpkg -L bash | head -5
apt-cache policy bash | head -3
ldd /usr/bin/ls
lsblk
df -hT -x tmpfs
findmnt /
cat /etc/fstab
swapon --show
sudo du -h -d 1 /var 2>/dev/null | sort -h | tail -3
[ -d /sys/firmware/efi ] && echo UEFI || echo BIOS
```

Bạn sẽ thấy:

- `dpkg -S /usr/bin/ls` in `coreutils: /usr/bin/ls`: lệnh `ls` thuộc gói `coreutils`.
- `apt-cache policy bash` cho biết bản đã cài (`Installed`) và bản mới nhất trong kho (`Candidate`).
- `ldd` liệt kê các thư viện `.so` mà `ls` cần, trong đó có `libc.so.6`.
- `lsblk` vẽ cây ổ đĩa và phân vùng; `df` chỉ hiện các ổ đã gắn, kèm dung lượng còn trống; `swapon --show` không in gì là máy không có swap.
- Dòng cuối in `UEFI` hoặc `BIOS`.
