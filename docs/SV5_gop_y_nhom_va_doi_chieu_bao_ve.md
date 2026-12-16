# Góp ý hoàn thiện báo cáo nhóm & Bảng đối chiếu bảo vệ (SV5)

Tài liệu này tổng hợp từ việc đối chiếu trực tiếp giữa mã nguồn/tài liệu trên nhánh `sv5` với các nhánh `main`, `sv1`, `sv2`, `sv3`, `sv4` (ngày `16/12/2026`).

---

## Phần A. Checklist góp ý vá báo cáo `PTTKHT20261FINAL.docx` gửi nhóm

### 1. Gửi SV1 — Đoàn Việt Hùng (người ghép báo cáo tổng)
- [ ] **Bổ sung Mục 6.2 (Sequence Diagrams) và Mục 6.3 (Class Diagram mức thiết kế):** Bản `PTTKHT20261FINAL.docx` hiện nhảy thẳng từ Mục `6.1` sang Mục `6.4`. Cần lấy nội dung `04-sequence.md`, `05-class.md` và hình từ nhánh `sv4` (`SV4_models.puml` / `BaoCao_SV4_SanCauLong.docx`), cùng Sequence Đặt sân từ SV3 để ghép vào.
- [ ] **Bổ sung phần còn thiếu ở Mục 9 (Thiết kế giao diện):** `FINAL` hiện mới có màn hình của SV2 (`9.1–9.3`) và SV5 (`9.4–9.7`). Cần bổ sung mô tả + ảnh chụp cho màn hình của **SV1** (Tổng quan, Tra cứu sân trống), **SV3** (Đặt sân, Chi tiết phiên) và **SV4** (Đơn dịch vụ, Thanh toán) — thực tế SV1 đã gộp đủ các màn hình này trong `origin/sv1:PTTKHT2026.html`.
- [ ] **Kiểm tra lại ảnh sơ đồ của SV5 trong Word:** Đảm bảo 6 sơ đồ Mermaid ở Mục `6.1`, `6.4` và Mục `8` đã được xuất ảnh rõ nét và đánh số hình khớp với mục lục/chú thích.
- [ ] **Chốt nhóm chức năng tài khoản & phân quyền:** Bổ sung mô tả nhóm chức năng Đăng nhập / Quản lý tài khoản vào phần phân rã hoặc ghi chú rõ quy ước tiền điều kiện `FR-00` thống nhất với Mục 4.1 và 4.2.

### 2. Gửi SV2 — Nguyễn Tiến Dũng (DFD, ERD, CSDL)
- [ ] **Bổ sung cột `returned_quantity` vào bảng `BookingServices`:** Trong `quan_ly_san_cau_long.sql` và Mục 4.3/7 của `FINAL` hiện chưa có cột `returned_quantity` (`INT NOT NULL DEFAULT 0`, `CHECK (0 <= returned_quantity AND returned_quantity <= quantity)`), khiến nghiệp vụ `Trả vợt thuê` (trả từng phần/toàn bộ) thiếu chỗ lưu trạng thái hoàn trả ở tầng CSDL.
- [ ] **Cập nhật DFD cho luồng tài khoản và đổi lịch:** DFD Mức 0 hiện có 5 tiến trình `1.0–5.0` khiến kho `D1 (Users)` chỉ được đọc mà chưa có tiến trình ghi (`6.0 Quản lý tài khoản`, và cập nhật tương ứng ở DFD Ngữ cảnh); đồng thời bổ sung luồng đọc `D1, D2` vào bước đổi lịch (`2.4`) để tính lại giá.
- [ ] **Bổ sung cập nhật trạng thái hoàn thành vào `D3` ở tiến trình `4.0`:** Khi hóa đơn tất toán đủ (`PAID`), trạng thái phiên đặt sân trên `D3 (Bookings)` chuyển sang `COMPLETED`.

### 3. Gửi SV3 — Đặng Tuấn Đạt (Use Case, Activity, Analysis Classes, Đặt sân)
- [ ] **Bổ sung Sequence Diagram Đặt sân cho Mục 6.2:** Trên nhánh `sv3` hiện có Use Case, Activity và Class phân tích (`Mục 5.docx`), chưa có Sequence Diagram cho luồng Đặt sân để ghép vào Mục 6.2.
- [ ] **Sửa nhầm lẫn trạng thái `PAID` và `NO_SHOW` trong đặc tả Use Case:**
  - Ở `UC11 – Thanh toán hóa đơn`: hậu điều kiện đang ghi *"chuyển phiên sang PAID"* — cần sửa thành **phiên đặt sân chuyển sang `COMPLETED`, hóa đơn chuyển sang `PAID`** (khớp 5 trạng thái trong CSDL).
  - Ở `UC06 – Check-in`: luồng thay thế ghi `NO_SHOW`, nhưng CSDL `Bookings.status` chỉ có 5 giá trị (`PENDING, CONFIRMED, CHECKED_IN, COMPLETED, CANCELLED`). Cần thống nhất: hoặc coi khách không đến là tự động `CANCELLED` kèm ghi chú `note`, hoặc thống nhất thêm `NO_SHOW` vào `CHECK` của CSDL.
