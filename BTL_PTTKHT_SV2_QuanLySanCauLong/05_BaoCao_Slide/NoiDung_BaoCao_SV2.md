## 4.2. Biểu đồ luồng dữ liệu (DFD)

Nhóm sử dụng ký pháp **Gane–Sarson** để mô hình hóa luồng di chuyển và xử lý dữ liệu của Hệ thống Quản lý Sân cầu lông qua 03 mức phân rã: **DFD Ngữ cảnh**, **DFD Mức 0** và **DFD Mức 1** (phân rã tiến trình cốt lõi `2.0 Quản lý đặt sân & lịch`).

### 4.2.1. Quy ước ký hiệu và ánh xạ Kho dữ liệu logic sang CSDL

* **Tác nhân ngoài (External Entity — Hình chữ nhật xanh dương):** Gồm 03 tác nhân chính đồng bộ với mô hình Use Case (Mục 5.1): `Khách hàng`, `Nhân viên quản lý`, `Quản trị viên`.
* **Tiến trình (Process — Hình chữ nhật bo góc xanh lá có mã số):** Đặt tên theo cụm động từ nghiệp vụ, bám sát 05 nhóm chức năng cấp 1 từ Biểu đồ phân cấp chức năng (Mục 4.1).
* **Kho dữ liệu (Data Store — Hình chữ nhật mở cạnh phải màu vàng):** Gom nhóm 08 thực thể ở Mục 4.3 thành 05 kho dữ liệu logic để biểu đồ rõ ràng và đúng mức phân tích:

| Mã kho | Tên kho dữ liệu logic | Thực thể / Bảng tương ứng (Mục 4.3 & Chương 7) | Ghi chú nghiệp vụ |
| :---: | :--- | :--- | :--- |
| `D1` | Người dùng | `Users` | Khởi tạo từ tiền điều kiện Đăng ký/Đăng nhập (đồng bộ Mục 5.1); được đọc để xác thực khách hàng và hạng ưu đãi VIP. |
| `D2` | Sân & Bảng giá | `Courts`, `PricingRules` | Lưu danh mục sân, trạng thái hoạt động/bảo trì và quy tắc định giá theo khung giờ, loại ngày. |
| `D3` | Lịch đặt sân | `Bookings` | Lưu thông tin phiên đặt sân, khung giờ giữ lịch, tiền sân chốt và vòng đời trạng thái đơn. |
| `D4` | Sản phẩm & Dịch vụ | `Products`, `BookingServices` | Lưu danh mục đồ bán tiêu hao (`CONSUMABLE`), dụng cụ cho thuê (`RENTAL`), tồn kho và chi tiết dịch vụ theo đơn. |
| `D5` | Hóa đơn & Thanh toán | `Invoices`, `Payments` | Lưu hóa đơn tổng hợp và lịch sử các đợt thu tiền (đặt cọc `DEPOSIT`, tất toán `FINAL`). |

### 4.2.2. Biểu đồ luồng dữ liệu mức Ngữ cảnh (Context Diagram)

*(Chèn ảnh `Hinh_4_2_1_DFD_NguCanh.png` tại đây — Chú thích: Hình 4.2.1. Biểu đồ luồng dữ liệu mức Ngữ cảnh Hệ thống Quản lý Sân cầu lông)*

Biểu đồ ngữ cảnh xác định ranh giới hệ thống với duy nhất tiến trình trung tâm **`0. Hệ thống Quản lý Sân cầu lông`** giao tiếp trực tiếp với 03 tác nhân ngoài qua 17 luồng dữ liệu nghiệp vụ:

* **Khách hàng:** Gửi yêu cầu tra cứu/đặt sân/đổi hủy, yêu cầu gọi dịch vụ và thông tin thanh toán; nhận lại thông tin sân trống, xác nhận lịch, hóa đơn và biên nhận thanh toán.
* **Nhân viên quản lý:** Gửi thông tin cập nhật trạng thái sân tại cơ sở, thực hiện xem lịch/đặt hộ/Check-in/hủy lịch cho khách, lập phiếu ghi nhận dịch vụ và trả đồ thuê, xác nhận thu tiền cọc/tất toán; nhận lại lịch sân, tình trạng tồn kho và trạng thái hóa đơn.
* **Quản trị viên:** Thiết lập danh mục sân – quy tắc bảng giá, quản lý danh mục sản phẩm – nhập kho và gửi yêu cầu thống kê; nhận lại kết quả cập nhật cùng báo cáo doanh thu và công suất sử dụng sân.

### 4.2.3. Biểu đồ luồng dữ liệu Mức 0 (Level 0 DFD)

*(Chèn ảnh `Hinh_4_2_2_DFD_Muc0.png` tại đây — Chú thích: Hình 4.2.2. Biểu đồ luồng dữ liệu Mức 0 Hệ thống Quản lý Sân cầu lông)*

Tiến trình `0` được phân rã thành **05 tiến trình nghiệp vụ chính** tương tác với 05 kho dữ liệu (`D1`–`D5`):

1. **`1.0 Quản lý sân & bảng giá`:** Tiếp nhận cấu hình danh mục sân, bảng giá từ Quản trị viên và thông tin cập nhật trạng thái hoạt động/bảo trì từ Nhân viên quản lý để ghi vào `D2`.
2. **`2.0 Quản lý đặt sân & lịch`:** Xử lý nghiệp vụ lõi gồm tra cứu sân trống, tính tiền sân theo `D1`, `D2`, đối chiếu trùng lịch trên `D3`, tạo đơn giữ sân và xử lý Check-in/đổi/hủy lịch.
3. **`3.0 Quản lý dịch vụ & kho`:** Quản lý danh mục hàng bán – đồ thuê và nhập kho từ Quản trị viên; ghi nhận dịch vụ phát sinh theo phiên đặt sân (`D3`), cập nhật tồn kho và trả đồ thuê vào `D4`.
4. **`4.0 Quản lý thanh toán & hóa đơn`:** Tổng hợp tiền sân (`D3`), tiền dịch vụ (`D4`) và hạng khách hàng (`D1`) để phát hành hóa đơn, ghi nhận các đợt thanh toán cọc/tất toán vào `D5` và xuất biên nhận.
5. **`5.0 Thống kê & báo cáo`:** Đọc dữ liệu tổng hợp từ `D2`, `D3`, `D5` để lập báo cáo doanh thu và tỷ lệ lấp đầy công suất sân gửi Quản trị viên.

### 4.2.4. Biểu đồ luồng dữ liệu Mức 1 — Phân rã tiến trình `2.0 Quản lý đặt sân & lịch`

