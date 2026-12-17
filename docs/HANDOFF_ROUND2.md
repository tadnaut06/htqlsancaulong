# HANDOFF ROUND 2 — Tài liệu bàn giao cho Trưởng nhóm tổng hợp lần 2

**Nhánh bàn giao:** `sv5-unified` (từ Nguyễn Huy Đức — SV5)  
**Ngày bàn giao:** 17/12/2026  
**Nhánh cá nhân được giữ nguyên độc lập:** `sv5` (chỉ phục vụ bảo vệ phần riêng SV5 nếu cần đối chiếu)

---

## 1. Tóm tắt nhanh bản đồng bộ `sv5-unified`

Bản `sv5-unified` sử dụng toàn bộ tài nguyên hiện có trên 6 nhánh (`main`, `sv1`–`sv5`) để dựng thành một sản phẩm thống nhất trên **cùng một Hợp đồng dữ liệu 8 bảng**, không còn độ lệch giữa SQL, Prototype và Báo cáo:

| Thành phần | Đường dẫn | Nội dung chính |
| :--- | :--- | :--- |
| **CSDL PostgreSQL** | `database/quan_ly_san_cau_long.sql` | 8 bảng 3NF + bổ sung `BookingServices.returned_quantity` + `EXCLUDE USING gist` + Trigger `trg_payments_check_and_sync` + `sp_create_booking_with_deposit` + seed 6 sân/4 tài khoản/5 sản phẩm |
| **Ứng dụng Prototype 4 tầng** | `app/index.html`, `app/{domain,data,application,presentation}/` | Hợp nhất trọn vẹn 5 phân hệ (SV1–SV5) trên kiến trúc ES Modules thuần, lưu state xuyên suốt qua `localStorage`, có nút **Khôi phục dữ liệu mẫu** |
| **Báo cáo tổng hợp** | `docs/report/BAO_CAO_TONG_HOP.md` & `PTTKHT_BaoCao_DongBo_SV5.docx` | Đủ Mục 1–10 + Phụ lục, **đã bổ sung đủ Mục 6.2 (2 Sequence), Mục 6.3 (Class Diagram), Mục 9 (7 màn hình đủ cả 5 SV)** |
| **Sơ đồ & Ảnh chụp thật** | `docs/diagrams/*.mmd,.png` (20 ảnh) & `docs/screenshots/*.png` (7 ảnh) | Kế thừa DFD/UC/Activity từ `sv2`, `sv3` + vẽ mới/đồng bộ ERD, Kiến trúc 4 tầng, 2 Sequence, Class Diagram, Subsystem, State, 2 Pattern |

### Cách chạy thử Prototype trong 10 giây
- Mở thư mục `app/` bằng **VS Code Live Server** (hoặc `python -m http.server 5500` tại `app/`).
- Tài khoản mẫu (mật khẩu `123456`): `admin@demo.vn` (ADMIN), `staff@demo.vn` (STAFF), `khach@demo.vn` (CUSTOMER STANDARD), `vip@demo.vn` (CUSTOMER VIP `-10%`).

---

## 2. Các quyết định chuẩn hóa đã chốt (Single Source of Truth)

Khi tổng hợp 5 nhánh ban đầu, SV5 phát hiện 6 điểm lệch giữa các thành viên và đã chốt theo hướng **tối giản, sát thực tế quầy sân cầu lông**:

