# BÁO CÁO PHÂN TÍCH VÀ THIẾT KẾ HỆ THỐNG THÔNG TIN

**Đề tài:** Hệ thống Quản lý Đặt sân và Dịch vụ Sân Cầu Lông (`Cầu Lông Pro`)  
**Phiên bản:** Bản đồng bộ lần 1 (`sv5-unified`) — Thống nhất CSDL 8 bảng, Kiến trúc 4 tầng ES Modules, Prototype SV1–SV5 và Tài liệu phân tích thiết kế  
**Ngày cập nhật:** 17/12/2026

---

## 1. GIỚI THIỆU BÀI TOÁN

### 1.1. Bối cảnh tổ chức và nghiệp vụ
Sự phát triển mạnh của phong trào tập luyện cầu lông kéo theo nhu cầu thuê sân tăng cao, đặc biệt vào khung giờ cao điểm buổi tối (17:00–22:00) và hai ngày cuối tuần. Bài toán đặt ra cho một cụm sân cầu lông trong nhà quy mô vừa (6–12 sân thảm tiêu chuẩn và sân VIP), mở cửa liên tục từ 05:00 đến 22:00 hàng ngày. Hoạt động kinh doanh gồm hai mảng gắn kết chặt chẽ:
- **Cho thuê sân theo khung giờ:** Đơn giá thay đổi theo loại sân (`STANDARD` / `VIP`), loại ngày (`WEEKDAY` / `WEEKEND`) và khung giờ (`05:00–17:00`, `17:00–22:00`).
- **Dịch vụ tại quầy:** Bán hàng tiêu hao (`CONSUMABLE`: nước giải khát, ống cầu) và cho thuê dụng cụ (`RENTAL`: vợt, giày) gắn trực tiếp với từng phiên đặt sân.

### 1.2. Mục tiêu của hệ thống mới
1. **Triệt tiêu trùng lịch:** Kiểm tra giao khoảng thời gian `[start_time, end_time)` tự động trên từng sân (`court_id`) và ngày đặt (`booking_date`).
2. **Minh bạch hóa tính cước & chiết khấu:** Tự động tính tiền sân gốc qua nhiều khung giờ, tách minh bạch ưu đãi khách hàng `VIP` (-10%) vào `Invoices.discount_amount`, cộng dồn dịch vụ và lưu vết đơn giá lịch sử.
3. **Kiểm soát chặt tồn kho & đồ thuê:** Tự động trừ/hoàn `Products.stock_quantity` khi gọi/sửa/hủy dịch vụ và chặn tất toán hóa đơn nếu còn đồ thuê chưa trả (`returned_quantity < quantity`).
4. **Hỗ trợ thanh toán nhiều đợt & báo cáo:** Theo dõi tách bạch đặt cọc (`DEPOSIT`) và tất toán (`FINAL`), đồng thời tổng hợp doanh thu thực thu, tiền sân gốc, tiền dịch vụ và chiết khấu theo thời gian/sân.

### 1.3. Phạm vi hệ thống
- **Trong phạm vi:** Quản lý danh mục sân và bảng giá; đặt sân/xác nhận/check-in/đổi lịch/hủy lịch; quản lý sản phẩm, tồn kho, gọi dịch vụ và trả đồ thuê; lập hóa đơn và ghi nhận thanh toán tiền mặt hoặc chuyển khoản; tổng quan vận hành và báo cáo doanh thu.
- **Ngoài phạm vi:** Không tích hợp API cổng thanh toán bên thứ ba (nhân viên đối chiếu chuyển khoản thủ công và ghi nhận `BANK_TRANSFER`); không xây dựng chấm công nhân viên, hóa đơn điện tử thuế hay phân hệ AI Agent gợi ý tự động.

---

## 2. KHẢO SÁT HIỆN TRẠNG

### 2.1. Các bên liên quan (Actors)

| STT | Tác nhân | Vai trò nghiệp vụ | Quyền hạn chính |
| :--- | :--- | :--- | :--- |
| 1 | **Khách hàng** (`CUSTOMER`) | Người chơi vãng lai (`STANDARD`) hoặc khách thân thiết (`VIP`, giảm 10% tiền sân) | Tra cứu lịch sân trống, tự đặt sân, xem/hủy/đổi lịch phiên của mình trước khi check-in |
| 2 | **Nhân viên quản lý** (`STAFF`) | Lễ tân trực quầy chịu trách nhiệm vận hành ca làm việc | Đặt sân hộ khách, xác nhận đơn, check-in, gọi/sửa dịch vụ, nhận lại đồ thuê, lập hóa đơn và thu tiền (cọc/tất toán) |
| 3 | **Quản trị viên** (`ADMIN`) | Chủ cơ sở hoặc quản lý cụm sân (kế thừa quyền của Nhân viên) | Quản lý sân, cấu hình bảng giá, thêm/nhập kho sản phẩm, xem báo cáo doanh thu và kiểm chứng kiến trúc |

### 2.2. Vấn đề tồn tại (As-Is) và hướng giải quyết (To-Be)