*(Chèn ảnh `Hinh_4_2_3_DFD_Muc1_DatSan.png` tại đây — Chú thích: Hình 4.2.3. Biểu đồ luồng dữ liệu Mức 1 — Tiến trình 2.0 Quản lý đặt sân & lịch)*

Vì quy trình đặt sân và tránh trùng lịch là nghiệp vụ trọng tâm, tiến trình `2.0` được phân rã tiếp thành **04 tiến trình con**:

* **`2.1 Tra cứu sân trống & lịch sân`:** Đối chiếu danh mục sân (`D2`) với các khung giờ đã đặt (`D3`) để trả về lịch sân trống cho Khách hàng/Nhân viên và chuyển `Khung giờ trống khả dụng` sang `2.2`.
* **`2.2 Tính tiền sân theo bảng giá`:** Tiếp nhận yêu cầu đặt sân/đặt hộ, đọc quy tắc giá theo ngày/giờ từ `D2` và phân hạng khách từ `D1` để chốt `Thông tin đặt sân & tiền sân chốt` chuyển sang `2.3`.
* **`2.3 Tạo đơn & giữ lịch sân`:** Đối chiếu dữ liệu lịch sân hiện có trên `D3` để chống trùng khung giờ, ghi phiên đặt sân mới vào `D3` và gửi xác nhận giữ lịch về Khách hàng/Nhân viên.
* **`2.4 Xử lý Check-in, đổi & hủy lịch`:** Đọc phiên đặt sân hiện tại từ `D3`, ghi thông tin cập nhật trạng thái (`CHECKED_IN`, `CANCELLED` hoặc đổi khung giờ) vào `D3` và phản hồi kết quả xử lý.

### 4.2.5. Kiểm tra cân bằng luồng dữ liệu (Data Flow Balancing)

Toàn bộ biểu đồ tuân thủ chặt chẽ quy tắc không nối sai (*Tác nhân – Tác nhân*, *Kho – Kho*, *Tác nhân – Kho*) và đảm bảo cân bằng luồng dữ liệu tuyệt đối qua cả 03 mức:

| Mức cha (Biên đầu vào / đầu ra) | Mức con (Ánh xạ cân bằng) | Trạng thái |
| :--- | :--- | :---: |
| **Ngữ cảnh (17 luồng với 3 Tác nhân)** | Toàn bộ 17 luồng đều xuất hiện đầy đủ và trùng khớp tên tại 5 tiến trình `1.0`–`5.0` ở **DFD Mức 0**. | Cân bằng |
| `Khách hàng` → `2.0`: *Yêu cầu tra cứu, đặt sân / đổi hủy* | Phân tách thành 3 nhánh con tại **DFD Mức 1**: *Yêu cầu tra cứu sân* (→ `2.1`), *Yêu cầu đặt sân* (→ `2.2`), *Yêu cầu đổi / hủy lịch* (→ `2.4`). | Cân bằng |
| `2.0` → `Khách hàng`: *Thông tin sân trống & xác nhận lịch* | Phân tách thành 3 luồng phản hồi tại **DFD Mức 1**: *Thông tin sân trống & bảng giá* (`2.1` →), *Xác nhận đặt sân* (`2.3` →), *Xác nhận đổi / hủy lịch* (`2.4` →). | Cân bằng |
| `Nhân viên quản lý` → `2.0`: *Yêu cầu xem lịch, đặt hộ, Check-in / hủy* | Phân tách thành 3 nhánh con tại **DFD Mức 1**: *Yêu cầu xem lịch sân* (→ `2.1`), *Yêu cầu đặt hộ* (→ `2.2`), *Yêu cầu Check-in / hủy lịch* (→ `2.4`). | Cân bằng |
| `2.0` → `Nhân viên quản lý`: *Lịch sân & kết quả xử lý đặt sân* | Phân tách thành 3 luồng phản hồi tại **DFD Mức 1**: *Lịch sân hiện tại* (`2.1` →), *Kết quả giữ lịch sân* (`2.3` →), *Kết quả Check-in / hủy lịch* (`2.4` →). | Cân bằng |
| Kho dữ liệu gắn với `2.0`: đọc `D1`, `D2`, `D3` và ghi `D3` | Tại **DFD Mức 1**: `D1` → `2.2`; `D2` → `2.1`, `2.2`; `D3` → `2.1`, `2.3`, `2.4`; và `2.3`, `2.4` → `D3`. | Cân bằng |

---

## 4.3. Phân tích dữ liệu

### 4.3.1. Xác định các thực thể và mô tả nghiệp vụ

Dựa trên phạm vi bài toán Hệ thống Quản lý Sân cầu lông và yêu cầu nghiệp vụ ở Chương 3, nhóm xác định mô hình dữ liệu gồm **08 thực thể cốt lõi**, bao phủ toàn bộ quy trình từ quản lý tài khoản, danh mục sân – bảng giá, đặt sân, sử dụng dịch vụ phụ trợ cho tới lập hóa đơn và thanh toán:

| STT | Tên thực thể | Mô tả vai trò nghiệp vụ |
| :---: | :--- | :--- |
| 1 | `Users` | Lưu thông tin người dùng hệ thống gồm 3 vai trò: Khách hàng (`CUSTOMER`), Nhân viên quản lý (`STAFF`) và Quản trị viên (`ADMIN`), kèm phân hạng khách hàng (`STANDARD`/`VIP` áp dụng cho vai trò `CUSTOMER`) phục vụ chính sách ưu đãi. |
| 2 | `Courts` | Quản lý danh mục sân cầu lông (mã sân, tên sân, loại sân thường/VIP, trạng thái hoạt động hoặc đang bảo trì). |
| 3 | `PricingRules` | Cấu hình bảng giá linh hoạt theo từng sân, loại ngày (ngày thường, cuối tuần, ngày lễ) và từng khung giờ (thấp điểm, giờ thường, cao điểm). |
| 4 | `Bookings` | Lưu thông tin các phiên đặt sân của khách hàng (sân được đặt, ngày chơi, khung giờ, tiền sân chốt tại thời điểm đặt, nhân viên xử lý và vòng đời trạng thái đơn). |
| 5 | `Products` | Quản lý danh mục sản phẩm bán kèm và dụng cụ cho thuê tại sân, phân tách rõ hàng tiêu hao (`CONSUMABLE`: nước uống, ống cầu) và đồ cho thuê (`RENTAL`: vợt, giày). |
| 6 | `BookingServices` | Thực thể trung gian lưu chi tiết các sản phẩm/dịch vụ được gọi trong mỗi phiên đặt sân kèm số lượng và đơn giá tại thời điểm phát sinh. |
| 7 | `Invoices` | Lưu thông tin hóa đơn tổng hợp tương ứng với một phiên đặt sân (tiền sân, tổng tiền dịch vụ, chiết khấu, tổng thanh toán và trạng thái thu tiền). |
| 8 | `Payments` | Ghi nhận từng giao dịch thanh toán thực tế cho hóa đơn (hỗ trợ thanh toán nhiều đợt như đặt cọc trước và tất toán sau giờ chơi theo nhiều phương thức khác nhau). |

