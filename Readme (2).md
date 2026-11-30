# BÁO CÁO BÀI TẬP LỚN - MÔN LẬP TRÌNH WEB
## BÀI TẬP 2: XÂY DỰNG RESTFUL API TRÊN NODE-RED, CẤU HÌNH REVERSE PROXY VỚI NGINX VÀ TÍCH HỢP GIAO DIỆN WEB BẤT ĐỒNG BỘ

---

### TRANG BÌA & THÔNG TIN ĐỊNH DANH

* **Họ và tên sinh viên:** Nguyễn Duy
* **Biệt danh / Username:** `nguyenduyk23tnut`
* **Mã số sinh viên (MSSV):** `K235480106102`
* **Lớp:** `K59KTP`
* **Đơn vị đào tạo:** Trường Đại học Kỹ thuật Công nghiệp Thái Nguyên (TNUT)
* **Tên học phần:** Lập trình Web
* **Tên miền chính:** `laptrinhwebn4.id.vn`
* **Tên miền phụ triển khai:** `web1.laptrinhwebn4.id.vn`, `web2.laptrinhwebn4.id.vn`
* **Tên Cloudflare Tunnel:** `NguyenDuy`
* **Endpoint RESTful API:** `/api/duy`
* **Thư mục triển khai trên máy ảo Ubuntu:** `~/BTL_Bai2_NguyenDuy_K235480106102`
* **Kho mã nguồn GitHub:** `https://github.com/nguyenduyk23tnut/BTL_Bai2_NguyenDuy_K235480106102`

---

### MỤC LỤC BÁO CÁO

* **Chương 1:** Tổng quan bài toán, mục tiêu và kiến trúc hệ thống Bài tập 2
* **Chương 2:** Tìm hiểu chuyên sâu cơ chế RESTful API, Reverse Proxy và lập trình bất đồng bộ
* **Chương 3:** Phân tích, thiết kế và hiện thực chi tiết các thành phần của hệ thống
* **Chương 4:** Quy trình kiểm thử, xử lý sự cố thực tế và quản lý mã nguồn trên GitHub
* **Chương 5:** Đánh giá kết quả đạt được, hạn chế hiện tại và định hướng phát triển
* **Phụ lục:** Danh mục ảnh minh chứng và bảng tổng hợp cấu hình, endpoint, mã trạng thái

---

## CHƯƠNG 1: TỔNG QUAN BÀI TOÁN, MỤC TIÊU VÀ KIẾN TRÚC HỆ THỐNG BÀI TẬP 2

### 1.1. Bối cảnh thực hiện và mục tiêu của Bài tập 2

Trong quá trình học tập học phần **Lập trình Web**, hạ tầng thực hành của sinh viên **Nguyễn Duy** (`K235480106102`, lớp `K59KTP`, biệt danh `nguyenduyk23tnut`) được xây dựng trên máy ảo Ubuntu Linux chạy trong VMware Workstation, sử dụng Docker để cô lập các dịch vụ cốt lõi và kết nối ra mạng Internet thông qua **Cloudflare Tunnel** mang tên `NguyenDuy` với tên miền `laptrinhwebn4.id.vn`.

Nếu **Bài tập 1** tập trung dựng nền tảng hạ tầng container, cấu hình tên miền phụ (`web1.laptrinhwebn4.id.vn`, `web2.laptrinhwebn4.id.vn`) phục vụ nội dung trang web và thiết lập đường hầm kết nối an toàn, thì **Bài tập 2** giải quyết bước chuyển dịch quan trọng từ website tĩnh sang hệ thống ứng dụng web có giao tiếp API động theo mô hình client-server nhiều tầng:

1. **Xây dựng dịch vụ RESTful API trên Node-RED (`GET /api/duy`):** Thiết kế luồng xử lý HTTP request theo mô hình luồng thông điệp (`msg`) gồm 3 node (`http in` -> `function` -> `http response`), xử lý mảng dữ liệu xoay quanh tên và biệt danh cá nhân của **Nguyễn Duy** (`nguyenduyk23tnut`, `duy_k23`, `nguyenduy_web`), tính toán tổng chỉ số, phân loại mức (`Thấp`, `Trung bình`, `Cao`) và trả về chuẩn JSON UTF-8.
2. **Cấu hình định tuyến Reverse Proxy bằng Nginx (`location /api/`):** Thiết lập chuyển tiếp lưu lượng đường dẫn `/api/` từ máy chủ web Nginx sang container `btl_nodered` trên cổng `1880` trong mạng nội bộ Docker, đồng thời bảo toàn các header HTTP quan trọng (`Host`, `X-Real-IP`, `X-Forwarded-For`, `X-Forwarded-Proto`).
3. **Cập nhật giao diện người dùng gọi API động bằng `fetch()`:** Tích hợp mã HTML, CSS và JavaScript bất đồng bộ (`async/await` + `fetch("/api/duy")`) vào tệp `web1/index.html` để hiển thị hồ sơ sinh viên, trạng thái gọi API, bảng dữ liệu động và nội dung JSON phản hồi trực tiếp từ máy chủ.
4. **Chuẩn hóa tài liệu kỹ thuật và quản trị mã nguồn trên GitHub:** Tách biệt không gian làm việc cho Bài tập 2 tại thư mục `~/BTL_Bai2_NguyenDuy_K235480106102`, cấu hình định danh Git, xác thực qua Personal Access Token và đẩy toàn bộ mã nguồn, cấu hình và báo cáo lên repository `https://github.com/nguyenduyk23tnut/BTL_Bai2_NguyenDuy_K235480106102`.

### 1.2. Kiến trúc tổng thể và luồng dữ liệu đầu cuối

Hệ thống Bài tập 2 được tổ chức theo kiến trúc phân tầng rõ ràng, trong đó mỗi tầng đảm nhiệm một chức năng riêng biệt nhưng phối hợp liền mạch:

* **Tầng trình diễn (Frontend - `web1/index.html`):** Chạy trên trình duyệt của người dùng khi truy cập `https://web1.laptrinhwebn4.id.vn`. Giao diện trình bày thông tin cá nhân của Nguyễn Duy (`nguyenduyk23tnut`, `K235480106102`, `K59KTP`), bảng dữ liệu được sinh động từ kết quả JSON và khối hiển thị JSON thô để phục vụ kiểm thử, đối chiếu.
* **Tầng cổng kết nối & định tuyến (Cloudflare Tunnel `NguyenDuy` + Nginx `btl_nginx`):** Cloudflare cung cấp kết nối HTTPS từ phía người dùng tới tunnel `NguyenDuy` (chạy thông qua container `btl_cloudflared`). Khi yêu cầu đi vào container `btl_nginx`, Nginx phân luồng dựa trên URL: các yêu cầu trang chủ/tài nguyên tĩnh đi vào `location /`, còn các yêu cầu `/api/...` đi vào `location /api/` và được chuyển tiếp nội bộ tới `http://btl_nodered:1880`.
* **Tầng xử lý nghiệp vụ API (Node-RED `btl_nodered`):** Tiếp nhận yêu cầu `GET /api/duy` tại node `http in`, thực thi logic JavaScript trong node `function` để tổng hợp chỉ số và gắn nhãn mức độ, sau đó trả về đối tượng JSON kèm mã trạng thái HTTP `200` thông qua node `http response`.

```text
+-----------------------------------------------------------------------+
|                           TRÌNH DUYỆT WEB                           |
|          https://web1.laptrinhwebn4.id.vn  &  .../api/duy             |
+-----------------------------------+-----------------------------------+
                                    | HTTPS (TLS do Cloudflare quản lý)
                                    v
+-----------------------------------------------------------------------+
|                    MẠNG BIÊN CLOUDFLARE & TUNNEL                      |
|                  Tunnel Name: NguyenDuy (btl_cloudflared)             |
+-----------------------------------+-----------------------------------+
                                    | Mạng Docker nội bộ
                                    v
+-----------------------------------------------------------------------+
|                    REVERSE PROXY NGINX (btl_nginx)                    |
|  server_name web1.laptrinhwebn4.id.vn / web2.laptrinhwebn4.id.vn      |
|   - location /    --> /usr/share/nginx/html/web1/index.html         |
|   - location /api/--> proxy_pass http://btl_nodered:1880              |
+-----------------------------------+-----------------------------------+
                                    | HTTP nội bộ (port 1880)
                                    v
+-----------------------------------------------------------------------+
|                   BACKEND API NODE-RED (btl_nodered)                  |
|   [http in: GET /api/duy] -> [function] -> [http response: 200]     |
+-----------------------------------------------------------------------+
```

### 1.3. Cấu trúc thư mục dự án Bài tập 2

Để tách bạch hoàn toàn với Bài tập 1 và thuận tiện cho việc chấm bài, đối chiếu mã nguồn cũng như bổ sung ảnh minh chứng sau này, cấu trúc thư mục của Bài tập 2 được tổ chức như sau:

```text
BTL_Bai2_NguyenDuy_K235480106102/
├── README.md
├── nginx/
│   └── conf.d/
│       └── default.conf
├── nodered/
│   └── flow_api_duy.js
├── web1/
│   └── index.html
└── images/
    ├── bt2_01_nodered_flow.png
    ├── bt2_02_nginx_proxy.png
    ├── bt2_03_api_json.png
    └── bt2_04_web1_fetch.png
```

---

## CHƯƠNG 2: TÌM HIỂU CHUYÊN SÂU CƠ CHẾ RESTFUL API, REVERSE PROXY VÀ LẬP TRÌNH BẤT ĐỒNG BỘ

### 2.1. RESTful API và chuẩn trao đổi dữ liệu JSON qua HTTP

**REST (Representational State Transfer)** là một phong cách kiến trúc phổ biến cho các dịch vụ web (API) chạy trên nền giao thức HTTP. Khi một API tuân theo các nguyên tắc RESTful cơ bản, các tài nguyên được định danh bằng URI rõ ràng (trong bài này là `/api/duy`), giao tiếp không trạng thái (stateless — mỗi request chứa đủ thông tin cần thiết để xử lý) và sử dụng các phương thức HTTP chuẩn như `GET` để truy vấn dữ liệu.

**JSON (JavaScript Object Notation)** là định dạng dữ liệu văn bản nhẹ, dễ đọc với con người và dễ phân tích cú pháp (parse) với máy móc, đặc biệt tương thích trực tiếp với JavaScript trên trình duyệt và Node-RED. Một điểm rất quan trọng khi trả về JSON chứa tiếng Việt có dấu (như `"Nguyễn Duy"`, `"thành công"`, `"Trung bình"`) qua HTTP là thiết lập đúng header:

```http
Content-Type: application/json; charset=utf-8
```

Việc khai báo rõ `charset=utf-8` giúp trình duyệt, công cụ kiểm thử API và các thư viện phía client giải mã chính xác ký tự Unicode tiếng Việt mà không bị lỗi font hay sai mã hóa.

### 2.2. Mô hình lập trình luồng thông điệp (`msg`) trên Node-RED

Node-RED là môi trường phát triển trực quan dựa trên sự kiện và luồng dữ liệu, rất phù hợp để xây dựng các microservice, API trung gian, webhook và luồng xử lý dữ liệu nhanh gọn. Đơn vị dữ liệu di chuyển giữa các node trong Node-RED là một đối tượng JavaScript gọi là **`msg`**.

Trong luồng API của Bài tập 2, ba node phối hợp theo thứ tự tuyến tính:

1. **Node `http in`:** Đăng ký lắng nghe yêu cầu HTTP theo phương thức `GET` tại đường dẫn `/api/duy`. Khi có request gửi tới, Node-RED khởi tạo đối tượng `msg` mới, gắn thông tin request vào `msg.req` và đối tượng phản hồi vào `msg.res`, sau đó đẩy `msg` sang node tiếp theo.
2. **Node `function`:** Cho phép viết mã JavaScript tùy biến để xử lý dữ liệu. Tại đây, mã nguồn có thể khởi tạo danh sách bản ghi, duyệt phần tử bằng `.map()`, tính tổng tích lũy, phân loại giá trị theo ngưỡng điều kiện, thiết lập `msg.headers` và gán kết quả đầu ra vào `msg.payload`. Cuối hàm bắt buộc phải `return msg;` để chuyển thông điệp đi tiếp.
3. **Node `http response`:** Nhận `msg` đã qua xử lý từ node `function`, sử dụng mã trạng thái HTTP cấu hình sẵn (`200`), áp dụng các header từ `msg.headers` và gửi `msg.payload` (được tuần tự hóa thành chuỗi JSON) về cho phía gọi request.

### 2.3. Cơ chế Reverse Proxy của Nginx và vai trò của `proxy_pass`

Trong kiến trúc web hiện đại, **Reverse Proxy** là máy chủ đứng ở tuyến trước để tiếp nhận yêu cầu từ client và chuyển tiếp tới một hoặc nhiều máy chủ/dịch vụ ứng dụng nằm ở phía sau. Khác với *Forward Proxy* (đứng phía client để đại diện client đi ra ngoài mạng), *Reverse Proxy* đứng phía máy chủ để điều phối và bảo vệ tài nguyên backend.

Khi cấu hình khối `location /api/` với `proxy_pass http://btl_nodered:1880;` trên `btl_nginx`, hệ thống đạt được các lợi ích kỹ thuật sau:

* **Đồng nhất nguồn gốc (Same-Origin Policy):** Giao diện được tải từ `https://web1.laptrinhwebn4.id.vn` và gọi tới `/api/duy` trên cùng tên miền và giao thức. Nhờ đó, trình duyệt không chặn request do chính sách **CORS (Cross-Origin Resource Sharing)** và cũng không phát sinh cảnh báo **Mixed Content** (như khi trang `https://` cố tình gọi trực tiếp tới một địa chỉ `http://` không bảo mật).
* **Tận dụng phân giải tên trong mạng Docker:** Trong mạng nội bộ Docker, tên dịch vụ/container `btl_nodered` được DNS nội bộ của Docker phân giải trực tiếp tới địa chỉ IP của container Node-RED, giúp cấu hình ổn định ngay cả khi địa chỉ IP container thay đổi khi khởi động lại.
* **Bảo toàn thông tin ngữ cảnh request:** Các chỉ thị `proxy_set_header` đảm bảo thông tin gốc của client không bị thất thoát qua lớp proxy:
  * `Host $host;` giữ nguyên tên miền mà người dùng đã truy cập (`web1.laptrinhwebn4.id.vn` hoặc `web2.laptrinhwebn4.id.vn`).
  * `X-Real-IP $remote_addr;` chuyển tiếp địa chỉ IP gần nhất kết nối tới Nginx.
  * `X-Forwarded-For $proxy_add_x_forwarded_for;` lưu chuỗi địa chỉ IP đi qua các lớp proxy/tunnel.
  * `X-Forwarded-Proto $scheme;` cho biết giao thức phía trước (`http` hay `https`).

### 2.4. Lập trình bất đồng bộ trên trình duyệt với `fetch()` và `async/await`

Trên giao diện web, việc lấy dữ liệu từ API qua mạng là một thao tác **bất đồng bộ** vì độ trễ mạng và thời gian xử lý phía máy chủ không thể xác định cố định tại thời điểm viết code. Nếu dùng cách tiếp cận đồng bộ chặn luồng chính, giao diện người dùng sẽ bị đơ trong lúc chờ phản hồi.

API `fetch()` hiện đại giải quyết bài toán này dựa trên `Promise`:

* Khi gọi `const res = await fetch("/api/duy");`, trình duyệt gửi yêu cầu HTTP GET tới `/api/duy` và trả về một `Promise`. Từ khóa `await` giúp tạm dừng việc thực thi các dòng tiếp theo bên trong hàm `async function taiDuLieu()` cho đến khi nhận được phản hồi từ máy chủ mà không làm khóa toàn bộ trang web.
* Thuộc tính `res.ok` cho biết mã trạng thái HTTP có nằm trong dải thành công (`200–299`) hay không. Kiểm tra `if (!res.ok) throw new Error("HTTP " + res.status);` giúp bắt sớm các lỗi như `404` hoặc `502` trước khi cố gắng đọc JSON.
* Phương thức `await res.json()` đọc luồng dữ liệu phản hồi và chuyển đổi chuỗi JSON thành đối tượng JavaScript (`data`), từ đó dễ dàng truy xuất `data.ok`, `data.msg`, `data.ten`, `data.biet_danh`, `data.tong_chi_so` và mảng `data.danh_sach` để dựng bảng HTML động.

---

## CHƯƠNG 3: THIẾT KẾ VÀ HIỆN THỰC CHI TIẾT HỆ THỐNG

### 3.1. Thiết kế cấu trúc dữ liệu phản hồi của endpoint `/api/duy`

Endpoint `GET /api/duy` được thiết kế xoay quanh định danh và biệt danh cá nhân của **Nguyễn Duy** (`nguyenduyk23tnut`, `K235480106102`, `K59KTP`). Cấu trúc đối tượng JSON trả về gồm các trường chính sau:

| Trường JSON | Kiểu dữ liệu | Ý nghĩa |
| :--- | :--- | :--- |
| `ok` | Number | Cờ trạng thái xử lý (`1` biểu thị xử lý thành công). |
| `msg` | String | Thông điệp trạng thái tiếng Việt (`"thành công"`). |
| `ten` | String | Họ và tên sinh viên thực hiện (`"Nguyễn Duy"`). |
| `biet_danh` | String | Biệt danh / tên định danh chính (`"nguyenduyk23tnut"`). |
| `tong_chi_so` | Number | Tổng giá trị `chi_so` của tất cả các mục trong `danh_sach`. |
| `danh_sach` | Array of Object | Danh sách các bản ghi đã được đánh số thứ tự (`stt`) và phân loại mức (`muc`). |

