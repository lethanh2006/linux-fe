## [Mở rộng 15. Tiến trình](/bai/tien-trinh)

Mỗi chương trình đang chạy là một tiến trình có số PID. PID 1 là systemd, mọi tiến trình khác là con cháu của nó.

| Lệnh | Làm gì |
|---|---|
| `ps aux`, `ps -ef` | Xem mọi tiến trình |
| `ps -eo pid,user,%mem,cmd --sort=-%mem \| head` | Các tiến trình tốn RAM nhất |
| `top` (`P`, `M`, `q`), `htop` | Theo dõi trực tiếp: sắp theo CPU, theo RAM, thoát |
| `pgrep -a tên` | Tìm PID theo tên |
| `kill PID` / `kill -9 PID` | Dừng lịch sự (SIGTERM) / ép dừng ngay (SIGKILL) |
| `pkill tên`, `killall tên` | Dừng theo tên |
| `lệnh &` / `Ctrl+Z` | Chạy nền / tạm dừng lệnh đang chạy |
| `jobs`, `bg`, `fg` | Liệt kê job / cho chạy tiếp ở nền / đưa lên trước |
| `nohup lệnh > log 2>&1 &` | Chạy tiếp cả khi thoát terminal, SSH |
| `nice -n 19 lệnh`, `renice -n 10 -p PID` | Độ ưu tiên: từ -20 (cao nhất) tới 19 (thấp nhất), mặc định 0 |

Dùng `kill` thường trước, chỉ `kill -9` khi tiến trình không chịu dừng: `-9` không cho chương trình kịp dọn dẹp.

## [Mở rộng 16. Dịch vụ systemd](/bai/systemd-dich-vu)

| Lệnh | Làm gì |
|---|---|
| `sudo systemctl start` / `stop` / `restart` / `reload tên` | Chạy / dừng / chạy lại / đọc lại cấu hình |
| `sudo systemctl enable --now tên` | Cho tự chạy khi khởi động, và chạy luôn |
| `sudo systemctl disable --now tên` | Bỏ tự chạy, và dừng luôn |
| `sudo systemctl mask` / `unmask tên` | Chặn hẳn không cho chạy / bỏ chặn |
| `systemctl status tên` / `systemctl --failed` | Trạng thái / các dịch vụ đang lỗi |
| `journalctl -u tên -n 50` | 50 dòng log cuối của dịch vụ |
| `sudo systemctl daemon-reload` | Chạy sau khi sửa unit file |
| `sudo systemctl edit tên` | Ghi đè một phần unit của gói, không sửa file gốc |

Unit file tự viết đặt ở `/etc/systemd/system/tên.service`. Mẫu tối thiểu cho một ứng dụng, tự chạy lại khi bị chết:

```ini
[Unit]
Description=Ung dung cua toi
After=network.target

[Service]
ExecStart=/opt/app/chay.sh
User=appuser
Restart=on-failure

[Install]
WantedBy=multi-user.target
```

| Dòng | Ý nghĩa |
|---|---|
| `After=network.target` | Chạy sau khi mạng đã sẵn sàng |
| `ExecStart=` | Lệnh chạy ứng dụng (đường dẫn đầy đủ) |
| `User=` | Chạy bằng tài khoản nào, không nên để root |
| `Restart=on-failure` | Chết vì lỗi (kể cả bị `kill -9`) thì systemd chạy lại |
| `WantedBy=multi-user.target` | `enable` dựa vào dòng này để cho tự chạy khi khởi động |

## [Mở rộng 17. Nhật ký hệ thống](/bai/nhat-ky-he-thong)

journald thu log của mọi dịch vụ, đọc bằng `journalctl`. rsyslog ghi thêm ra file chữ trong `/var/log`. logrotate xoay vòng, nén, xoá bớt file log cũ.

| Lệnh, file | Làm gì |
|---|---|
| `journalctl -u tên -n 50` | 50 dòng log cuối của một dịch vụ |
| `journalctl -u tên -f`, `tail -f /var/log/syslog` | Theo dõi log trực tiếp |
| `journalctl -p err -b` | Chỉ lỗi, từ lần khởi động này |
| `journalctl --since "1 hour ago"` | Log trong một giờ qua |
| `journalctl -b -1` | Log của lần khởi động trước |
| `journalctl -k`, `sudo dmesg` | Log của kernel |
| `/var/log/auth.log` | Log đăng nhập, sudo (Ubuntu) |
| `logger -t nhãn "nội dung"` | Ghi log từ script |
| `sudo journalctl --vacuum-size=500M` | Dọn journal, giữ tối đa 500 MB |
| `/etc/logrotate.d/` | Cấu hình xoay vòng log |

## [Mở rộng 18. Hẹn giờ chạy việc](/bai/lap-lich-cong-viec)

Một dòng cron có 5 trường thời gian rồi tới lệnh: **phút giờ ngày tháng thứ** lệnh.

| Biểu thức | Nghĩa |
|---|---|
| `*/5 * * * *` | Mỗi 5 phút |
| `30 2 * * *` | 2 giờ 30 sáng mỗi ngày |
| `0 8 * * 1-5` | 8 giờ sáng từ thứ Hai tới thứ Sáu |
| `0 0 1 * *` | 0 giờ ngày 1 hằng tháng |

| Lệnh, file | Làm gì |
|---|---|
| `crontab -e` / `crontab -l` | Sửa / xem lịch của mình |
| File trong `/etc/cron.d/` | Lịch của hệ thống, có thêm cột tài khoản chạy |
| `lệnh >> /var/log/x.log 2>&1` | Ghi kết quả của cron job ra file để còn xem lại |
| `echo "lệnh" \| at now + 10 minutes` | Chạy một lần sau 10 phút. `atq` xem, `atrm` huỷ |
| `systemctl list-timers` | Danh sách systemd timer, cách hẹn giờ mới thay cho cron |
| `sudo systemctl enable --now tên.timer` | Bật một timer |
| `systemd-analyze calendar "biểu thức"` | Kiểm tra lịch của systemd chạy lúc nào |

Giờ của cron theo múi giờ của máy (`timedatectl`). Nhiều máy chủ để UTC, tức chậm 7 tiếng so với giờ Việt Nam.

## Thử nhanh

Chép cả khối vào terminal. Khối này chỉ xem, không hẹn việc gì và không tắt dịch vụ nào.

```bash
sleep 300 &
jobs -l
pgrep -a sleep
kill %1
ps -eo pid,user,%mem,cmd --sort=-%mem | head -5
systemctl status cron --no-pager | head -5
systemctl is-enabled cron
systemctl --failed
sudo journalctl -u cron -n 5 --no-pager
crontab -l
ls /etc/cron.d
systemctl list-timers --no-pager | head -5
systemd-analyze calendar "*-*-* 02:30:00"
```

Bạn sẽ thấy:

- `jobs -l` in `[1]+ ... Running sleep 300 &`, `pgrep -a sleep` in PID của nó; `kill %1` dừng job số 1.
- `systemctl status cron` có dòng `Active: active (running)`; `systemctl --failed` in `0 loaded units listed.` khi không có dịch vụ nào lỗi.
- `crontab -l` in `no crontab for ...` nếu bạn chưa hẹn việc nào.
- `systemctl list-timers` liệt kê các việc hệ thống đã hẹn (ví dụ `apt-daily.timer`); dòng cuối cho biết lịch "2:30 mỗi ngày" sẽ chạy lần tới lúc nào (`Next elapse`).