### 4.3.2. Mô hình thực thể liên kết (ERD) và quy tắc nghiệp vụ

*(Chèn ảnh `Hinh_4_3_1_ERD.png` tại đây — Chú thích: Hình 4.3.1. Mô hình thực thể liên kết (ERD) Hệ thống Quản lý Sân cầu lông)*

Các mối quan hệ và quy tắc bản số trong mô hình ERD được xác định như sau:

- **`Users` (1) — (0..N) `Bookings` *(đặt)*:** Một khách hàng có thể thực hiện nhiều lượt đặt sân; mỗi lượt đặt sân bắt buộc thuộc về đúng một khách hàng (`customer_id`).
- **`Users` (0..1) — (0..N) `Bookings` *(xác nhận)*:** Một nhân viên có thể tạo hộ hoặc tiếp nhận nhiều lượt đặt sân; một lượt đặt sân do khách tự đặt trực tuyến có thể chưa gắn nhân viên xử lý (`staff_id` cho phép `NULL`).
- **`Courts` (1) — (0..N) `PricingRules` *(áp dụng)*:** Mỗi sân cầu lông có nhiều quy tắc định giá khác nhau tùy loại ngày và khung giờ; mỗi quy tắc giá thuộc về một sân xác định.
- **`Courts` (1) — (0..N) `Bookings` *(được đặt trong)*:** Một sân có thể được đặt ở nhiều ngày và khung giờ khác nhau; mỗi lượt đặt chỉ gắn với một sân cụ thể.
- **`Bookings` (1) — (0..N) `BookingServices` (0..N) — (1) `Products`:** Quan hệ nhiều–nhiều giữa phiên đặt sân và sản phẩm/dịch vụ được chuẩn hóa thành hai quan hệ 1–N thông qua thực thể trung gian `BookingServices`. Một phiên đặt sân có thể không gọi hoặc gọi nhiều dịch vụ; một sản phẩm có thể xuất hiện ở nhiều phiên đặt khác nhau.
- **`Bookings` (1) — (0..1) `Invoices` *(phát sinh)*:** Mỗi phiên đặt sân phát sinh tối đa một hóa đơn thanh toán (các đơn hủy trước khi thu tiền có thể không phát sinh hóa đơn).
- **`Invoices` (1) — (0..N) `Payments` *(được thanh toán qua)*:** Một hóa đơn có thể gắn với nhiều giao dịch thanh toán (ví dụ: thanh toán tiền cọc khi đặt sân và tất toán phần còn lại sau khi kết thúc giờ chơi).

### 4.3.3. Lược đồ quan hệ (Relational Schema)

*(Chèn ảnh `Hinh_4_3_2_LuocDoQuanHe.png` tại đây — Chú thích: Hình 4.3.2. Lược đồ quan hệ Hệ thống Quản lý Sân cầu lông)*

Quy ước ký hiệu: Khóa chính (**PK**) được **in đậm gạch chân**, khóa ngoại (*FK*) được *in nghiêng*.

1. **`Users`**(<ins>**user_id**</ins>, full_name, phone, email, password_hash, role, customer_tier, is_active, created_at)
   - `PK`: `user_id`
   - `UNIQUE`: `phone`, `email`
   - `NOT NULL`: `full_name`, `phone`, `password_hash`, `role`, `is_active`, `created_at`
   - `CHECK`: `role IN ('CUSTOMER', 'STAFF', 'ADMIN')`, `(role = 'CUSTOMER' AND customer_tier IN ('STANDARD', 'VIP')) OR (role <> 'CUSTOMER' AND customer_tier IS NULL)`

2. **`Courts`**(<ins>**court_id**</ins>, court_code, court_name, court_type, status, description)
   - `PK`: `court_id`
   - `UNIQUE`: `court_code`
   - `NOT NULL`: `court_code`, `court_name`, `court_type`, `status`
   - `CHECK`: `court_type IN ('STANDARD', 'VIP')`, `status IN ('ACTIVE', 'MAINTENANCE', 'INACTIVE')`

3. **`PricingRules`**(<ins>**rule_id**</ins>, *court_id*, day_type, start_time, end_time, price_per_hour, is_active)
   - `PK`: `rule_id`
   - `FK`: `court_id` → `Courts(court_id)`
   - `NOT NULL`: `court_id`, `day_type`, `start_time`, `end_time`, `price_per_hour`, `is_active`
   - `CHECK`: `day_type IN ('WEEKDAY', 'WEEKEND', 'HOLIDAY')`, `end_time > start_time`, `price_per_hour >= 0`

4. **`Bookings`**(<ins>**booking_id**</ins>, *customer_id*, *staff_id*, *court_id*, booking_date, start_time, end_time, court_fee, status, note, created_at)
   - `PK`: `booking_id`
   - `FK`: `customer_id` → `Users(user_id)`, `staff_id` → `Users(user_id)`, `court_id` → `Courts(court_id)`
   - `NOT NULL`: `customer_id`, `court_id`, `booking_date`, `start_time`, `end_time`, `court_fee`, `status`, `created_at`
   - `CHECK`: `end_time > start_time`, `court_fee >= 0`, `status IN ('PENDING', 'CONFIRMED', 'CHECKED_IN', 'COMPLETED', 'CANCELLED')`

5. **`Products`**(<ins>**product_id**</ins>, product_name, product_type, unit, unit_price, stock_quantity, is_active)
   - `PK`: `product_id`
   - `UNIQUE`: `product_name`
   - `NOT NULL`: `product_name`, `product_type`, `unit`, `unit_price`, `stock_quantity`, `is_active`
   - `CHECK`: `product_type IN ('CONSUMABLE', 'RENTAL')`, `unit_price >= 0`, `stock_quantity >= 0`

6. **`BookingServices`**(<ins>**booking_service_id**</ins>, *booking_id*, *product_id*, quantity, unit_price, created_at)
   - `PK`: `booking_service_id`
   - `FK`: `booking_id` → `Bookings(booking_id)`, `product_id` → `Products(product_id)`
   - `NOT NULL`: `booking_id`, `product_id`, `quantity`, `unit_price`, `created_at`
   - `CHECK`: `quantity > 0`, `unit_price >= 0`