- [ ] **Chuẩn hóa tác nhân và nhánh phụ ở Use Case:** Nối `Nhân viên quản lý` với `Đặt sân` và `Xem lịch sân trống` (đặt hộ qua điện thoại/quầy); tách rõ `Hủy đặt sân` và `Đổi lịch` (kèm `«include» Kiểm tra sân trống` và `Tính giá sân`).

### 4. Gửi SV4 — Nguyễn Mai Đức (Dịch vụ, Kho, Thanh toán)
- [ ] **Gửi phần Mục 6.2 và 6.3 cho SV1 ghép vào `FINAL`:** Đã có đủ trên nhánh `sv4` (`04-sequence.md`, `05-class.md`, `BaoCao_SV4_SanCauLong.docx`), chỉ cần đẩy sang `FINAL` và đồng bộ tên `BookingService.returnedQty` thành `returned_quantity` cho khớp CSDL.
- [ ] **Chốt quy tắc điều kiện gọi dịch vụ & trả vợt trước hóa đơn:** Trong `01-quy-tac-nghiep-vu.md` (`BR1`, `BR4`) quy định chỉ thêm dịch vụ khi `CHECKED_IN` và phải trả hết vợt trước khi lập hóa đơn; nếu nhóm giữ quy tắc này cho bản thật thì cần ghi rõ sự khác biệt với dữ liệu mẫu/demo của SV5 (cho phép tạo hóa đơn cọc trước và booking mẫu `#5` ở trạng thái `CONFIRMED` đã có dịch vụ).

---

## Phần B. Bảng đối chiếu & Kịch bản giải trình khi bảo vệ độc lập (SV5)

### 1. Bảng ánh xạ các điểm khác biệt giữa SV5 và báo cáo nhóm

| Nội dung | Trong báo cáo chung (SV1–SV4) | Trong mã nguồn & văn bản SV5 | Cách trả lời ngắn gọn khi giảng viên hỏi |
| :--- | :--- | :--- | :--- |
| **Hạng khách hàng (`customer_tier`)** | `STANDARD` / `VIP` (CSDL SV2); `Thường` / `Thân thiết` / `VIP` (`PTTKHT2026.html`) | `REGULAR` / `LOYAL` | Hai bộ tên biểu diễn cùng một nghiệp vụ phân hạng: `REGULAR` tương ứng `STANDARD`, `LOYAL` tương ứng `VIP` (đều giảm 10% tiền sân). |
| **Loại sản phẩm (`product_type`)** | `CONSUMABLE` / `RENTAL` (CSDL SV2) | `DRINK` / `SHUTTLECOCK` / `RENTAL` | SV5 tách chi tiết nhóm tiêu hao thành `DRINK` (nước uống) và `SHUTTLECOCK` (quả cầu), đều trừ kho bán đứt giống `CONSUMABLE`; chỉ `RENTAL` mới cho phép `returnRental`. |
| **Phương thức thanh toán (`payment_method`)** | `CASH`, `BANK_TRANSFER`, `E_WALLET` (SV2) | `CASH`, `TRANSFER` | Bản prototype SV5 rút gọn các hình thức không tiền mặt thành `TRANSFER`; cấu trúc `METHODS` trong `billingService.js` chỉ là một mảng hằng nên thêm `E_WALLET` không đổi kiến trúc. |
| **Chiết khấu (`discount_amount`)** | Mục 3.1 & 7 mô tả `Invoices.discount_amount` lưu tiền giảm giá | `LoyalPricing` giảm 10% ngay vào `Bookings.court_fee`, nên `Invoices.discount_amount = 0` | Giá khách quen được chốt luôn từ bước đặt sân (`BookingService`) qua Strategy Pattern; `discount_amount` trên hóa đơn vẫn giữ sẵn để mở rộng voucher/khuyến mãi sau này. Điểm đánh đổi này đã nêu rõ ở Mục 8.2. |
| **Thời điểm `addService` & `createInvoice`** | SV4 (`BR1`, `BR4`): chỉ gọi dịch vụ khi `CHECKED_IN`, trả hết vợt trước khi lập hóa đơn | `addService` chặn `COMPLETED`/`CANCELLED` (nên `CONFIRMED` vẫn gọi được); `createInvoice` cho lập trước để thu cọc (`DEPOSIT`) | Cho phép gắn dịch vụ sớm giúp phục vụ kịch bản đặt trước hoặc thu cọc trước khi khách nhận sân; `createInvoice` tính lại được tổng tiền khi khách gọi thêm dịch vụ sau khi đã cọc. |
| **Giữ dữ liệu giữa các trang** | `PTTKHT2026.html` là SPA 1 trang nên giữ state trong RAM | `sv5/` tách đa trang (`login.html`, `dashboard.html`, `report.html`, `demo.html`) dùng `mockData.js` trong RAM, chỉ lưu phiên qua `sessionStorage` | Đây là giới hạn có chủ đích của prototype không backend: dữ liệu bảng reset khi chuyển trang, còn `demo.html` chạy trọn 3 kịch bản liên tiếp trong 1 trang để chứng minh kiến trúc và 2 pattern. |