1. **Bổ sung cột `returned_quantity` vào `BookingServices`:** Hỗ trợ ghi nhận trả từng phần/đủ đồ thuê (`RENTAL`: vợt, giày) và chặn cộng kho 2 lần khi hủy đơn.
2. **Thống nhất 5 trạng thái Booking:** `PENDING`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`. Loại bỏ `PAID` khỏi booking (thuộc `Invoices.payment_status`); khách không đến quá giờ ghi nhận là `CANCELLED` kèm `note = 'NO_SHOW'`.
3. **Thống nhất bộ Enum tối giản:**
   - `customer_tier`: `STANDARD | VIP` (thay vì lệch `REGULAR/LOYAL` vs `STANDARD/VIP`).
   - `product_type`: `CONSUMABLE | RENTAL`.
   - `payment_method`: `CASH | BANK_TRANSFER`.
   - `day_type`: `WEEKDAY | WEEKEND` (khung mở cửa `05:00–22:00`).
4. **Cho phép gọi/giữ trước dịch vụ ở `CONFIRMED` và `CHECKED_IN`:** Khắc phục mâu thuẫn với `BR1` cũ — nhờ khách có thể giữ sẵn nước/vợt khi `CONFIRMED`, cơ chế **Observer (`EventBus`) tự động hoàn kho khi hủy (`CONFIRMED → CANCELLED`)** có ý nghĩa thực tế rõ ràng.
5. **Bắt buộc trả đủ đồ thuê trước khi tất toán `FINAL`:** `BillingService.recordPayment` kiểm tra `getUnreturnedRentals(bookingId)`; thu cọc `DEPOSIT` trước vẫn bình thường, nhưng thu tất toán `FINAL` hoặc khoản trả đủ cuối cùng sẽ bị chặn nếu còn vợt chưa trả.
6. **Tách minh bạch chiết khấu VIP (-10%) vào `Invoices.discount_amount`:** `PricingStrategy` trả `{ grossFee, discountAmount, netFee }` để `Bookings.court_fee` giữ giá gốc và `Invoices.total_amount = court_amount + service_amount - discount_amount` khớp công thức `CHECK` của PostgreSQL lẫn báo cáo doanh thu (`600.000 + 50.000 - 20.000 = 630.000 đ`).

---

## 3. Bảng kế thừa & điều chỉnh theo từng thành viên

| Thành viên | Tài nguyên gốc đã kế thừa | Điểm đã điều chỉnh / bổ sung trong `sv5-unified` |
| :--- | :--- | :--- |
| **SV1 (Đoàn Việt Hùng)** | Mục 1–3, 4.1, 10, Phụ lục; sườn CSS/Sidebar từ `PTTKHT2026.html` | Loại bỏ nút/dữ liệu giả thừa ở UI; tách phần Dashboard & Tra cứu thành `dashboardView.js` gọi qua `container.js`; cho phép bấm ô `Trống` trên lưới lịch nhảy thẳng sang Đặt sân |
| **SV2 (Nguyễn Tiến Dũng)** | Mục 4.2 DFD, 4.3 ERD, Mục 7 SQL (`quan_ly_san_cau_long.sql`), logic quản lý sân & bảng giá | Bổ sung `returned_quantity` vào `BookingServices`; gom enum tối giản; tách logic thành `courtService.js` + `courtsPricingView.js` |
| **SV3 (Đặng Tuấn Đạt)** | Mục 5.1–5.3 Use Case & Activity (`Mục 5.docx`), layout Đặt sân & Chi tiết phiên | Sửa trạng thái `PAID` nhầm trên booking thành `COMPLETED`; **bổ sung mới Sequence Diagram Đặt sân (Mục 6.2.1)**; tách `bookingView.js` bỏ nút mô phỏng race condition khỏi form quầy |
| **SV4 (Nguyễn Mai Đức)** | Đặc tả & Activity DV/TT, Sequence Thanh toán, Class Diagram (`01–06.md`, `SV4_models.puml`), layout 3 cột | Đưa trọn vẹn **Mục 6.2.2 và Mục 6.3** vào báo cáo tổng hợp; đồng bộ `returnedQty → returned_quantity`; gắn layout 3 cột lên `BillingService` + `InventoryService` thật trong `serviceBillingView.js` |
| **SV5 (Nguyễn Huy Đức)** | Kiến trúc 4 tầng, Subsystem, Strategy + DI, Observer (`EventBus`), Login & Báo cáo doanh thu | Nâng cấp `repositories.js` dùng `localStorage` + `resetDb()`; nâng cấp `PricingStrategy` tách `discount_amount`; thêm `CourtService` thành 4 Subsystem |

---

## 4. Quy trình & Checklist cho Trưởng nhóm khi Đồng bộ lần 2

Khi nhận đủ các nhánh đồng bộ từ 5 thành viên, trưởng nhóm nên chốt theo đúng **4 bước tuần tự** sau để tránh xung đột chéo:

1. **Bước 1 — Chốt Contract & SQL trước (`database/quan_ly_san_cau_long.sql`):**
   - Kiểm tra bản của SV2 có cột `BookingServices.returned_quantity` và các enum trùng khớp với bản này hay không.
   - Nếu các thành viên đồng ý với bộ enum trong Mục 2 tài liệu này, có thể lấy trực tiếp `database/quan_ly_san_cau_long.sql` từ `sv5-unified`.
   - **Việc SV2 cần cập nhật thêm vào ảnh vẽ tay (nếu dùng ảnh `.drawio` cũ):** Cập nhật ảnh `DFD Ngữ cảnh / Mức 0` (thêm luồng ghi `D1 Users` và cập nhật `COMPLETED` từ `4.0 → D3`) và chèn `returned_quantity` vào ảnh `.drawio` của ERD/Lược đồ quan hệ (hoặc dùng luôn ảnh `docs/diagrams/Hinh_4_3_ERD_DongBo.png` đã vẽ sẵn).
2. **Bước 2 — Chốt Mã nguồn Prototype (`app/`):**
   - So sánh UX chi tiết của SV1/SV2/SV3/SV4 (ví dụ nếu SV3 muốn bổ sung thêm ô tìm khách nhanh theo SĐT tại quầy — đã có sẵn hàm `authService.findOrCreateCustomer` trong `app/application/authService.js`, chỉ cần gắn thêm 1 nút gọi).
   - Giữ nguyên nguyên tắc: **Presentation chỉ import từ `app/application/container.js`** để không phá vỡ kiến trúc 4 tầng của SV5.
3. **Bước 3 — Chốt Báo cáo cuối (`BAO_CAO_TONG_HOP.md` → `.docx`):**
   - Kiểm tra tên sinh viên, MSSV, giảng viên hướng dẫn và trang bìa chuẩn trường ĐHBK Hà Nội trước khi nộp.
   - Dùng `docs/report/PTTKHT_BaoCao_DongBo_SV5.docx` làm khung nền (vì đã có đủ Mục 6.1–6.4, Mục 8 và Mục 9 cả 5 phân hệ với ảnh chụp thật).
4. **Bước 4 — Merge lên `main`:**
   - Tạo PR từ bản tổng hợp lần 2 vào `main`, gắn tag `v1.0-final` sau khi chạy lại bộ kiểm thử Node + trình duyệt xác nhận không lỗi Console.