7. **`Invoices`**(<ins>**invoice_id**</ins>, *booking_id*, court_amount, service_amount, discount_amount, total_amount, payment_status, issued_at)
   - `PK`: `invoice_id`
   - `FK`: `booking_id` → `Bookings(booking_id)`
   - `UNIQUE`: `booking_id` *(đảm bảo quan hệ 1–1 giữa Booking và Invoice)*
   - `NOT NULL`: tất cả các thuộc tính
   - `CHECK`: `court_amount >= 0`, `service_amount >= 0`, `discount_amount >= 0`, `total_amount >= 0`, `total_amount = court_amount + service_amount - discount_amount`, `payment_status IN ('UNPAID', 'PARTIAL', 'PAID', 'REFUNDED')`

8. **`Payments`**(<ins>**payment_id**</ins>, *invoice_id*, amount, payment_method, payment_type, status, paid_at)
   - `PK`: `payment_id`
   - `FK`: `invoice_id` → `Invoices(invoice_id)`
   - `NOT NULL`: tất cả các thuộc tính
   - `CHECK`: `amount > 0`, `payment_method IN ('CASH', 'BANK_TRANSFER', 'E_WALLET')`, `payment_type IN ('DEPOSIT', 'FINAL')`, `status IN ('PENDING', 'SUCCESS', 'FAILED', 'REFUNDED')`

### 4.3.4. Đánh giá chuẩn hóa dữ liệu (1NF – 2NF – 3NF) và xử lý nghiệp vụ đặc thù

- **Đạt chuẩn 1NF (First Normal Form):** Mọi thuộc tính trong cả 8 quan hệ đều chứa giá trị đơn (nguyên tố), không có nhóm thuộc tính lặp. Các quy tắc giá theo nhiều khung giờ được tách sang `PricingRules` và các đợt thanh toán nhiều lần được tách sang `Payments` thay vì nhồi nhiều cột lặp trong `Courts` hay `Invoices`.
- **Đạt chuẩn 2NF (Second Normal Form):** Quan hệ nhiều–nhiều giữa `Bookings` và `Products` đã được tách qua bảng liên kết `BookingServices`. Tất cả 8 bảng đều dùng khóa chính đơn định danh duy nhất nên không tồn tại phụ thuộc hàm bộ phận.
- **Đạt chuẩn 3NF (Third Normal Form):** Không tồn tại phụ thuộc hàm bắc cầu giữa các thuộc tính không khóa trong cùng một bảng (ví dụ: thông tin tên khách hàng hay tên sân không lưu lặp trong `Bookings` hay `Invoices` mà tham chiếu qua khóa ngoại `customer_id`, `court_id`; không lưu cột dẫn xuất `line_total` trong `BookingServices`).
- **Lưu vết giá lịch sử (Price Snapshot):** Thuộc tính `Bookings.court_fee` và `BookingServices.unit_price` không phải dữ liệu dư thừa vi phạm 3NF mà là **giá trị lịch sử chốt tại thời điểm giao dịch**, đảm bảo khi quản trị viên điều chỉnh đơn giá mới trong `PricingRules` hoặc `Products`, số tiền của các đơn cũ và báo cáo doanh thu quá khứ không bị sai lệch. Riêng `Invoices.total_amount` được lưu có chủ đích để phục vụ đối soát kế toán và tối ưu báo cáo, được bảo vệ nhất quán bằng ràng buộc `CHECK (total_amount = court_amount + service_amount - discount_amount)`.
- **Phân tách hàng tiêu hao và đồ cho thuê:** Thuộc tính `Products.product_type` phân biệt rõ `CONSUMABLE` (nước uống, ống cầu — trừ vĩnh viễn vào `stock_quantity` khi chốt đơn) và `RENTAL` (vợt, giày — quản lý theo số lượng khả dụng và hoàn trả sau giờ chơi), tránh nhầm lẫn nghiệp vụ tồn kho.
---

# 7. Thiết kế Cơ sở dữ liệu

Hệ thống Quản lý Sân cầu lông lựa chọn hệ quản trị cơ sở dữ liệu quan hệ **PostgreSQL** làm nền tảng lưu trữ vật lý nhờ khả năng hỗ trợ mạnh mẽ các ràng buộc toàn vẹn nâng cao (đặc biệt là `EXCLUDE USING gist` xử lý giao khoảng thời gian), Partial Index tối ưu dung lượng và cơ chế giao dịch tuân thủ chặt chẽ chuẩn ACID.

## 7.1. Ánh xạ lược đồ quan hệ sang CSDL vật lý (Từ điển dữ liệu)

Từ 08 quan hệ chuẩn hóa 3NF ở Mục 4.3, nhóm ánh xạ sang 08 bảng vật lý trong PostgreSQL với quy ước khóa chính tự tăng chuẩn `INT GENERATED BY DEFAULT AS IDENTITY`, tiền tệ dùng `NUMERIC(12,2)` (tránh sai số dấu phẩy động của `FLOAT`), và thiết lập chính sách tham chiếu `ON UPDATE CASCADE / ON DELETE RESTRICT` nhằm bảo toàn dữ liệu lịch sử giao dịch.

### 1. Bảng `Users` (Người dùng hệ thống)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `user_id` | `INT` | `PK`, `IDENTITY` | Mã định danh người dùng |
| `full_name` | `VARCHAR(100)` | `NOT NULL` | Họ và tên đầy đủ |
| `phone` | `VARCHAR(15)` | `NOT NULL`, `UNIQUE` | Số điện thoại (dùng tra cứu & đăng nhập) |
| `email` | `VARCHAR(100)` | `UNIQUE`, `NULL` | Địa chỉ email nhận xác nhận đặt sân |
| `password_hash` | `VARCHAR(255)` | `NOT NULL` | Mật khẩu đã băm bằng thuật toán an toàn (bcrypt) |
| `role` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'CUSTOMER'`, `CHECK` | Vai trò: `CUSTOMER`, `STAFF`, `ADMIN` |
| `customer_tier` | `VARCHAR(20)` | `NULL`, `CHECK` | Hạng khách hàng: `STANDARD` hoặc `VIP` khi `role = 'CUSTOMER'`; `NULL` với `STAFF`/`ADMIN` |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Trạng thái kích hoạt / khóa tài khoản |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Thời điểm tạo tài khoản |

### 2. Bảng `Courts` (Danh mục sân cầu lông)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `court_id` | `INT` | `PK`, `IDENTITY` | Mã định danh sân |
| `court_code` | `VARCHAR(20)` | `NOT NULL`, `UNIQUE` | Mã sân hiển thị (VD: `S01`, `S02`) |
| `court_name` | `VARCHAR(100)` | `NOT NULL` | Tên sân cầu lông |
| `court_type` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'STANDARD'`, `CHECK` | Phân loại sân: `STANDARD`, `VIP` |
| `status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'ACTIVE'`, `CHECK` | Trạng thái: `ACTIVE`, `MAINTENANCE`, `INACTIVE` |
| `description` | `TEXT` | `NULL` | Mô tả mặt thảm, ánh sáng, ghi chú kỹ thuật |