### 2. Ý trả lời nhanh cho 7 câu hỏi bảo vệ trọng tâm của SV5 (Mục 11)

1. **Vì sao chọn kiến trúc phân tầng (Layered Architecture)?**  
   Tách biệt giao diện (`presentation`), điều phối nghiệp vụ (`application`), luật cốt lõi (`domain`) và lưu trữ (`data`). Khi đổi dữ liệu giả `mockData.js` sang PostgreSQL hoặc đổi giao diện HTML thuần sang framework, luật tính giá và vòng đời trạng thái không phải sửa.
2. **Tại sao Application được gọi thẳng Data Access (phân tầng nới lỏng)?**  
   Để tránh các lớp/hàm chuyển tiếp rỗng không có nghiệp vụ, nhưng vẫn giữ kỷ luật một chiều: `Presentation` chỉ import `container.js` (không đụng `data`/`domain`), còn `Domain` thuần túy không phụ thuộc tầng nào.
3. **Phân tầng (Layer) khác Phân hệ (Subsystem) ở điểm nào?**  
   Tầng chia theo **vai trò kỹ thuật** (hiển thị, điều phối, nghiệp vụ, dữ liệu), còn Subsystem chia tầng Application theo **miền nghiệp vụ** (`BookingSubsystem`, `InventorySubsystem`, `BillingSubsystem`), giao tiếp qua `IBookingService`, `IInventoryService`, `IBillingService` và phụ thuộc một chiều `Billing → Inventory → Booking`.
4. **Vì sao dùng Strategy + Dependency Injection thay cho `if/else` trong `BookingService`?**  
   Mỗi chính sách giá (`StandardPricing`, `LoyalPricing`) là một lớp độc lập ở tầng Domain, nhận `rules` và trả tiền sân; hàm chọn `selectPricingStrategy` được tiêm qua constructor tại `container.js`. Nhờ vậy thêm hạng giá mới hoặc test `BookingService` bằng mock strategy đều không cần sửa `bookingService.js`.
5. **Observer qua `EventBus` có nhược điểm gì?**  
   (1) Khó lần luồng trực tiếp từ `BookingService.cancel` vì logic trả kho nằm ở `InventoryService.onStatusChanged` được `container.js` đăng ký; (2) `EventBus` bắt `try/catch` từng listener và chỉ ghi `console.error`, nên nếu trả kho lỗi thì booking vẫn đã `CANCELLED` (dễ lệch kho); (3) chạy đồng bộ theo thứ tự đăng ký. Bản thật cần Transactional Outbox + retry.
6. **Bản demo chống đặt trùng giờ như thế nào, và bản thật thiếu gì?**  
   Demo dùng `#slotProblem` kiểm tra giao khoảng `[start_time, end_time)` bỏ qua `CANCELLED` rồi `bookingRepo.add` trong cùng một lượt chạy JavaScript đơn luồng đồng bộ. Trên môi trường nhiều người dùng đồng thời, kiểm tra ở ứng dụng là chưa đủ mà phải dùng Transaction (`SELECT ... FOR UPDATE` trên bảng `Courts`) và ràng buộc `EXCLUDE USING gist` trên PostgreSQL (phần CSDL của SV2).
7. **Xử lý mật khẩu ở bản demo và bản thật khác nhau ra sao?**  
   Bản demo lưu chuỗi giả `demo$123456` trong `mockData.js` và so sánh ở client (`AuthService`), đồng thời `AuthService.login` loại bỏ `password_hash` trước khi lưu `sessionStorage`. Hệ thống thật bắt buộc băm bằng bcrypt/Argon2 và xác thực + kiểm tra phân quyền RBAC trên máy chủ.
