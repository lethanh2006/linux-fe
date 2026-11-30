## [Mở rộng 29. Dự án: dựng máy chủ web từ đầu](/bai/du-an-may-chu-web)

Từ một máy Ubuntu 24.04 mới cài, dựng một máy chủ web như ngoài thực tế: nginx phục vụ trang tĩnh và chuyển `/api/` vào một API Python chạy bằng systemd, có tường lửa, sao lưu theo lịch, tự kiểm tra và khôi phục.

```text
Trình duyệt ──80/443──► [ufw] ──► nginx ──┬── /        → /var/www/shop (file tĩnh)
                                          └── /api/... → 127.0.0.1:3000 (shop-api, systemd)
```

## Các bước

| Bước | Việc | Lệnh chính | Học ở |
|---|---|---|---|
| 0 | Cập nhật máy, tạo tài khoản làm việc có sudo | `sudo apt update && sudo apt upgrade -y`, `sudo adduser deploy`, `sudo usermod -aG sudo deploy` | [27](/bai/lenh-quan-ly-nguoi-dung), [MR28](/bai/ssh-va-ma-hoa) |
| 1 | Cài nginx | `sudo apt install -y nginx`, `curl -sI localhost` | [MR1](/bai/apt-va-dpkg) |
| 2 | Tường lửa chỉ mở SSH, 80, 443 | `sudo ufw allow OpenSSH`, `sudo ufw allow 'Nginx Full'`, `sudo ufw default deny incoming`, `sudo ufw --force enable` | [MR27](/bai/bao-mat-may-chu) |
| 3 | Tạo tài khoản hệ thống chạy API, mã nguồn ở `/opt/shop` | `sudo useradd -r -s /usr/sbin/nologin -d /opt/shop shopapp` | [27](/bai/lenh-quan-ly-nguoi-dung) |
| 4 | Chạy API bằng systemd (`shop-api.service`, tự chạy lại khi chết) | `sudo systemctl enable --now shop-api`, `curl -s 127.0.0.1:3000/api/health` | [MR16](/bai/systemd-dich-vu) |
| 5 | Trang web tĩnh ở `/var/www/shop` | `sudo mkdir -p /var/www/shop` | [30](/bai/phan-quyen-file) |
| 6 | Cấu hình nginx: trang tĩnh, và `proxy_pass` cho `/api/` | `sudo ln -s /etc/nginx/sites-available/shop /etc/nginx/sites-enabled/shop`, `sudo nginx -t`, `sudo systemctl reload nginx` | Bài này |
| 7 | Đọc log | `sudo tail -3 /var/log/nginx/shop.access.log`, `journalctl -u shop-api -n 3` | [MR17](/bai/nhat-ky-he-thong) |
| 8 | Sao lưu hằng ngày, giữ 7 ngày | Script `shop-backup.sh` (dùng `tar`) chạy bằng `shop-backup.service` và `shop-backup.timer` | [18](/bai/nen-va-luu-tru), [MR18](/bai/lap-lich-cong-viec), [MR14](/bai/bash-thuc-hanh-va-go-loi) |
| 9 | Tự kiểm tra API mỗi 5 phút, lỗi thì khởi động lại | Script dùng `curl -f`, chạy bằng cron (`/etc/cron.d/shop-health`) | [MR18](/bai/lap-lich-cong-viec), [MR24](/bai/kiem-tra-mang) |
| 10 | Khởi động lại máy, kiểm tra mọi thứ tự chạy | `sudo reboot` | |

## Lệnh cần nhớ

| Việc | Lệnh |
|---|---|
| Bật một trang trong nginx | `sudo ln -s /etc/nginx/sites-available/tên /etc/nginx/sites-enabled/` |
| Kiểm tra rồi áp dụng cấu hình nginx | `sudo nginx -t && sudo systemctl reload nginx` |
| Chuyển request vào ứng dụng phía sau | `location /api/ { proxy_pass http://127.0.0.1:3000; }` |
| Chạy ứng dụng như một dịch vụ | Unit file trong `/etc/systemd/system/`, rồi `sudo systemctl enable --now tên` |
| Trang báo 502 Bad Gateway | Dịch vụ phía sau đã chết: xem `systemctl status shop-api` và `/var/log/nginx/shop.error.log` |
| Sao lưu theo lịch | Script, kèm một `.service` và một `.timer` |
| Tự kiểm tra sức khoẻ | `curl -f` chạy bằng cron, lỗi thì `systemctl restart` |
| Nghiệm thu | `sudo reboot`, rồi kiểm tra lại mọi thứ |

API chỉ nghe `127.0.0.1:3000`, nên từ ngoài vào được qua nginx mà không vào thẳng cổng 3000 được. API chạy bằng tài khoản `shopapp`, không phải root.

## Thử nhanh

Làm xong dự án và khởi động lại máy, chép khối này để nghiệm thu:

```bash
systemctl is-active nginx shop-api shop-backup.timer cron
sudo ufw status | head -1
curl -s localhost/api/health
curl -s -o /dev/null -w "trang chủ: %{http_code}\n" localhost/
sudo ss -tlnp
```

Bạn sẽ thấy:

- Bốn dòng `active`: nginx, API, lịch sao lưu và cron đều tự chạy sau khi khởi động lại.
- `Status: active`: tường lửa đang bật.
- API trả JSON `{"status": "ok", ...}` qua nginx, và trang chủ trả `trang chủ: 200`.
- `ss` cho thấy API chỉ nghe `127.0.0.1:3000`, nginx nghe cổng 80, sshd nghe cổng 22.