### 3. Bảng `PricingRules` (Quy tắc bảng giá theo khung giờ)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `rule_id` | `INT` | `PK`, `IDENTITY` | Mã quy tắc giá |
| `court_id` | `INT` | `FK → Courts(court_id)`, `NOT NULL` | Sân áp dụng quy tắc giá |
| `day_type` | `VARCHAR(20)` | `NOT NULL`, `CHECK` | Loại ngày: `WEEKDAY`, `WEEKEND`, `HOLIDAY` |
| `start_time` | `TIME` | `NOT NULL` | Giờ bắt đầu áp dụng khung giá |
| `end_time` | `TIME` | `NOT NULL`, `CHECK (end_time > start_time)` | Giờ kết thúc áp dụng khung giá |
| `price_per_hour` | `NUMERIC(12,2)` | `NOT NULL`, `CHECK (>= 0)` | Đơn giá thuê sân theo giờ (VNĐ) |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Trạng thái áp dụng quy tắc |

### 4. Bảng `Bookings` (Phiên đặt sân)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `booking_id` | `INT` | `PK`, `IDENTITY` | Mã định danh phiên đặt sân |
| `customer_id` | `INT` | `FK → Users(user_id)`, `NOT NULL` | Khách hàng đặt sân |
| `staff_id` | `INT` | `FK → Users(user_id)`, `NULL` | Nhân viên tạo hộ/xử lý (`NULL` nếu đặt online) |
| `court_id` | `INT` | `FK → Courts(court_id)`, `NOT NULL` | Sân cầu lông được đặt |
| `booking_date` | `DATE` | `NOT NULL` | Ngày chơi cầu lông |
| `start_time` | `TIME` | `NOT NULL` | Giờ bắt đầu phiên chơi |
| `end_time` | `TIME` | `NOT NULL`, `CHECK (end_time > start_time)` | Giờ kết thúc phiên chơi |
| `court_fee` | `NUMERIC(12,2)` | `NOT NULL`, `CHECK (>= 0)` | Tiền sân chốt tại thời điểm đặt (price snapshot) |
| `status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'PENDING'`, `CHECK` | `PENDING`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED` |
| `note` | `TEXT` | `NULL` | Ghi chú thêm của khách hoặc nhân viên |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Thời điểm tạo đơn đặt sân |

### 5. Bảng `Products` (Sản phẩm bán kèm & dụng cụ cho thuê)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `product_id` | `INT` | `PK`, `IDENTITY` | Mã sản phẩm/dịch vụ |
| `product_name` | `VARCHAR(100)` | `NOT NULL`, `UNIQUE` | Tên sản phẩm (nước uống, ống cầu, vợt thuê...) |
| `product_type` | `VARCHAR(20)` | `NOT NULL`, `CHECK` | Phân loại: `CONSUMABLE` (bán đứt), `RENTAL` (cho thuê) |
| `unit` | `VARCHAR(20)` | `NOT NULL` | Đơn vị tính (Chai, Ống, Cây, Đôi...) |
| `unit_price` | `NUMERIC(12,2)` | `NOT NULL`, `CHECK (>= 0)` | Đơn giá niêm yết hiện hành (VNĐ) |
| `stock_quantity` | `INT` | `NOT NULL`, `DEFAULT 0`, `CHECK (>= 0)` | Số lượng tồn kho / số lượng sẵn sàng cho thuê |
| `is_active` | `BOOLEAN` | `NOT NULL`, `DEFAULT TRUE` | Trạng thái còn kinh doanh hay ngừng bán |

### 6. Bảng `BookingServices` (Chi tiết dịch vụ theo phiên đặt sân)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `booking_service_id` | `INT` | `PK`, `IDENTITY` | Mã chi tiết dịch vụ |
| `booking_id` | `INT` | `FK → Bookings(booking_id)`, `NOT NULL` | Phiên đặt sân gọi dịch vụ |
| `product_id` | `INT` | `FK → Products(product_id)`, `NOT NULL` | Sản phẩm/dịch vụ được gọi |
| `quantity` | `INT` | `NOT NULL`, `CHECK (> 0)` | Số lượng gọi |
| `unit_price` | `NUMERIC(12,2)` | `NOT NULL`, `CHECK (>= 0)` | Đơn giá chốt tại thời điểm gọi (price snapshot) |
| `created_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Thời điểm ghi nhận gọi dịch vụ |