| Vấn đề hiện tại (As-Is) | Hệ quả thực tế | Hướng giải quyết của hệ thống mới (To-Be) |
| :--- | :--- | :--- |
| Tiếp nhận qua sổ giấy/Zalo nhiều kênh | Dễ xếp trùng hai nhóm cùng khung giờ hoặc quên mở sân khi hủy | Tập trung lịch tại bảng `Bookings`, khóa `EXCLUDE USING gist` ở PostgreSQL và kiểm tra đồng bộ ở `BookingService` |
| Tính tay tiền sân vắt khung giờ & chiết khấu | Sai số vào giờ cao điểm, dễ sót tiền nước/cầu | `PricingStrategy` tự động chia phút theo khung giờ hiệu lực và tách rõ chiết khấu VIP |
| Không trừ kho tức thời khi gọi nước/cầu | Thất thoát hàng hóa, quên thu hồi vợt thuê lúc khách ra về | `InventoryService` trừ/hoàn kho nguyên tử và chặn tất toán `FINAL` nếu còn vợt chưa trả |
| Ghi nhận cọc rời rạc theo ca | Quên trừ tiền cọc đã chuyển khoản trước | Mỗi phiên có tối đa 1 `Invoices` gắn nhiều `Payments` (`DEPOSIT` / `FINAL`) |
| Tổng hợp cuối ngày bằng Excel thủ công | Không biết sân nào hiệu suất thấp để điều chỉnh giá | Dashboard thời gian thực và báo cáo doanh thu trực tiếp từ hóa đơn `PAID` |

