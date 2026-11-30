## [Mở rộng 23. Mạng căn bản](/bai/mang-can-ban)

| Khái niệm | Cần nhớ |
|---|---|
| IPv4, CIDR | 32 bit, viết `192.168.1.10/24`. `/24` là 256 địa chỉ, dùng được 254 máy. Số máy = 2^(32−n) − 2 |
| IP riêng | `10.0.0.0/8`, `172.16.0.0/12`, `192.168.0.0/16`. Ra Internet nhờ NAT ở router |
| Loopback | `127.0.0.1` (IPv4), `::1` (IPv6): chính máy này |
| IPv6 | 128 bit, `::` thay cho một dãy số 0, `fe80::` là địa chỉ nội bộ trên một đoạn mạng |
| Gateway, DNS, DHCP | Cửa ra mạng ngoài / đổi tên miền thành IP / cấp IP tự động |
| TCP, UDP, ICMP | Tin cậy, có kết nối (web, SSH) / nhanh, không kết nối (DNS) / dùng cho `ping` và báo lỗi |
| Cổng hay gặp | 22 SSH, 53 DNS, 80 HTTP, 443 HTTPS, 3306 MySQL, 5432 PostgreSQL |
| Tính subnet | `ipcalc 192.168.1.130/26` (cài bằng `sudo apt install ipcalc`) |

## [Mở rộng 24. Kiểm tra sự cố mạng](/bai/kiem-tra-mang)

Tìm lỗi từ dưới lên: card mạng → IP → gateway → Internet → DNS → cổng của dịch vụ.

| Lệnh | Làm gì |
|---|---|
| `ping -c 3 IP` | Máy kia có trả lời không |
| `traceroute -n IP`, `tracepath IP` | Gói tin đi qua những router nào, dừng ở đâu |
| `sudo ss -tulpn` | Cổng nào đang nghe, chương trình nào giữ |
| `sudo ss -tlnp \| grep :3000` | Ai đang chiếm cổng 3000 |
| `ss -tn state established` | Các kết nối đang mở |
| `nc -zv -w 2 host cổng` | Cổng ở máy khác có mở không |
| `curl -sI URL` | Web có sống không, trả mã gì |
| `curl -s -o /dev/null -w "%{http_code}" URL` | Chỉ lấy mã trạng thái |
| `curl -v URL` | Xem chi tiết cả quá trình kết nối HTTP |

## [Mở rộng 25. DNS phía máy khách](/bai/dns-phia-may-khach)

| Lệnh, file | Làm gì |
|---|---|
| `/etc/nsswitch.conf` | Thứ tự tra tên: `hosts: files dns` là xem `/etc/hosts` trước, rồi mới hỏi DNS |
| `/etc/hosts` | Trỏ tên về IP ngay trên một máy |
| `resolvectl status`, `/etc/resolv.conf` | DNS server đang dùng |
| `getent hosts tên` | Tra tên như ứng dụng tra (có tính `/etc/hosts`) |
| `dig tên +short`, `host tên`, `nslookup tên` | Hỏi thẳng DNS |
| `dig MX tên`, `dig @1.1.1.1 tên`, `dig -x IP` | Loại bản ghi / hỏi DNS server chỉ định / tra ngược từ IP ra tên |
| `sudo resolvectl flush-caches` | Xoá bộ nhớ đệm DNS của máy |

| Bản ghi | Chứa gì |
|---|---|
| `A` / `AAAA` | Địa chỉ IPv4 / IPv6 của tên |
| `CNAME` | Tên này là tên khác của một tên nữa |
| `MX` | Máy chủ nhận mail của tên miền |
| `TXT` | Đoạn chữ, hay dùng để xác minh tên miền |
| `PTR` | Tra ngược: IP ứng với tên nào |

## [Mở rộng 26. Kiểm tra bảo mật](/bai/kiem-tra-bao-mat)

| Lệnh | Làm gì |
|---|---|
| `w` / `last` / `sudo lastb` | Ai đang đăng nhập / lịch sử đăng nhập / đăng nhập thất bại |
| `sudo grep "Failed password" /var/log/auth.log` | SSH có bị dò mật khẩu không |
| `sudo journalctl _COMM=sudo` | Ai đã chạy lệnh gì bằng sudo |
| `sudo ss -tulpn`, `sudo lsof -i -P -n` | Cổng nào đang mở, nhìn từ bên trong máy |
| `nmap -sT IP` | Cổng nào đang mở, nhìn từ máy khác |
| `sudo find / -xdev -type f \( -perm -4000 -o -perm -2000 \)` | Tìm file SUID, SGID lạ |
| `awk -F: '$3==0' /etc/passwd` | Tài khoản có UID 0 (chỉ nên có `root`) |
| `sudo awk -F: '$2==""' /etc/shadow` | Tài khoản không có mật khẩu |
| `ulimit -a`, `/etc/security/limits.conf` | Giới hạn tài nguyên cho người dùng |