### 7. Bảng `Invoices` (Hóa đơn thanh toán)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `invoice_id` | `INT` | `PK`, `IDENTITY` | Mã hóa đơn |
| `booking_id` | `INT` | `FK → Bookings(booking_id)`, `UNIQUE`, `NOT NULL` | Phiên đặt sân tương ứng (đảm bảo quan hệ 1–1) |
| `court_amount` | `NUMERIC(12,2)` | `NOT NULL`, `DEFAULT 0`, `CHECK (>= 0)` | Tổng tiền thuê sân |
| `service_amount` | `NUMERIC(12,2)` | `NOT NULL`, `DEFAULT 0`, `CHECK (>= 0)` | Tổng tiền dịch vụ phát sinh |
| `discount_amount` | `NUMERIC(12,2)` | `NOT NULL`, `DEFAULT 0`, `CHECK (>= 0)` | Số tiền chiết khấu/ưu đãi (khách VIP, khuyến mãi) |
| `total_amount` | `NUMERIC(12,2)` | `NOT NULL`, `DEFAULT 0`, `CHECK` | Tổng phải thu (`court_amount + service_amount - discount_amount`) |
| `payment_status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'UNPAID'`, `CHECK` | `UNPAID`, `PARTIAL`, `PAID`, `REFUNDED` |
| `issued_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Thời điểm phát hành hóa đơn |

### 8. Bảng `Payments` (Lịch sử giao dịch thanh toán)

| Tên cột | Kiểu dữ liệu | Ràng buộc | Mô tả nghiệp vụ |
| :--- | :--- | :--- | :--- |
| `payment_id` | `INT` | `PK`, `IDENTITY` | Mã giao dịch thanh toán |
| `invoice_id` | `INT` | `FK → Invoices(invoice_id)`, `NOT NULL` | Hóa đơn được thanh toán |
| `amount` | `NUMERIC(12,2)` | `NOT NULL`, `CHECK (> 0)` | Số tiền thu trong đợt thanh toán này |
| `payment_method` | `VARCHAR(20)` | `NOT NULL`, `CHECK` | Phương thức: `CASH`, `BANK_TRANSFER`, `E_WALLET` |
| `payment_type` | `VARCHAR(20)` | `NOT NULL`, `CHECK` | Đợt thu: `DEPOSIT` (đặt cọc), `FINAL` (tất toán) |
| `status` | `VARCHAR(20)` | `NOT NULL`, `DEFAULT 'SUCCESS'`, `CHECK` | Trạng thái: `PENDING`, `SUCCESS`, `FAILED`, `REFUNDED` |
| `paid_at` | `TIMESTAMP` | `NOT NULL`, `DEFAULT CURRENT_TIMESTAMP` | Thời điểm thực hiện giao dịch |

*(Chi tiết câu lệnh DDL `CREATE TABLE` đầy đủ được đính kèm trong file nguồn `quan_ly_san_cau_long.sql`).*

---

## 7.2. Thiết kế Chỉ mục (Index) tối ưu truy vấn

Nhóm thiết kế **03 chỉ mục nghiệp vụ cốt lõi** (cùng các chỉ mục khóa ngoại bổ trợ) dựa trên tần suất truy vấn thực tế và quy tắc thứ tự cột trái-sang-phải của B-Tree, đồng thời sử dụng **Partial Index** để giảm dung lượng chỉ mục và hạn chế ảnh hưởng đến tốc độ `INSERT/UPDATE`:

| STT | Tên Index | Bảng & Cột áp dụng | Loại Index | Mục đích & Câu truy vấn được tối ưu |
| :---: | :--- | :--- | :--- | :--- |
| 1 | `idx_bookings_date_court_time` | `Bookings(booking_date, court_id, start_time, end_time)` `WHERE status <> 'CANCELLED'` | Partial Composite B-Tree | Tăng tốc hiển thị lưới lịch toàn bộ sân trong ngày (`WHERE booking_date = $1 AND status <> 'CANCELLED' ORDER BY court_id, start_time`). Loại bỏ các đơn đã hủy khỏi cây chỉ mục giúp cây nhỏ và nhanh hơn; đồng thời bổ trợ cho GiST index của ràng buộc chống trùng lịch. |
| 2 | `idx_pricing_rules_lookup` | `PricingRules(court_id, day_type, start_time, end_time)` `WHERE is_active = TRUE` | Partial Composite B-Tree | Tăng tốc thuật toán tính giá sân động khi khách chọn khung giờ (`WHERE court_id = $1 AND day_type = $2 AND is_active = TRUE`), chỉ lập chỉ mục trên các quy tắc giá còn hiệu lực. |
| 3 | `idx_invoices_issued_status` | `Invoices(issued_at, payment_status)` | Composite B-Tree | Phục vụ truy vấn thống kê báo cáo doanh thu theo ngày/tháng và đối soát công nợ (`WHERE issued_at BETWEEN $1 AND $2 AND payment_status = 'PAID'`), tránh quét toàn bộ bảng (Full Table Scan) khi dữ liệu hóa đơn tích lũy lớn. |

**Ghi chú về đánh đổi (Trade-off):** Vì PostgreSQL không tự động tạo chỉ mục cho cột khóa ngoại (`FK`), nhóm bổ sung 03 chỉ mục đơn trên `Bookings(customer_id)`, `BookingServices(booking_id)` và `Payments(invoice_id)` để tối ưu phép `JOIN` và kiểm tra xóa tham chiếu, nhưng không đánh chỉ mục tràn lan lên các cột ít chọn lọc như `role` hay `is_active` để tránh tăng chi phí ghi dữ liệu.

---

## 7.3. Thiết kế các Ràng buộc toàn vẹn dữ liệu

Ngoài hệ thống khóa chính (`PK`), khóa ngoại (`FK`) và ràng buộc duy nhất (`UNIQUE`), hệ thống áp dụng **04 nhóm ràng buộc toàn vẹn nghiệp vụ cốt lõi** trực tiếp tại tầng CSDL (đảm bảo dữ liệu luôn đúng ngay cả khi có nhiều ứng dụng hoặc luồng truy cập đồng thời):

1. **Ràng buộc chống đặt trùng lịch (Double-Booking) bằng `EXCLUDE USING gist`:**
   * *Vấn đề:* Một `UNIQUE INDEX` thông thường trên `(court_id, booking_date, start_time, end_time)` chỉ chặn được hai đơn trùng khít giờ (VD: 18:00–19:00 và 18:00–19:00) nhưng **không chặn được** hai đơn chồng lấn một phần (VD: 18:00–19:30 và 18:30–20:00).
   * *Giải pháp PostgreSQL:* Sử dụng extension `btree_gist` kết hợp ràng buộc loại trừ trên khoảng thời gian nửa mở `[)`:

     ```sql
     CONSTRAINT ex_bookings_no_overlap
     EXCLUDE USING gist (
         court_id WITH =,
         tsrange(booking_date + start_time, booking_date + end_time, '[)') WITH &&
     ) WHERE (status <> 'CANCELLED')
     ```

   * *Hiệu quả:* Chặn tuyệt đối mọi trường hợp chồng lấn thời gian trên cùng một sân cho các đơn chưa hủy, đồng thời khoảng nửa mở `[)` vẫn cho phép đặt nối tiếp sát giờ (18:00–19:00 và 19:00–20:00). Ràng buộc tương tự (`ex_pricing_no_overlap`) cũng được áp dụng trên `PricingRules` để quản trị viên không thể cấu hình hai mức giá trùng khung giờ trên cùng một sân.

2. **Ràng buộc miền giá trị, phân quyền hạng khách, thứ tự thời gian và công thức hóa đơn (`CHECK`):**
   * Chỉ tài khoản `CUSTOMER` mới có hạng khách (`STANDARD`/`VIP`), còn `STAFF` và `ADMIN` bắt buộc để `customer_tier IS NULL`.
   * Thời gian kết thúc luôn lớn hơn thời gian bắt đầu trên cả `Bookings` và `PricingRules` (`CHECK (end_time > start_time)`).
   * Giá bán, tiền sân, số lượng đặt và số lượng tồn kho không âm (`stock_quantity >= 0`, `quantity > 0`, `unit_price >= 0`, `amount > 0`).
   * Tổng tiền hóa đơn luôn khớp công thức kế toán: `CHECK (total_amount = court_amount + service_amount - discount_amount)`.

3. **Ràng buộc toàn vẹn thanh toán và đồng bộ trạng thái hóa đơn (Trigger `trg_payments_check_and_sync`):**
   * *Quy tắc nghiệp vụ:* Một hóa đơn có thể thu nhiều lần (đặt cọc + tất toán), nhưng tổng số tiền các giao dịch `Payments` có `status = 'SUCCESS'` tuyệt đối không được vượt quá `Invoices.total_amount`.
   * *Cơ chế:* Trigger chạy `AFTER INSERT OR UPDATE OF amount, status OR DELETE` trên `Payments`, khóa dòng hóa đơn tương ứng bằng `SELECT ... FOR UPDATE`, tính tổng tiền đã thu thành công; nếu vượt quá `total_amount` sẽ phát sinh ngoại lệ (`RAISE EXCEPTION`) hủy thao tác, ngược lại tự động đồng bộ `Invoices.payment_status` sang `UNPAID`, `PARTIAL`, `PAID` hoặc `REFUNDED` (khi toàn bộ giao dịch đã hoàn tiền).

4. **Ràng buộc bảo toàn lịch sử giao dịch và phân loại kho (`ON DELETE` & `product_type`):**
   * Áp dụng `ON DELETE RESTRICT` cho các liên kết tới `Users(customer_id)`, `Courts(court_id)`, `Products(product_id)` và `Bookings(booking_id)` trong `Invoices` để không thể xóa cứng khách hàng/sân/sản phẩm đã có lịch sử giao dịch (thay bằng xóa mềm qua cột `is_active` hoặc `status`).
   * Phân loại `Products.product_type IN ('CONSUMABLE', 'RENTAL')` giúp tách bạch hàng tiêu hao (nước uống, ống cầu — trừ kho bán đứt) và dụng cụ cho thuê (vợt, giày — trừ số lượng khả dụng khi giao và cộng hoàn lại khi khách trả lúc checkout).

---

## 7.4. Thiết kế Giao dịch nguyên tử (Atomic Transaction)

### 1. Kịch bản nghiệp vụ lựa chọn

**Quy trình "Tạo phiên đặt sân kèm giữ lịch, gọi dịch vụ trừ kho và ghi nhận thanh toán cọc"** (cài đặt bằng thủ tục `sp_create_booking_with_deposit` chạy trong khối giao dịch `BEGIN ... COMMIT` ở mức cô lập `READ COMMITTED`).

### 2. Luồng thực thi 06 bước và cơ chế chống Phantom Read

```sql
BEGIN;
SET TRANSACTION ISOLATION LEVEL READ COMMITTED;