### 2.3. Ràng buộc nghiệp vụ thống nhất (Single Source of Truth)
1. **Khung giờ mở cửa:** `05:00 – 22:00` hàng ngày; mọi phiên đặt sân phải thỏa mãn `end_time > start_time`.
2. **Vòng đời 5 trạng thái Booking:** `PENDING`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED` (khách không đến được ghi nhận là `CANCELLED` kèm ghi chú `NO_SHOW`).
3. **Điều kiện gọi dịch vụ:** Cho phép gọi hoặc giữ trước dịch vụ ở trạng thái `CONFIRMED` và `CHECKED_IN`; khi hủy phiên `CONFIRMED → CANCELLED`, hệ thống tự động hoàn kho toàn bộ dịch vụ chưa sử dụng/chưa trả qua Observer (`EventBus`).
4. **Điều kiện trả đồ thuê:** Hàng `RENTAL` (vợt, giày) bắt buộc phải ghi nhận trả đủ (`returned_quantity = quantity`) trước khi thu khoản tất toán `FINAL`.
5. **Quy ước ngôn ngữ:** Giao diện, sơ đồ phân tích và báo cáo dùng **tiếng Việt**; bảng, cột, enum và mã nguồn dùng **tiếng Anh**.

---

## 3. YÊU CẦU HỆ THỐNG

### 3.1. Yêu cầu chức năng (Functional Requirements)

| Mã FR | Nhóm chức năng | Mô tả yêu cầu chức năng chi tiết | Tác nhân chính |
| :--- | :--- | :--- | :--- |
| **FR-00** | Xác thực & Phân quyền | Đăng nhập bằng Email hoặc Số điện thoại (`password_hash`), kiểm tra `is_active` và phân quyền màn hình theo `CUSTOMER`, `STAFF`, `ADMIN`. | Tất cả |
| **FR-1.1** | 1. Quản lý sân & bảng giá | Thêm/sửa danh mục sân (`court_code` duy nhất, `STANDARD`/`VIP`), khóa/mở trạng thái bảo trì (`ACTIVE`/`MAINTENANCE`). | Quản trị viên |
| **FR-1.2** | | Thiết lập bảng giá theo sân, loại ngày (`WEEKDAY`/`WEEKEND`), khung giờ và đơn giá; chặn chồng lấn khung giờ `[start_time, end_time)`. | Quản trị viên |
| **FR-2.1** | 2. Quản lý đặt sân & lịch | Tra cứu lưới lịch sân trống trực quan theo ngày và loại sân; bấm ô trống chuyển sang đặt sân nhanh. | Tất cả |
| **FR-2.2** | | Tạo đơn đặt sân (tự đặt `PENDING` hoặc nhân viên đặt hộ `CONFIRMED`), tự kiểm tra trùng lịch và báo giá chi tiết. | Khách hàng, Nhân viên |
| **FR-2.3** | | Xác nhận đơn (`PENDING → CONFIRMED`), Check-in (`CONFIRMED → CHECKED_IN`), đổi lịch và hủy đặt sân. | Nhân viên, Khách hàng |
| **FR-3.1** | 3. Quản lý dịch vụ & kho | Thêm mới sản phẩm (`CONSUMABLE`/`RENTAL`), nhập kho (`restock`) và cảnh báo tồn kho thấp (`<= 5`). | Quản trị viên |
| **FR-3.2** | | Gọi/điều chỉnh dịch vụ cho phiên `CONFIRMED`/`CHECKED_IN`, trừ kho tức thời, ghi nhận trả đồ thuê (`returned_quantity`) và hoàn kho tự động khi hủy sân. | Nhân viên |
| **FR-4.1** | 4. Hóa đơn & Thanh toán | Lập/cập nhật hóa đơn duy nhất cho mỗi phiên gồm tiền sân gốc, dịch vụ và chiết khấu VIP (-10%). | Nhân viên |
| **FR-4.2** | | Thu tiền nhiều đợt (`DEPOSIT`/`FINAL`, `CASH`/`BANK_TRANSFER`), chặn tất toán khi còn đồ thuê chưa trả, tự động hoàn thành phiên `CHECKED_IN → COMPLETED` khi `PAID`. | Nhân viên |
| **FR-5.1** | 5. Thống kê & Báo cáo | Dashboard vận hành trong ngày (tổng sân, đang chơi, chờ duyệt, tồn kho thấp) và báo cáo doanh thu theo khoảng ngày/sân (chỉ `ADMIN`). | Nhân viên, Quản trị viên |

### 3.2. Yêu cầu phi chức năng (Non-Functional Requirements)

| Mã | Nhóm chất lượng | Chỉ tiêu định lượng & Ràng buộc |
| :--- | :--- | :--- |
| **NFR-01** | Hiệu năng | 95% truy vấn tra cứu lịch sân và tải Dashboard phản hồi dưới 1,5 giây; thao tác đặt sân và lập hóa đơn dưới 2,0 giây ở tải 30–50 người dùng đồng thời. |
| **NFR-02** | Bảo mật | Mật khẩu băm một chiều (bcrypt/Argon2) ở hệ thống thật, không trả `password_hash` về phiên giao diện; chặn truy cập trang quản trị/báo cáo theo vai trò RBAC. |
| **NFR-03** | Sẵn sàng | Độ sẵn sàng tối thiểu 99,5%/tháng trong khung giờ mở cửa `05:00 – 22:00`. |
| **NFR-04** | Tính dễ sử dụng | Giao diện 100% tiếng Việt, responsive trên cả desktop (≥ 1280px) và di động (≥ 380px), thao tác đặt sân không quá 4 bước. |
| **NFR-05** | Toàn vẹn dữ liệu | 0% xung đột đặt trùng sân nhờ giao dịch ACID (`SELECT ... FOR UPDATE`) và ràng buộc `EXCLUDE USING gist` trên PostgreSQL. |
| **NFR-06** | Khả năng bảo trì | Tách biệt 4 tầng kiến trúc độc lập, giao tiếp qua Interface và áp dụng Strategy + Observer để mở rộng chính sách giá hoặc nơi nhận sự kiện không cần sửa lõi. |

---

## 4. PHÂN TÍCH HỆ THỐNG

### 4.1. Biểu đồ phân cấp chức năng (BFD)

| Tiến trình cấp 1 | Chức năng cấp 2 trực thuộc | Tác nhân tương tác |
| :--- | :--- | :--- |
| **1.0 Quản lý sân & bảng giá** | 1.1 Quản lý danh mục sân; 1.2 Cập nhật bảo trì; 1.3 Cấu hình bảng giá | Quản trị viên |
| **2.0 Quản lý đặt sân & lịch** | 2.1 Tra cứu sân trống; 2.2 Tính giá; 2.3 Tạo/xác nhận đơn; 2.4 Check-in, đổi/hủy lịch | Khách hàng, Nhân viên, Quản trị viên |
| **3.0 Quản lý dịch vụ & kho** | 3.1 Danh mục & nhập kho; 3.2 Gọi/sửa dịch vụ; 3.3 Ghi nhận trả đồ thuê | Nhân viên, Quản trị viên |
| **4.0 Quản lý hóa đơn & thanh toán** | 4.1 Lập/cập nhật hóa đơn; 4.2 Ghi nhận đặt cọc/tất toán | Nhân viên |
| **5.0 Thống kê & báo cáo** | 5.1 Dashboard vận hành ngày; 5.2 Báo cáo doanh thu theo ngày/sân | Nhân viên, Quản trị viên |
| *(Nền tảng)* **FR-00 Tài khoản** | Đăng nhập, kiểm tra trạng thái kích hoạt và phân quyền truy cập | Tất cả |

### 4.2. Biểu đồ luồng dữ liệu (DFD)

Nhóm mô hình hóa luồng dữ liệu theo ký pháp Gane–Sarson qua 3 mức với 5 kho dữ liệu logic: `D1 (Users)`, `D2 (Courts, PricingRules)`, `D3 (Bookings)`, `D4 (Products, BookingServices)`, `D5 (Invoices, Payments)`.

![DFD Mức Ngữ cảnh](../diagrams/Hinh_4_2_1_DFD_NguCanh.png)  
*Hình 4.2.1. Biểu đồ luồng dữ liệu mức Ngữ cảnh.*

![DFD Mức 0](../diagrams/Hinh_4_2_2_DFD_Muc0.png)  
*Hình 4.2.2. Biểu đồ luồng dữ liệu Mức 0.*

![DFD Mức 1 Đặt sân](../diagrams/Hinh_4_2_3_DFD_Muc1_DatSan.png)  
*Hình 4.2.3. Biểu đồ luồng dữ liệu Mức 1 — Phân rã tiến trình 2.0 Quản lý đặt sân & lịch.*

> **Ghi chú đồng bộ:** Khi cập nhật DFD ở lần ghép cuối, tiến trình `4.0` bổ sung luồng cập nhật trạng thái `COMPLETED` vào `D3 (Bookings)`, bước đổi lịch (`2.4`) đọc thêm `D1, D2` để tính lại giá, và kho `D1 (Users)` gắn thêm luồng quản trị tài khoản (tương ứng `FR-00`).

### 4.3. Phân tích dữ liệu & Mô hình thực thể liên kết (ERD 8 bảng chuẩn 3NF)

Hệ thống sử dụng **8 thực thể chuẩn 3NF**, trong đó `Bookings.court_fee` và `BookingServices.unit_price` lưu vết giá lịch sử (Price Snapshot) để thay đổi bảng giá sau này không làm sai lệch hóa đơn cũ; bảng `BookingServices` được bổ sung cột `returned_quantity` phục vụ theo dõi trả đồ thuê.

![ERD 8 bảng đồng bộ](../diagrams/Hinh_4_3_ERD_DongBo.png)  
*Hình 4.3. Mô hình thực thể liên kết (ERD) 8 bảng đã chuẩn hóa và đồng bộ cột `returned_quantity`.*

---

## 5. PHÂN TÍCH HƯỚNG ĐỐI TƯỢNG

### 5.1. Biểu đồ Use Case

Hệ thống có 3 tác nhân chính (`Khách hàng`, `Nhân viên quản lý`, `Quản trị viên` kế thừa `Nhân viên quản lý`). Đăng nhập (`FR-00`) là tiền điều kiện cho các Use Case nghiệp vụ.

![Use Case Đặt sân và Check-in](../diagrams/Hinh_5_1a_UseCase_DatSan.png)  
*Hình 5.1a. Biểu đồ Use Case phân hệ Đặt sân và Check-in.*

![Use Case Dịch vụ, Kho và Thanh toán](../diagrams/Hinh_5_1b_UseCase_DichVu_ThanhToan.png)  
*Hình 5.1b. Biểu đồ Use Case phân hệ Dịch vụ, Kho và Thanh toán.*

![Use Case Quản lý và Báo cáo](../diagrams/Hinh_5_1c_UseCase_QuanLy_BaoCao.png)  
*Hình 5.1c. Biểu đồ Use Case phân hệ Quản lý, Tài khoản và Báo cáo.*

### 5.2. Đặc tả các Use Case cốt lõi

| Mã UC | Tên Use Case | Tác nhân | Tóm tắt luồng chính & Ngoại lệ quan trọng |
| :--- | :--- | :--- | :--- |
| **UC02** | Đặt sân | Khách hàng, Nhân viên | Chọn sân, ngày, giờ → kiểm tra trùng lịch (`checkAvailability`) → báo giá từng khung & chiết khấu VIP (`quotePrice`) → tạo đơn `PENDING` (hoặc `CONFIRMED` nếu nhân viên đặt hộ). Ngoại lệ: trùng giờ hoặc sân bảo trì → từ chối lưu. |
| **UC03** | Hủy / Đổi lịch | Khách hàng, Nhân viên | Chỉ áp dụng khi đơn ở `PENDING` hoặc `CONFIRMED`. Đổi lịch kiểm tra lại trùng giờ và tính lại giá; Hủy chuyển sang `CANCELLED` và kích hoạt hoàn kho dịch vụ qua `EventBus`. |
| **UC06** | Check-in | Nhân viên | Kiểm tra đơn `CONFIRMED` → chuyển sang `CHECKED_IN`. Nếu khách vắng mặt quá giờ, nhân viên hủy đơn kèm ghi chú `NO_SHOW` để giải phóng sân. |
| **UC09** | Gọi dịch vụ | Nhân viên | Chọn phiên `CONFIRMED` hoặc `CHECKED_IN` → kiểm tra tồn kho → lưu `BookingServices` (`returned_quantity = 0`) và trừ `Products.stock_quantity` nguyên tử. |
| **UC10** | Trả vợt thuê | Nhân viên | Áp dụng cho sản phẩm `RENTAL` trên phiên chưa hủy → nhập số lượng trả (không vượt `quantity - returned_quantity`) → tăng `returned_quantity` và hoàn tồn kho. |
| **UC11** | Thanh toán hóa đơn | Nhân viên | Lập/cập nhật hóa đơn (`court + service - discount`). Nếu thu `FINAL` hoặc trả đủ mà còn đồ thuê chưa trả → chặn và yêu cầu thực hiện `UC10` trước. Khi hóa đơn đạt `PAID` và phiên đang `CHECKED_IN` → tự động chuyển phiên sang `COMPLETED`. |
| **UC17** | Xem báo cáo doanh thu | Quản trị viên | Lọc từ ngày–đến ngày → chỉ tính các hóa đơn `PAID` theo ngày giao dịch `SUCCESS` muộn nhất → hiển thị 4 chỉ số tổng quan, biểu đồ theo ngày và bảng theo sân. |

### 5.3. Biểu đồ hoạt động (Activity Diagrams)

![Activity Đặt sân](../diagrams/Hinh_5_2_Activity_DatSan.png)  
*Hình 5.2. Activity Diagram — Đặt sân.*

![Activity Check-in](../diagrams/Hinh_5_3_Activity_CheckIn.png)  
*Hình 5.3. Activity Diagram — Check-in.*

![Activity Gọi dịch vụ](../diagrams/Hinh_5_4_Activity_GoiDichVu.png)  
*Hình 5.4. Activity Diagram — Gọi dịch vụ.*

![Activity Trả vợt thuê](../diagrams/Hinh_5_5_Activity_TraVot.png)  
*Hình 5.5. Activity Diagram — Trả vợt thuê.*

![Activity Thanh toán](../diagrams/Hinh_5_6_Activity_ThanhToan.png)  
*Hình 5.6. Activity Diagram — Thanh toán cuối giờ.*

---

## 6. THIẾT KẾ HỆ THỐNG

### 6.1. Kiến trúc hệ thống (Phân tầng nới lỏng — Relaxed Layered Architecture)

Hệ thống áp dụng **kiến trúc phân tầng nới lỏng** gồm bốn tầng xử lý và một tầng lưu trữ: `Presentation → Application / Service → Domain / Business + Data Access → Database`. "Nới lỏng" cho phép tầng Application gọi thẳng cả tầng Domain lẫn tầng Data Access nhằm tránh các hàm chuyển tiếp rỗng, trong khi giữ nghiêm hai quy tắc:
1. **Composition Root duy nhất:** Tầng Presentation chỉ `import` từ `app/application/container.js`, tuyệt đối không chạm trực tiếp `domain/` hay `data/`.
2. **Domain thuần túy:** Các mô-đun `bookingStatus.js`, `pricingStrategy.js`, `eventBus.js` không phụ thuộc bất kỳ tầng nào khác.

![Kiến trúc phân tầng nới lỏng 4 tầng](../diagrams/Hinh_6_1_KienTruc_4Tang.png)  
*Hình 6.1. Kiến trúc phân tầng nới lỏng và ánh xạ thư mục mã nguồn `app/`.*

| Tầng | Trách nhiệm | Ràng buộc cấm | Tệp mã nguồn trong `app/` |
| :--- | :--- | :--- | :--- |
| **Presentation** | Giao diện SPA tiếng Việt, điều hướng, kiểm soát hiển thị theo vai trò `authService.currentUser()` | Không import trực tiếp từ `data/` hoặc `domain/`; không dùng `innerHTML` cho dữ liệu động | `index.html`, `presentation/styles.css`, `dom.js`, `app.js`, `views/*.js` |
| **Application** | Điều phối Use Case qua 4 Subsystem, quản lý phiên và kết hợp nhiều thao tác | Không chạm tới DOM trình duyệt | `interfaces.js`, `container.js`, `listeners.js`, `authService.js`, `courtService.js`, `bookingService.js`, `inventoryService.js`, `billingService.js` |
| **Domain** | Luật tính giá, vòng đời 5 trạng thái, kiểm tra giao thời gian, kênh sự kiện | Không gọi sang tầng khác | `bookingStatus.js`, `pricingStrategy.js`, `eventBus.js` |
| **Data Access** | CRUD 8 repository trả về bản sao dữ liệu (`structuredClone`), lưu `localStorage` / `sessionStorage` | Không chứa luật nghiệp vụ | `repositories.js` |
| **Database** | Lưu trữ 8 thực thể chuẩn 3NF | — | `mockData.js` (hoặc `database/quan_ly_san_cau_long.sql`) |

### 6.2. Biểu đồ trình tự (Sequence Diagrams) — Bổ sung hoàn chỉnh

#### 6.2.1. Sequence Diagram Đặt sân (`bookingView` → `BookingService`)
Mô tả trọn vẹn luồng kiểm tra sân trống/bảo trì (`alt` báo lỗi khi trùng giờ), tính báo giá qua `PricingStrategy`, lưu đơn đặt sân và phát sự kiện `statusChanged` lên `EventBus`.

![Sequence Diagram Đặt sân](../diagrams/Hinh_6_2a_Sequence_DatSan.png)  
*Hình 6.2a. Biểu đồ trình tự (Sequence Diagram) — Luồng Đặt sân.*

#### 6.2.2. Sequence Diagram Thanh toán & Trả vợt thuê (`serviceBillingView` → `BillingService`)
Mô tả luồng lập/tính lại hóa đơn kèm chiết khấu VIP 10%, vòng lặp thu tiền nhiều đợt (`DEPOSIT` / `FINAL`), chặn tất toán khi còn vợt chưa trả (`getUnreturnedRentals`), và tự động chuyển trạng thái phiên `CHECKED_IN → COMPLETED` khi hóa đơn đạt `PAID`.

![Sequence Diagram Thanh toán](../diagrams/Hinh_6_2b_Sequence_ThanhToan.png)  
*Hình 6.2b. Biểu đồ trình tự (Sequence Diagram) — Luồng Thanh toán hóa đơn.*

### 6.3. Biểu đồ lớp mức thiết kế (Design Class Diagram)

Sơ đồ lớp mức thiết kế kết nối đồng bộ **8 lớp thực thể** (khớp 100% CSDL PostgreSQL) với **4 Interface Subsystem** (`ICourtService`, `IBookingService`, `IInventoryService`, `IBillingService`), lớp **Strategy** (`StandardPricing`, `VipPricing`) và kênh sự kiện **`EventBus`**.

![Class Diagram mức thiết kế](../diagrams/Hinh_6_3_ClassDiagram_ThietKe.png)  
*Hình 6.3. Biểu đồ lớp mức thiết kế (Design Class Diagram) đồng bộ giữa CSDL và mã nguồn `app/`.*

### 6.4. Thiết kế Subsystem và Interface

Tầng Application chia theo miền nghiệp vụ thành **4 Subsystem** giao tiếp qua interface tại `application/interfaces.js`:

| Subsystem (Interface) | Lớp cài đặt | Dữ liệu ghi | Phụ thuộc Subsystem khác |
| :--- | :--- | :--- | :--- |
| **CourtSubsystem** (`ICourtService`) | `CourtService` | `Courts`, `PricingRules` | Không |
| **BookingSubsystem** (`IBookingService`) | `BookingService` | `Bookings` | Không |
| **InventorySubsystem** (`IInventoryService`) | `InventoryService` | `Products`, `BookingServices` | `IBookingService` |
| **BillingSubsystem** (`IBillingService`) | `BillingService` | `Invoices`, `Payments` | `IBookingService`, `IInventoryService` |

![Sơ đồ phụ thuộc Subsystem](../diagrams/Hinh_6_4_Subsystem_Dependency.png)  
*Hình 6.4. Sơ đồ phụ thuộc một chiều giữa các Subsystem và kênh sự kiện `EventBus`.*

![Vòng đời trạng thái Booking](../diagrams/Hinh_6_5_State_Booking.png)  
*Hình 6.5. Sơ đồ vòng đời 5 trạng thái của một phiên đặt sân.*

---

## 7. THIẾT KẾ CƠ SỞ DỮ LIỆU (POSTGRESQL)

Tệp DDL đầy đủ được chuẩn hóa tại `database/quan_ly_san_cau_long.sql`:
- **8 bảng chuẩn 3NF** dùng `INT GENERATED BY DEFAULT AS IDENTITY` và `NUMERIC(12, 2)` cho tiền tệ.
- **3 chỉ mục tối ưu:** `idx_bookings_date_court_time` (Partial B-Tree `WHERE status <> 'CANCELLED'`), `idx_pricing_rules_lookup` (Partial B-Tree `WHERE is_active = TRUE`), `idx_invoices_issued_status` (Composite B-Tree) cùng 3 chỉ mục khóa ngoại.
- **4 nhóm ràng buộc toàn vẹn:**
  1. `EXCLUDE USING gist` (`ex_bookings_no_overlap`, `ex_pricing_no_overlap`) trên khoảng nửa mở `[)` chặn chồng lấn lịch và bảng giá nhưng vẫn cho phép các khung liền kề nhau.
  2. `CHECK` miền giá trị enum, thứ tự thời gian (`end_time > start_time`), công thức hóa đơn (`total_amount = court_amount + service_amount - discount_amount`), và `0 <= returned_quantity <= quantity`.
  3. Trigger `trg_payments_check_and_sync` khóa dòng hóa đơn bằng `FOR UPDATE`, chặn tổng thanh toán `SUCCESS` vượt `total_amount` và tự động đồng bộ `payment_status` (`UNPAID` / `PARTIAL` / `PAID`).
  4. `ON DELETE RESTRICT` bảo toàn lịch sử giao dịch.
- **Giao dịch nguyên tử ACID:** Thủ tục `sp_create_booking_with_deposit` khóa dòng sân trên `Courts` bằng `SELECT ... FOR UPDATE` ngay Bước 1 để triệt tiêu Phantom Read khi khung giờ chưa có dòng dữ liệu nào trên `Bookings`.

---

## 8. DESIGN PATTERNS

### 8.1. Tổng quan

| Tiêu chí | Pattern 1: Strategy + Dependency Injection | Pattern 2: Observer (Publish–Subscribe via EventBus) |
| :--- | :--- | :--- |
| **Vấn đề** | Cách tính tiền sân thay đổi theo hạng khách (`STANDARD` vs `VIP -10%`) và vắt qua nhiều khung giá | Khi phiên đặt sân đổi trạng thái (đặc biệt hủy sân), lịch sân, kho hàng và thông báo đều phải phản ứng |
| **Áp dụng** | `StandardPricing`, `VipPricing` trả `{ grossFee, discountAmount, netFee }`; tiêm `selectPricingStrategy` qua constructor `BookingService` | `BookingService` phát `statusChanged`; `container.js` đăng ký `ScheduleListener`, `InventoryService`, `NotificationListener` |
| **Lợi ích** | Thêm chính sách giá mới không phải sửa `bookingService.js`; tách riêng được chiết khấu vào hóa đơn | Giữ phụ thuộc một chiều cho `BookingSubsystem`; thêm listener mới không sửa `bookingService.js` |
| **Trade-off** | Tăng số lớp và phải cập nhật hàm `selectPricingStrategy` khi thêm hạng mới | Khó lần luồng trực tiếp; lỗi ở listener chỉ log console (`EventBus` cần Transactional Outbox ở bản thật) |

### 8.2. Strategy kết hợp Dependency Injection

![Strategy Pattern + DI](../diagrams/Hinh_8_1_Strategy_DI.png)  
*Hình 8.1. Mô hình Strategy tính giá và tiêm phụ thuộc vào `BookingService`.*

```js
// app/domain/pricingStrategy.js
export class VipPricing extends StandardPricing {
  calculate(booking, rules) {
    const base = super.calculate(booking, rules);
    const discountAmount = this.discountFor(base.grossFee);
    return { grossFee: base.grossFee, discountAmount, netFee: base.grossFee - discountAmount, segments: base.segments };
  }
  discountFor(grossFee) { return Math.round(grossFee * 0.1); }
}
export const selectPricingStrategy = customer =>
  customer?.customer_tier === 'VIP' ? new VipPricing() : new StandardPricing();
```

### 8.3. Observer cài đặt qua `EventBus`

![Observer Pattern qua EventBus](../diagrams/Hinh_8_2_Observer_EventBus.png)  
*Hình 8.2. Cơ chế Observer thông qua kênh sự kiện `EventBus`.*

```js
// app/application/container.js
for (const listener of [schedule, inventoryService, notifications]) {
  eventBus.subscribe('statusChanged', data => listener.onStatusChanged(data));
}
```

Khi một phiên `CONFIRMED` bị hủy (`bookingService.cancel(5)`), `BookingService` lưu trạng thái `CANCELLED` rồi phát `statusChanged`; `InventoryService.onStatusChanged` tự động hoàn kho `quantity - returned_quantity` cho mọi dịch vụ gắn trên phiên đó.

---

## 9. THIẾT KẾ GIAO DIỆN PROTOTYPE HỢP NHẤT (ĐỦ 5 PHÂN HỆ SV1–SV5)

Ứng dụng hợp nhất tại `app/` giữ sườn giao diện quen thuộc của nhóm (Sidebar tối `#0f172a`, nhấn xanh lá `#15803d`, nền `#f8fafc`), kết nối thật qua `container.js` và lưu trạng thái xuyên suốt bằng `localStorage`.

### 9.1. Màn hình Đăng nhập (`loginView.js` — SV5)
Hỗ trợ đăng nhập bằng Email hoặc Số điện thoại, điền nhanh 4 tài khoản mẫu (`ADMIN`, `STAFF`, `CUSTOMER STANDARD`, `CUSTOMER VIP`) và tự động ẩn hiện menu theo vai trò.

![Màn hình Đăng nhập](../screenshots/Hinh_9_1_DangNhap.png)  
*Hình 9.1. Màn hình Đăng nhập Cầu Lông Pro.*

### 9.2. Màn hình Tổng quan & Tra cứu sân trống (`dashboardView.js` — SV1)
Hiển thị 4 thẻ KPI vận hành trong ngày, lưới ma trận lịch sân 05:00–22:00 (bấm trực tiếp ô `Trống` để mở form Đặt sân điền sẵn sân/ngày/giờ), danh sách phiên trong ngày và bảng cảnh báo sản phẩm sắp hết (`<= 5`).

![Màn hình Tổng quan và Tra cứu](../screenshots/Hinh_9_2_TongQuan_TraCuu.png)  
*Hình 9.2. Màn hình Tổng quan vận hành và Lưới tra cứu sân trống.*

### 9.3. Màn hình Quản lý Sân, Bảng giá & Sản phẩm (`courtsPricingView.js` — SV2)
Gồm 3 tab cho Quản trị viên: Danh mục sân (thêm sân, khóa/mở bảo trì), Bảng giá theo khung giờ (tự kiểm tra chặn chồng lấn `[start_time, end_time)` đồng bộ với `ex_pricing_no_overlap`) và Sản phẩm & Nhập kho.

![Màn hình Quản lý Sân và Bảng giá](../screenshots/Hinh_9_3_QuanLySan_BangGia.png)  
*Hình 9.3. Màn hình Quản lý Sân, Bảng giá chống chồng lấn khung giờ và Kho sản phẩm.*

### 9.4. Màn hình Đặt sân & Quản lý phiên chơi (`bookingView.js` — SV3)
Bố cục 2 cột: bên trái đặt sân mới kèm báo giá trực tiếp (hiện rõ `Tiền sân gốc`, `Chiết khấu VIP -10%` và `Dự kiến tiền sân`); bên phải quản lý danh sách phiên và vòng đời `Xác nhận → Check-in → Dịch vụ & Thanh toán / Đổi lịch / Hủy`.

![Màn hình Đặt sân và Chi tiết phiên](../screenshots/Hinh_9_4_DatSan_PhienChoi.png)  
*Hình 9.4. Màn hình Đặt sân và Quản lý chi tiết phiên chơi.*

### 9.5. Màn hình Đơn dịch vụ & Thanh toán (`serviceBillingView.js` — SV4)
Giữ bố cục 3 cột quen thuộc: (1) Chọn phiên & danh mục sản phẩm còn tồn, (2) Đơn dịch vụ & nút `Nhận lại 1` cho đồ thuê `RENTAL`, (3) Hóa đơn minh bạch (tiền sân gốc, dịch vụ, chiết khấu VIP, đã cọc, còn phải thu) kèm chặn tất toán nếu còn đồ thuê chưa trả.

![Màn hình Dịch vụ và Thanh toán](../screenshots/Hinh_9_5_DichVu_ThanhToan.png)  
*Hình 9.5. Màn hình Đơn dịch vụ, Trả vợt thuê và Thanh toán nhiều đợt.*

### 9.6. Màn hình Báo cáo doanh thu (`reportView.js` — SV5)
Chỉ dành cho `ADMIN`. Kỳ mẫu `07/12/2026 – 12/12/2026` tổng hợp chính xác: Thực thu `630.000 đ` = Tiền sân gốc `600.000 đ` + Tiền dịch vụ `50.000 đ` − Chiết khấu VIP `20.000 đ` qua 3 hóa đơn đã tất toán, kèm biểu đồ cột theo ngày và bảng doanh thu theo sân.

![Màn hình Báo cáo doanh thu](../screenshots/Hinh_9_6_BaoCao_DoanhThu.png)  
*Hình 9.6. Màn hình Báo cáo doanh thu và Hiệu suất sử dụng sân.*

### 9.7. Màn hình Kiểm chứng Kiến trúc & Design Patterns (`architectureDemoView.js` — SV5)
Cho phép bấm chạy liên hoàn 3 kịch bản `(a) → (c) → (b)` để kiểm chứng trực tiếp Strategy + DI, Inventory/Trả vợt và Observer hoàn kho qua `EventBus` cùng bảng nhật ký sự kiện thời gian thực.

![Màn hình Kiểm chứng Kiến trúc](../screenshots/Hinh_9_7_KiemChung_KienTruc.png)  
*Hình 9.7. Màn hình Kiểm chứng Kiến trúc và Design Patterns.*

---

## 10. KẾT LUẬN VÀ HƯỚNG PHÁT TRIỂN

### 10.1. Tổng kết
Bản đồng bộ lần 1 (`sv5-unified`) đã khắc phục toàn bộ điểm thiếu và mâu thuẫn giữa các phân hệ: bổ sung trọn vẹn Mục 6.2, Mục 6.3, Mục 9 cho cả 5 thành viên; chuẩn hóa một hợp đồng duy nhất giữa SQL PostgreSQL 8 bảng, ứng dụng 4 tầng ES Modules chạy thật trên trình duyệt và tài liệu phân tích thiết kế.

### 10.2. Hướng phát triển tiếp theo
1. Kết nối backend REST API (Node.js/PostgreSQL) thay cho `localStorage` tại tầng `data/repositories.js` mà không cần sửa tầng Domain và Application.
2. Bổ sung tích hợp VietQR động / Webhook ngân hàng để tự động xác nhận các giao dịch `BANK_TRANSFER`.
3. Áp dụng mẫu Transactional Outbox cho `EventBus` khi triển khai đa tiến trình ở môi trường thực tế.

---

## PHỤ LỤC: PHÂN CÔNG CÔNG VIỆC NHÓM

| Thành viên | Vai trò chính | Nội dung báo cáo & mô hình phụ trách | Phân hệ giao diện trong `app/` |
| :--- | :--- | :--- | :--- |
| **Đoàn Việt Hùng (SV1)** | Khảo sát, Yêu cầu & BFD | Mục 1–3, 4.1 BFD, Mục 10, Phụ lục & tổng hợp báo cáo | `dashboardView.js` (Tổng quan & Tra cứu) |
| **Nguyễn Tiến Dũng (SV2)** | DFD, ERD & CSDL PostgreSQL | Mục 4.2 DFD, 4.3 ERD, Mục 7 CSDL (`quan_ly_san_cau_long.sql`) | `courtsPricingView.js` (Sân, Bảng giá & Kho) |
| **Đặng Tuấn Đạt (SV3)** | Use Case, Activity, Đặt sân | Mục 5.1–5.4, Sequence Đặt sân (Mục 6.2.1) | `bookingView.js` (Đặt sân & Phiên chơi) |
| **Nguyễn Mai Đức (SV4)** | Dịch vụ, Kho, Thanh toán | Đặc tả & Activity DV/TT, Sequence Thanh toán (6.2.2), Class Diagram (6.3) | `serviceBillingView.js` (Dịch vụ & Thanh toán) |
| **Nguyễn Huy Đức (SV5)** | Kiến trúc, Subsystem & Patterns | Mục 6.1 Kiến trúc, 6.4 Subsystem, Mục 8 Patterns & Hợp nhất khung 4 tầng | `loginView.js`, `reportView.js`, `architectureDemoView.js`, `container.js` |
