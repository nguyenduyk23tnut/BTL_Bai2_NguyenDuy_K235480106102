# BÁO CÁO BÀI TẬP LỚN - MÔN LẬP TRÌNH WEB
## BÀI TẬP 2: XÂY DỰNG RESTFUL API TRÊN NODE-RED, ĐỊNH TUYẾN REVERSE PROXY VỚI NGINX VÀ TÍCH HỢP GIAO DIỆN WEB

* **Họ và tên:** Nguyễn Duy
* **Biệt danh:** `nguyenduyk23tnut`
* **Mã sinh viên:** `K235480106102`
* **Lớp:** `K59KTP`
* **Tên học phần:** Lập trình Web
* **Tên miền:** `laptrinhwebn4.id.vn` (`web1.laptrinhwebn4.id.vn`, `web2.laptrinhwebn4.id.vn`)
* **Cloudflare Tunnel:** `NguyenDuy`
* **Endpoint API:** `/api/duy`

### 1. Luồng xử lý API trên Node-RED
Luồng 3 node `http in` (`GET /api/duy`) -> `function` (`nodered/flow_api_duy.js`) -> `http response` (`200`), trả về dữ liệu JSON gồm `ok`, `msg`, `ten`, `biet_danh`, `tong_chi_so` và `danh_sach`.

![Flow API /api/duy trên Node-RED](images/bt2_01_nodered_flow.png)

### 2. Cấu hình Nginx Reverse Proxy
Cấu hình `location /api/` với `proxy_pass http://btl_nodered:1880;` trong `nginx/conf.d/default.conf` để chuyển tiếp yêu cầu API qua mạng nội bộ Docker và tránh lỗi CORS/Mixed Content.

![Cấu hình Nginx location /api/](images/bt2_02_nginx_proxy.png)

![Kết quả JSON tại /api/duy](images/bt2_03_api_json.png)

### 3. Giao diện Frontend gọi API bằng `fetch()`
Trang `web1/index.html` gọi `fetch("/api/duy")`, hiển thị thông tin của Nguyễn Duy (`nguyenduyk23tnut`, `K235480106102`, `K59KTP`), bảng dữ liệu và JSON phản hồi.

![Giao diện web1 tải dữ liệu từ API](images/bt2_04_web1_fetch.png)