-- Bước 1: Khóa bi quan (Pessimistic Lock) trên dòng sân ở bảng Courts
-- Tránh lỗi Phantom Read khi khung giờ trên Bookings chưa có bản ghi nào để khóa
SELECT status FROM Courts WHERE court_id = :court_id FOR UPDATE;
-- (Kiểm tra sân tồn tại và status = 'ACTIVE', nếu đang MAINTENANCE thì ROLLBACK)

-- Bước 2: Kiểm tra khung giờ trống trên bảng Bookings
-- (Kết hợp lớp bảo vệ mức cấu trúc ex_bookings_no_overlap)
SELECT 1 FROM Bookings
WHERE court_id = :court_id AND booking_date = :booking_date
  AND status <> 'CANCELLED'
  AND :start_time < end_time AND :end_time > start_time;

-- Bước 3: Tạo bản ghi Bookings ở trạng thái CONFIRMED (giữ lịch)
INSERT INTO Bookings (...) VALUES (...) RETURNING booking_id;

-- Bước 4: (Nếu có gọi dịch vụ) Khóa dòng sản phẩm, kiểm tra & trừ tồn kho
SELECT unit_price, stock_quantity, is_active
FROM Products WHERE product_id = :product_id FOR UPDATE;
-- (Nếu stock_quantity < quantity hoặc ngừng bán -> RAISE EXCEPTION -> ROLLBACK toàn bộ)
UPDATE Products SET stock_quantity = stock_quantity - :quantity WHERE product_id = :product_id;
INSERT INTO BookingServices (booking_id, product_id, quantity, unit_price) VALUES (...);

-- Bước 5: Tạo hóa đơn tương ứng trong Invoices
INSERT INTO Invoices (booking_id, court_amount, service_amount, discount_amount, total_amount, payment_status)
VALUES (...);

-- Bước 6: Ghi nhận thanh toán cọc vào Payments
-- Trigger trg_payments_check_and_sync kiểm tra không vượt tổng tiền và tự cập nhật Invoices thành PARTIAL/PAID
INSERT INTO Payments (invoice_id, amount, payment_method, payment_type, status) VALUES (...);

COMMIT;
-- Nếu xảy ra bất kỳ lỗi nào ở các bước 1–6 (trùng giờ, hết tồn kho, sân bảo trì, thanh toán vượt mức):
-- ROLLBACK toàn bộ giao dịch để không sinh dữ liệu mồ côi.
```

### 3. Phân tích đảm bảo 4 tính chất ACID

- **Tính nguyên tử (Atomicity):** Toàn bộ 6 thao tác (giữ lịch sân, trừ kho sản phẩm, ghi chi tiết dịch vụ, lập hóa đơn, ghi nhận tiền cọc) là một khối không thể tách rời. Ví dụ: nếu bước 3 đã `INSERT` vào `Bookings` thành công nhưng sang bước 4 phát hiện ống cầu trong kho không đủ số lượng, hệ thống lập tức `ROLLBACK` hủy luôn bản ghi `Bookings` vừa tạo — không bao giờ xảy ra tình trạng "đã giữ sân nhưng không có hóa đơn" hay "đã trừ tiền nhưng không giữ được sân".
- **Tính nhất quán (Consistency):** Mọi dữ liệu sau khi `COMMIT` đều thỏa mãn đồng thời các ràng buộc `CHECK`, `FK`, `ex_bookings_no_overlap`, công thức `total_amount` của `Invoices` và tổng tiền `Payments` qua trigger.
- **Tính cô lập (Isolation) và xử lý Phantom Read:** Nếu chỉ dùng `SELECT ... FOR UPDATE` trực tiếp trên bảng `Bookings` cho một khung giờ đang trống, sẽ không có dòng nào bị khóa dẫn đến hiện tượng Phantom Read (hai giao dịch đồng thời cùng thấy trống và cùng chèn gây tranh chấp). Bằng cách khóa dòng sân tương ứng trên bảng `Courts` (`FOR UPDATE`) ngay Bước 1, hai khách cùng bấm đặt Sân 01 vào cùng một mili-giây sẽ được tuần tự hóa theo đúng Sân 01 (khách thứ 2 đợi khách thứ 1 `COMMIT` xong rồi thấy sân đã bị đặt và nhận thông báo lỗi sạch sẽ), trong khi vẫn không khóa nhầm sang các sân khác (Sân 02, Sân 03 vẫn đặt song song bình thường, giữ hiệu năng cao).
- **Tính bền vững (Durability):** Sau khi lệnh `COMMIT` hoàn tất, PostgreSQL ghi nhận bền vững xuống nhật ký WAL (Write-Ahead Logging) trên đĩa cứng; dù máy chủ mất điện ngay sau đó, phiên đặt sân, số lượng kho đã trừ và khoản đặt cọc của khách hàng vẫn được bảo toàn tuyệt đối.

---

# 9. Thiết kế giao diện (Phân hệ Quản lý Sân, Lịch sân & Bảng giá — SV2)

## 9.1. Nguyên tắc thiết kế và tách biệt ngôn ngữ

Phân hệ giao diện do SV2 phụ trách được xây dựng dưới dạng **Prototype HTML/CSS/JavaScript tương tác trực tiếp trên trình duyệt** (lưu tại `04_Prototype_UI/`), bám sát nguyên tắc phân tách rõ hai tầng trong phát triển phần mềm:

* **Tầng hiển thị người dùng (UI):** Sử dụng **100% tiếng Việt tự nhiên**, ẩn hoàn toàn tên bảng/cột và mã trạng thái kỹ thuật để nhân viên trực quầy và quản trị viên dễ thao tác trong thực tế. Tông màu chủ đạo là xanh lá cầu lông (`#15803D`) trên nền trắng sáng (có sẵn bộ chuyển nhanh sang xanh dương đậm `#1E3A8A` để đồng bộ với 04 phân hệ còn lại của nhóm).
* **Tầng dữ liệu và mã nguồn xử lý:** Giữ nguyên cấu trúc và định danh tiếng Anh khớp 100% với CSDL PostgreSQL (`Courts`, `PricingRules`, `Bookings` cùng toàn bộ tên cột và miền giá trị enum), thông qua lớp ánh xạ hiển thị trung gian.