## [Mở rộng 27. Bảo mật máy chủ](/bai/bao-mat-may-chu)

| Lệnh | Làm gì |
|---|---|
| `sudo ufw allow OpenSSH` → `sudo ufw default deny incoming` → `sudo ufw enable` | Bật tường lửa đúng thứ tự: mở SSH **trước**, không thì tự khoá mình ngoài |
| `sudo ufw allow 443/tcp`, `sudo ufw limit 22/tcp`, `sudo ufw deny from IP` | Mở cổng / giới hạn số lần thử / chặn một IP |
| `sudo ufw status numbered`, `sudo ufw delete N` | Xem / xoá luật |
| `PermitRootLogin no`, `PasswordAuthentication no` | SSH an toàn: không cho root đăng nhập, chỉ dùng key. Ghi trong một file ở `/etc/ssh/sshd_config.d/` |
| `sudo sshd -t && sudo systemctl reload ssh` | Kiểm tra cấu hình SSH rồi áp dụng |
| Sửa `Port` → `sudo systemctl daemon-reload` → `sudo systemctl restart ssh.socket` | Đổi cổng SSH trên Ubuntu 24.04 |
| `sudo systemctl disable --now tên` | Tắt dịch vụ không cần |
| `/etc/nologin` | Có file này thì người dùng thường không đăng nhập được (dùng khi bảo trì) |
| `fail2ban`, `sudo fail2ban-client status sshd` | Tự chặn IP dò mật khẩu |

Khi sửa SSH hay tường lửa trên máy ở xa: giữ một phiên SSH đang mở, thử đăng nhập bằng phiên mới trước khi đóng phiên cũ.

## [Mở rộng 28. SSH và mã hoá](/bai/ssh-va-ma-hoa)

| Lệnh | Làm gì |
|---|---|
| `ssh-keygen -t ed25519 -C "ghi chú"` | Tạo cặp khoá SSH |
| `ssh-copy-id user@server` | Đưa khoá công khai lên máy chủ |
| `~/.ssh/config` | Tên tắt cho máy chủ (`Host`, `HostName`, `User`, `Port`, `IdentityFile`) |
| `ssh server 'lệnh'` | Chạy lệnh trên máy chủ |
| `scp file server:đường-dẫn`, `scp -r thư-mục server:` | Chép file, thư mục |
| `rsync -avz --delete nguồn/ server:đích/` | Đồng bộ thư mục (thử với `-n` trước để xem sẽ làm gì) |
| `ssh -N -L cổng-mình:127.0.0.1:cổng-server server` | Đường hầm: vào một dịch vụ chỉ nghe nội bộ trên máy chủ |
| `eval "$(ssh-agent -s)"`, `ssh-add` | Nhớ khoá đã mở khoá, khỏi gõ lại mật khẩu khoá |
| `gpg -c file` / `gpg -d file.gpg` | Mã hoá / giải mã file bằng mật khẩu |
| `gpg --detach-sign -a file`, `gpg --verify file.asc file` | Ký file / kiểm tra chữ ký |

Quyền phải đúng, không thì SSH từ chối dùng khoá: `~/.ssh` là 700, khoá bí mật và `authorized_keys` là 600.

## Thử nhanh

Chép cả khối vào terminal. Khối này chỉ xem; cặp khoá thử được tạo rồi xoá ngay ở cuối.

```bash
ip -br a
ip route
ping -c 2 127.0.0.1
ss -tuln
curl -sI http://example.com | head -1
getent hosts localhost
who
last -n 3
sudo -l | tail -2
find /usr/bin -perm -4000 -type f
ssh-keygen -t ed25519 -f ~/thu_key -N "" -C "khoa thu"
ssh-keygen -lf ~/thu_key.pub
ls -l ~/thu_key ~/thu_key.pub
rm ~/thu_key ~/thu_key.pub
```

Bạn sẽ thấy:

- `ip -br a` và `ip route` cho IP và gateway (dòng `default via`); `ping` báo `0% packet loss`.
- `ss -tuln` liệt kê các cổng TCP, UDP đang nghe; `curl -sI` in `HTTP/1.1 200 OK` khi web sống.
- `find /usr/bin -perm -4000` liệt kê các chương trình SUID như `passwd`, `sudo`, `su`, `mount`.
- `ssh-keygen` tạo khoá bí mật `thu_key` quyền `-rw-------` (600) và khoá công khai `thu_key.pub`; `ssh-keygen -lf` in dấu vân tay `SHA256:...` của khoá.