Mỗi phần tử trong mảng `danh_sach` có cấu trúc gồm:
* `stt`: Số thứ tự bắt đầu từ `1`.
* `ten`: `"Nguyễn Duy"`.
* `biet_danh`: Biệt danh tương ứng (`"nguyenduyk23tnut"`, `"duy_k23"`, `"nguyenduy_web"`).
* `mssv`: `"K235480106102"`.
* `lop`: `"K59KTP"`.
* `chi_so`: Giá trị số nguyên (`120`, `250`, `380` -> tổng bằng `750`).
* `muc`: Phân loại dựa trên giá trị `chi_so` (`chi_so >= 300` -> `"Cao"`, `chi_so >= 200` -> `"Trung bình"`, còn lại -> `"Thấp"`).

### 3.2. Hiện thực luồng API trên Node-RED (`nodered/flow_api_duy.js`)

Trong giao diện Node-RED tại `http://localhost:1880`, luồng được dựng trên workspace (`Flow 1`) với 3 node liên kết trực tiếp:

1. **Node `http in`:**
   * Method: `GET`
   * URL: `/api/duy`
   * Name: `GET /api/duy`
2. **Node `function`:**
   * Name: `Xu ly thong tin Nguyen Duy`
   * Nội dung mã (`nodered/flow_api_duy.js`):

```javascript
const danhSach = [
    { ten: "Nguyễn Duy", biet_danh: "nguyenduyk23tnut", mssv: "K235480106102", lop: "K59KTP", chi_so: 120 },
    { ten: "Nguyễn Duy", biet_danh: "duy_k23", mssv: "K235480106102", lop: "K59KTP", chi_so: 250 },
    { ten: "Nguyễn Duy", biet_danh: "nguyenduy_web", mssv: "K235480106102", lop: "K59KTP", chi_so: 380 }
];

let tongChiSo = 0;
const ketQua = danhSach.map((item, idx) => {
    tongChiSo += item.chi_so;
    return {
        stt: idx + 1,
        ten: item.ten,
        biet_danh: item.biet_danh,
        mssv: item.mssv,
        lop: item.lop,
        chi_so: item.chi_so,
        muc: item.chi_so >= 300 ? "Cao" : item.chi_so >= 200 ? "Trung bình" : "Thấp"
    };
});

msg.headers = {
    "Content-Type": "application/json; charset=utf-8"
};

msg.payload = {
    ok: 1,
    msg: "thành công",
    ten: "Nguyễn Duy",
    biet_danh: "nguyenduyk23tnut",
    tong_chi_so: tongChiSo,
    danh_sach: ketQua
};

return msg;
```

3. **Node `http response`:**
   * Status code: `200`
   * Name: `Tra ve JSON`

Sau khi nối dây đầy đủ và bấm **Deploy**, Node-RED kích hoạt endpoint `GET /api/duy` để sẵn sàng nhận yêu cầu.

![Luồng API /api/duy trên Node-RED sau khi cấu hình và Deploy](images/bt2_01_nodered_flow.png)

### 3.3. Hiện thực cấu hình Nginx Reverse Proxy (`nginx/conf.d/default.conf`)

Tệp cấu hình `nginx/conf.d/default.conf` định nghĩa hai khối `server` lắng nghe cổng `80` bên trong container `btl_nginx` cho `web1.laptrinhwebn4.id.vn` và `web2.laptrinhwebn4.id.vn`. Cả hai khối đều có cấu hình `location /` phục vụ giao diện tĩnh và `location /api/` chuyển tiếp sang `http://btl_nodered:1880`:

```nginx
server {
    listen 80;
    server_name web1.laptrinhwebn4.id.vn;

    location / {
        root /usr/share/nginx/html/web1;
        index index.html;
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://btl_nodered:1880;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name web2.laptrinhwebn4.id.vn;

    location / {
        root /usr/share/nginx/html/web2;
        index index.html;
        try_files $uri $uri/ =404;
    }

    location /api/ {
        proxy_pass http://btl_nodered:1880;
        proxy_http_version 1.1;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

Lệnh kiểm tra cú pháp và nạp lại cấu hình không gián đoạn dịch vụ:

```bash
sudo docker exec btl_nginx nginx -t && sudo docker exec btl_nginx nginx -s reload
```

![Cấu hình Nginx location /api/ và kiểm tra reload thành công](images/bt2_02_nginx_proxy.png)

![Kết quả JSON trả về từ https://web1.laptrinhwebn4.id.vn/api/duy](images/bt2_03_api_json.png)

### 3.4. Hiện thực giao diện Frontend (`web1/index.html`)

Giao diện `web1/index.html` gồm hai khối chính:
* **Khối thông tin cá nhân:** Hiển thị `Họ và tên: Nguyễn Duy`, `Biệt danh: nguyenduyk23tnut`, `Mã sinh viên: K235480106102`, `Lớp: K59KTP`, `Tên học phần: Lập trình Web`.
* **Khối dữ liệu từ API (`/api/duy`):** Có nút **Tải dữ liệu** để gọi lại API thủ công, dòng hiển thị trạng thái kết nối, dòng tổng quan (`Tên`, `Biệt danh`, `Tổng chỉ số`), bảng HTML liệt kê từng bản ghi và khối `<pre id="jsonOut">` hiển thị JSON định dạng đẹp (`JSON.stringify(data, null, 2)`). Hàm `taiDuLieu()` được tự động gọi ngay khi sự kiện `DOMContentLoaded` xảy ra.

```html
<!DOCTYPE html>
<html lang="vi">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Nguyễn Duy - nguyenduyk23tnut</title>
  <style>
    body { font-family: Arial, sans-serif; margin: 36px; background: #f8fafc; color: #0f172a; }
    .box { background: #fff; padding: 20px; border-radius: 8px; border: 1px solid #cbd5e1; max-width: 800px; margin-bottom: 18px; }
    button { background: #2563eb; color: #fff; border: none; padding: 9px 16px; border-radius: 6px; cursor: pointer; }
    table { width: 100%; border-collapse: collapse; margin-top: 14px; }
    th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
    th { background: #e2e8f0; }
    pre { background: #0f172a; color: #e2e8f0; padding: 12px; border-radius: 6px; overflow-x: auto; }
  </style>
</head>
<body>
  <div class="box">
    <h1>Web 1 - laptrinhwebn4.id.vn</h1>
    <p><strong>Họ và tên:</strong> Nguyễn Duy</p>
    <p><strong>Biệt danh:</strong> nguyenduyk23tnut</p>
    <p><strong>Mã sinh viên:</strong> K235480106102</p>
    <p><strong>Lớp:</strong> K59KTP</p>
    <p><strong>Tên học phần:</strong> Lập trình Web</p>
  </div>

  <div class="box">
    <h2>Dữ liệu từ API (<code>/api/duy</code>)</h2>
    <button onclick="taiDuLieu()">Tải dữ liệu</button>
    <p id="trangThai"></p>
    <p id="tongQuan"></p>

    <table>
      <thead>
        <tr>
          <th>STT</th>
          <th>Tên</th>
          <th>Biệt danh</th>
          <th>MSSV</th>
          <th>Lớp</th>
          <th>Chỉ số</th>
          <th>Mức</th>
        </tr>
      </thead>
      <tbody id="bangDuLieu">
        <tr><td colspan="7">Đang tải...</td></tr>
      </tbody>
    </table>

    <h3>JSON phản hồi:</h3>
    <pre id="jsonOut">{}</pre>
  </div>

  <script>
    async function taiDuLieu() {
      const trangThai = document.getElementById("trangThai");
      const tongQuan = document.getElementById("tongQuan");
      const bangDuLieu = document.getElementById("bangDuLieu");
      const jsonOut = document.getElementById("jsonOut");

      trangThai.textContent = "Đang gọi /api/duy...";
      try {
        const res = await fetch("/api/duy");
        if (!res.ok) throw new Error("HTTP " + res.status);
        const data = await res.json();
        jsonOut.textContent = JSON.stringify(data, null, 2);

        if (data.ok === 1) {
          trangThai.textContent = "Trạng thái: " + data.msg + " (ok = " + data.ok + ")";
          tongQuan.textContent = "Tên: " + data.ten + " | Biệt danh: " + data.biet_danh + " | Tổng chỉ số: " + data.tong_chi_so;
          bangDuLieu.innerHTML = data.danh_sach.map(row => `
            <tr>
              <td>${row.stt}</td>
              <td>${row.ten}</td>
              <td>${row.biet_danh}</td>
              <td>${row.mssv}</td>
              <td>${row.lop}</td>
              <td>${row.chi_so}</td>
              <td>${row.muc}</td>
            </tr>
          `).join("");
        }
      } catch (e) {
        trangThai.textContent = "Lỗi: " + e.message;
      }
    }

    window.addEventListener("DOMContentLoaded", taiDuLieu);
  </script>
</body>
</html>
```

![Giao diện web1.laptrinhwebn4.id.vn hiển thị dữ liệu lấy từ API /api/duy](images/bt2_04_web1_fetch.png)

---

## CHƯƠNG 4: QUY TRÌNH KIỂM THỬ, XỬ LÝ SỰ CỐ THỰC TẾ VÀ QUẢN LÝ MÃ NGUỒN TRÊN GITHUB

### 4.1. Kịch bản kiểm thử tích hợp hệ thống

1. **Kiểm thử luồng Node-RED và Deploy:** Xác nhận 3 node `http in` -> `function` -> `http response` nối liền mạch, không có cảnh báo thiếu cấu hình bắt buộc, và thao tác **Deploy** hoàn tất không báo lỗi.
2. **Kiểm thử cấu hình Nginx:** Chạy `sudo docker exec btl_nginx nginx -t` để kiểm tra cú pháp tệp `/etc/nginx/nginx.conf` và `/etc/nginx/conf.d/*.conf`, xác nhận `syntax is ok` và `test is successful`, sau đó chạy `nginx -s reload`.
3. **Kiểm thử trực tiếp endpoint API qua HTTPS:** Truy cập `https://web1.laptrinhwebn4.id.vn/api/duy` trên trình duyệt, kiểm tra mã trạng thái `200`, nội dung tiếng Việt hiển thị đúng UTF-8 và giá trị `tong_chi_so` bằng `750` (`120 + 250 + 380`).
4. **Kiểm thử giao diện web qua HTTPS:** Truy cập `https://web1.laptrinhwebn4.id.vn`, xác minh thông tin cá nhân của Nguyễn Duy (`nguyenduyk23tnut`, `K235480106102`, `K59KTP`), bảng 3 dòng dữ liệu được dựng đầy đủ và khối JSON phản hồi khớp với dữ liệu từ `/api/duy`.

### 4.2. Tổng hợp các sự cố thực tế phát sinh và cách khắc phục

* **Thao tác chỉnh sửa, lưu và thoát trong `GNU nano`:** Dùng `Ctrl + K` để xóa dòng nội dung cũ, dán nội dung mới qua chuột phải **Paste** hoặc `Ctrl + Shift + V`, nhấn `Ctrl + O` để mở dòng xác nhận ghi file (`Write to File...`), nhấn `Enter` để xác nhận lưu đúng tên file và nhấn `Ctrl + X` để thoát về Terminal.
* **Lỗi `permission denied` khi kết nối tới `/var/run/docker.sock`:** Khi chạy lệnh `docker exec` với tài khoản `nguyenduy` mà chưa có quyền trực tiếp trên socket Docker của phiên hiện tại, sử dụng `sudo docker exec ...`, đồng thời thêm người dùng vào nhóm `docker` bằng lệnh `sudo usermod -aG docker $USER`.
* **Lỗi `Chưa biết định danh tác giả` khi `git commit`:** Thiết lập `git config --global user.name "Nguyen Duy"` và `git config --global user.email "k235480106102@tnut.edu.vn"`.
* **Xác thực đẩy code (`git push`) qua HTTPS lên GitHub:** Sử dụng **Personal Access Token (classic)** có quyền `repo` tại mục `Password for 'https://nguyenduyk23tnut@github.com':` để đẩy nhánh `main` lên GitHub.

### 4.3. Quy trình quản lý và cập nhật mã nguồn trên GitHub

```bash
cd ~/BTL_Bai2_NguyenDuy_K235480106102
git config --global user.name "Nguyen Duy"
git config --global user.email "k235480106102@tnut.edu.vn"
git init
git branch -M main
git add .
git commit -m "Bai tap 2 - Nguyen Duy K235480106102 K59KTP"
git remote add origin https://github.com/nguyenduyk23tnut/BTL_Bai2_NguyenDuy_K235480106102.git
git push -u origin main
```

Khi bổ sung thêm ảnh minh chứng vào thư mục `images/` sau khi chụp xong:

```bash
cd ~/BTL_Bai2_NguyenDuy_K235480106102
git add images/
git commit -m "Them anh minh chung Bai tap 2"
git push
```

---

## CHƯƠNG 5: ĐÁNH GIÁ KẾT QUẢ ĐẠT ĐƯỢC, HẠN CHẾ HIỆN TẠI VÀ ĐỊNH HƯỚNG PHÁT TRIỂN

### 5.1. Đánh giá kết quả đạt được
* **Vận hành thông suốt chuỗi kết nối động:** Dữ liệu từ Node-RED (`GET /api/duy`) đi qua Nginx Reverse Proxy (`location /api/` -> `proxy_pass http://btl_nodered:1880`) và Cloudflare Tunnel (`NguyenDuy`) để hiển thị lên trang `https://web1.laptrinhwebn4.id.vn` ổn định.
* **Đảm bảo tính nhất quán dữ liệu và định danh:** Toàn bộ dữ liệu phản hồi, giao diện và tài liệu đều bám sát thông tin của sinh viên **Nguyễn Duy** (`nguyenduyk23tnut`, `K235480106102`, `K59KTP`).
* **Tách biệt kho lưu trữ rõ ràng:** Repository `BTL_Bai2_NguyenDuy_K235480106102` tách riêng khỏi các bài tập khác, thuận tiện cho việc quản lý phiên bản và nộp bài.

### 5.2. Hạn chế hiện tại
* Dữ liệu hiện đang khởi tạo trực tiếp trong node `function` của Node-RED thay vì truy vấn từ cơ sở dữ liệu MariaDB.
* Endpoint `/api/duy` hiện mới phục vụ phương thức truy vấn `GET`.
* Các ảnh minh chứng được cập nhật bổ sung vào thư mục `images/` sau khi hoàn tất đẩy cấu hình và mã nguồn lên GitHub.

### 5.3. Định hướng phát triển tiếp theo
1. **Kết nối cơ sở dữ liệu MariaDB:** Tích hợp node truy vấn CSDL trong Node-RED để đọc và ghi dữ liệu động thay cho mảng cố định trong `function`.
2. **Mở rộng đầy đủ các phương thức RESTful CRUD:** Bổ sung thêm các endpoint cho `POST`, `PUT`, `DELETE` và gắn biểu mẫu tương tác trực tiếp trên giao diện web.
3. **Chuẩn hóa xử lý lỗi:** Bổ sung node `catch` và `debug` có kiểm soát trong Node-RED, chuẩn hóa cấu trúc phản hồi lỗi JSON cho từng mã trạng thái HTTP.

---

## PHỤ LỤC: DANH MỤC ẢNH MINH CHỨNG VÀ BẢNG TRA CỨU NHANH

### A. Danh mục ảnh minh chứng Bài tập 2 (lưu tại thư mục `images/`)

| Tên tệp ảnh | Nội dung minh chứng | Vị trí tham chiếu trong báo cáo |
| :--- | :--- | :--- |
| `images/bt2_01_nodered_flow.png` | Luồng 3 node (`http in` `GET /api/duy` -> `function` -> `http response` `200`) trên Node-RED sau khi Deploy. | Mục 3.2 |
| `images/bt2_02_nginx_proxy.png` | Cấu hình `location /api/` trỏ tới `http://btl_nodered:1880` trong `default.conf` và kết quả `nginx -t` / `nginx -s reload`. | Mục 3.3 |
| `images/bt2_03_api_json.png` | Kết quả truy cập trực tiếp `https://web1.laptrinhwebn4.id.vn/api/duy` qua HTTPS hiển thị JSON UTF-8. | Mục 3.3 / 4.1 |
| `images/bt2_04_web1_fetch.png` | Giao diện `https://web1.laptrinhwebn4.id.vn` hiển thị thông tin Nguyễn Duy (`nguyenduyk23tnut`) và bảng dữ liệu tải từ API. | Mục 3.4 / 4.1 |

### B. Bảng tra cứu nhanh các thông số cấu hình chính

| Hạng mục | Giá trị sử dụng trong Bài tập 2 |
| :--- | :--- |
| Sinh viên / Biệt danh | Nguyễn Duy — `nguyenduyk23tnut` |
| MSSV / Lớp / Học phần | `K235480106102` — `K59KTP` — Lập trình Web |
| Tên miền & Tunnel | `laptrinhwebn4.id.vn` (`web1`, `web2`) — Tunnel `NguyenDuy` |
| Endpoint API | `GET /api/duy` |
| Dịch vụ proxy nội bộ | `http://btl_nodered:1880` (qua `btl_nginx` trên cổng `80`) |
| Mã trạng thái HTTP thành công | `200` (`ok: 1`, `msg: "thành công"`) |
| Repository GitHub | `https://github.com/nguyenduyk23tnut/BTL_Bai2_NguyenDuy_K235480106102` |