Phân hệ gồm **02 màn hình nghiệp vụ cốt lõi** gắn trực tiếp với tiến trình `1.0 Quản lý sân & bảng giá` và `2.1 Tra cứu sân trống & lịch sân` trong DFD:

1. **Màn hình Quản lý sân & lịch sân theo ngày:** Quản lý danh mục sân, khóa/mở bảo trì và theo dõi ma trận lịch trống theo từng khung giờ.
2. **Màn hình Quản lý bảng giá sân:** Cấu hình đơn giá thuê sân theo sân, loại ngày, khung giờ và kiểm tra hợp lệ chống chồng lấn khung giờ ngay trên biểu mẫu nhập liệu.

## 9.2. Màn hình Quản lý sân & lịch sân theo ngày

*(Chèn ảnh `Hinh_9_1_QuanLySan_LichSan.png` tại đây — Chú thích: Hình 9.1. Prototype Màn hình Quản lý sân và Lưới lịch sân theo ngày)*

| Thành phần giao diện (Tiếng Việt) | Chức năng nghiệp vụ | Ánh xạ tầng CSDL PostgreSQL (Tiếng Anh) |
| :--- | :--- | :--- |
| **Thanh chỉ số KPI (4 thẻ)** | Thống kê nhanh tổng số sân, số sân đang hoạt động, số sân đang bảo trì và số lượt đặt trong ngày đang chọn. | Tổng hợp từ `Courts(status)` và `Bookings(booking_date, status <> 'CANCELLED')`. |
| **Bộ lọc & Bảng danh mục sân** | Tìm theo mã/tên sân; lọc loại sân (*Tiêu chuẩn / VIP*) và trạng thái (*Đang hoạt động / Đang bảo trì / Ngừng hoạt động*); hỗ trợ thêm mới, sửa và khóa/mở bảo trì nhanh. | CRUD trực tiếp trên bảng `Courts`; ánh xạ `STANDARD`/`VIP` và `ACTIVE`/`MAINTENANCE`/`INACTIVE`; kiểm tra `UNIQUE(court_code)` khi lưu. |
| **Lưới lịch sân (05:00 – 22:00)** | Ma trận *Sân × Khung giờ* phân biệt màu trực quan: Trống (xanh nhạt), Đã xác nhận/Đang chơi (xanh đậm), Chờ xác nhận (vàng), Khóa bảo trì (xám khóa cả hàng). | Truy vấn `Bookings` (tối ưu qua chỉ mục `idx_bookings_date_court_time`) kết hợp `Courts.status`. |
| **Thanh chi tiết tương tác** | Chọn ô **Đã đặt** xem mã phiên, khách hàng, khung giờ, tiền sân và trạng thái; chọn ô **Trống** tự tra cứu đơn giá áp dụng theo loại ngày. | Liên kết `Bookings(court_fee, status)` và `PricingRules(day_type, start_time, end_time, price_per_hour)`. |

## 9.3. Màn hình Quản lý bảng giá sân

*(Chèn ảnh `Hinh_9_2_QuanLyBangGia.png` tại đây — Chú thích: Hình 9.2. Prototype Màn hình Quản lý bảng giá theo sân, loại ngày và khung giờ)*

*(Chèn ảnh `Hinh_9_3_Validate_TrungKhungGioGia.png` tại đây — Chú thích: Hình 9.3. Hộp thoại thêm quy tắc giá hiển thị cảnh báo chặn chồng lấn khung giờ)*

* **Bộ lọc đa tiêu chí:** Cho phép quản trị viên lọc danh sách quy tắc theo từng sân (`court_id`), loại ngày (*Thứ 2 – Thứ 6* → `WEEKDAY`, *Cuối tuần* → `WEEKEND`, *Ngày lễ* → `HOLIDAY`) và trạng thái hiệu lực (*Đang áp dụng / Tạm ngưng* → `is_active`).
* **Kiểm tra hợp lệ đồng bộ hai tầng (UI & PostgreSQL):** Trước khi cho phép lưu quy tắc giá mới hoặc chỉnh sửa, biểu mẫu kiểm tra 03 điều kiện và trả về thông báo tiếng Việt rõ ràng cho người dùng:
  1. Giờ kết thúc phải lớn hơn giờ bắt đầu — ánh xạ trực tiếp ràng buộc `chk_pricing_time_order`.
  2. Đơn giá theo giờ không âm — ánh xạ ràng buộc `chk_pricing_price`.
  3. **Chặn chồng lấn khung giờ trên khoảng nửa mở `[start_time, end_time)`** đối với các quy tắc đang áp dụng trên cùng một sân và loại ngày — ánh xạ trực tiếp ràng buộc `ex_pricing_no_overlap` (`EXCLUDE USING gist`) ở Chương 7, đồng thời vẫn cho phép tạo các khung giờ nối tiếp sát nhau (ví dụ `05:00 – 17:00` và `17:00 – 22:00`).
