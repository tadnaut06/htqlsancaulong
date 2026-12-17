# HANDOFF NOTE — Đồng bộ lần 1 (SV2: CSDL PostgreSQL & Prototype Sân/Bảng giá)

- **Người thực hiện:** Nguyễn Tiến Dũng (SV2 — Data & Structural Lead)
- **Nhánh bàn giao:** `sv2`
- **Bàn giao cho:** Đoàn Việt Hùng (SV1 — Tổng hợp & Đồng bộ lượt 2)
- **Ngày bàn giao:** 17/12/2026
- **Phạm vi lượt 1:** Code Prototype UI (`04_Prototype_UI/`) + Script CSDL PostgreSQL (`03_CSDL_SQL/quan_ly_san_cau_long.sql`)

---

## 1. Các nhánh đã đối chiếu
Đã `git fetch --all` và đối chiếu trực tiếp mã nguồn + schema với:
- `origin/sv5-unified` (bản hợp nhất 4 tầng ES Modules + `database/quan_ly_san_cau_long.sql` + `docs/HANDOFF_ROUND2.md`)
- `origin/sv4-new` (đã đồng bộ enum theo `sv5-unified`)
- `origin/sv1`, `origin/sv3`, `origin/main`

---

## 2. Những điểm SV2 đã đồng bộ xong trên nhánh `sv2`

### 2.1. Script CSDL PostgreSQL (`BTL_PTTKHT_SV2_QuanLySanCauLong/03_CSDL_SQL/quan_ly_san_cau_long.sql`)
Đã chuẩn hóa khớp **100% Single Source of Truth** với `sv5-unified` và `sv4-new`:
- **Bổ sung cột `BookingServices.returned_quantity`:** `INT NOT NULL DEFAULT 0` kèm ràng buộc `CONSTRAINT chk_bs_returned CHECK (returned_quantity >= 0 AND returned_quantity <= quantity)` phục vụ luồng trả đồ thuê `RENTAL` (SV4/SV5).
- **Chốt thống nhất toàn bộ Enum & CHECK Constraints:**
  - `Users.role`: `CUSTOMER | STAFF | ADMIN`
  - `Users.customer_tier`: `STANDARD | VIP` (chỉ áp dụng cho `CUSTOMER`, `STAFF/ADMIN` để `NULL`)
  - `Courts.court_type`: `STANDARD | VIP`; `Courts.status`: `ACTIVE | MAINTENANCE`
  - `PricingRules.day_type`: `WEEKDAY | WEEKEND` (kèm `EXCLUDE USING gist` chống chồng lấn khoảng `[start_time, end_time)`)
  - `Bookings.status`: `PENDING | CONFIRMED | CHECKED_IN | COMPLETED | CANCELLED` (kèm `EXCLUDE USING gist` chống đặt trùng lịch)
  - `Products.product_type`: `CONSUMABLE | RENTAL`
  - `Invoices.payment_status`: `UNPAID | PARTIAL | PAID`
  - `Payments.payment_method`: `CASH | BANK_TRANSFER`; `payment_type`: `DEPOSIT | FINAL`; `status`: `SUCCESS | FAILED`
- **Cập nhật Trigger & Stored Procedure (`sp_create_booking_with_deposit`):**
  - Bổ sung tham số `p_discount_amount` (tách minh bạch chiết khấu VIP `-10%` vào `Invoices.discount_amount`, khớp công thức `total_amount = court_amount + service_amount - discount_amount`).
  - Ghi nhận `returned_quantity = 0` khi thêm dòng `BookingServices`.
  - Giữ nguyên khóa bi quan `SELECT ... FOR UPDATE` trên `Courts` (chống Phantom Read) và kiểm tra tham số âm.
- **Đồng bộ 100% dữ liệu mẫu (Seed Data) với `sv5-unified/app/data/mockData.js`:** 6 tài khoản (`admin@demo.vn`, `staff@demo.vn`, `khach@demo.vn`, `vip@demo.vn`...), 6 sân (`S01`–`S06`, trong đó `S05` là VIP và `S06` đang `MAINTENANCE`), 18 quy tắc giá, 5 sản phẩm, kèm `setval` sequence và kịch bản kiểm thử giao dịch mẫu trên ngày `2026-12-20`.

### 2.2. Prototype UI (`BTL_PTTKHT_SV2_QuanLySanCauLong/04_Prototype_UI/`)
- Đồng bộ dữ liệu mẫu 6 sân (`S01`–`S06`), 18 quy tắc giá (`WEEKDAY`/`WEEKEND`), ngày mặc định `2026-12-17` và 8 phiên đặt mẫu (`#1`–`#8`) khớp hoàn toàn với `sv5-unified`.
- Loại bỏ `INACTIVE` và `HOLIDAY` khỏi bộ lọc/form để khớp chặt ràng buộc CSDL.
- Hiển thị tách bạch `Tiền sân gốc`, `Chiết khấu VIP (-10%)` và `Thực thu` khi bấm vào phiên đặt của khách VIP trên lưới lịch.
- Bổ sung lưu trạng thái `localStorage`, nút **Khôi phục dữ liệu mẫu** và tùy chọn tự khởi tạo 3 quy tắc giá mặc định khi thêm sân mới (khớp `CourtService.saveCourt` bên `sv5-unified`).
- Giữ nguyên khả năng mở chạy độc lập trực tiếp trên trình duyệt (`index.html`, không cần cài server) và tông xanh lá chủ đạo `#15803D`.

---

## 3. Các điểm lưu ý & đề xuất cho Đoàn Việt Hùng (Đồng bộ lượt 2)

1. **Khuyến nghị dùng `sv5-unified/app/` làm khung ứng dụng hợp nhất cho lượt 2:**
   - Nhánh `sv5-unified` đã tích hợp đủ 5 phân hệ (SV1–SV5) theo kiến trúc 4 tầng (`domain → data → application → presentation`) và dùng chung chính xác bộ 8 bảng + enum + seed data mà SV2 vừa đồng bộ ở trên.
   - Phần SQL cuối cùng có thể lấy trực tiếp từ `sv2` (`03_CSDL_SQL/quan_ly_san_cau_long.sql`) hoặc `sv5-unified` (`database/quan_ly_san_cau_long.sql`) — hai bản đã đồng bộ 100% về lược đồ và dữ liệu mẫu (bản `sv2` có thêm kiểm tra tham số âm và kịch bản `CALL` test transaction ở cuối).
2. **Các điểm vênh còn sót ở nhánh thành viên khác cần chú ý khi ghép lượt 2:**
   - **`sv4-new`:** Đang có sẵn một bản copy thư mục `BTL_PTTKHT_SV2_QuanLySanCauLong/` cũ của SV2 → khi merge lượt 2 nhờ Hùng **bỏ qua thư mục SV2 nằm trong `sv4-new`**, chỉ lấy bản mới nhất từ nhánh `sv2`.
   - **`sv1` (`PTTKHT2026.html`):** Còn dùng trạng thái `PLAYING` (chuẩn chốt là `CHECKED_IN`), còn `HOLIDAY`/`INACTIVE`, 8 sân (`S01–S08`) và tài khoản `quen@demo.vn` → nếu chuyển sang dùng khung `sv5-unified/app/` thì các lệch này đã được giải quyết sẵn.
   - **`sv3` (`Mục 5.docx`, `UI sv3/`):** Còn trạng thái `PAID` trên booking và `NO_SHOW` → chuẩn chốt là `COMPLETED` cho booking (`PAID` thuộc `Invoices`) và `CANCELLED` kèm ghi chú `NO_SHOW`.
3. **Phần mô hình/báo cáo (ngoài phạm vi code lượt 1):**
   - Khi chốt báo cáo Word lượt 2, ở Mục 4.3 / Chương 7 cần đảm bảo có cột `returned_quantity` trong `BookingServices` và bộ enum rút gọn (có thể dùng luôn ảnh `docs/diagrams/Hinh_4_3_ERD_DongBo.png` từ `sv5-unified` hoặc cập nhật vào file `.drawio` gốc của SV2).

---

## 4. Cách chạy thử nhanh phần SV2
- **Prototype:** Mở trực tiếp `BTL_PTTKHT_SV2_QuanLySanCauLong/04_Prototype_UI/index.html` bằng Chrome/Edge → thử bấm ô `#7` (S05, 19:00) xem chiết khấu VIP `-10%`, thử khóa/mở bảo trì `S06`, và thử thêm quy tắc giá trùng giờ ở tab *Quản lý bảng giá* để kiểm tra cảnh báo chống chồng lấn.
- **PostgreSQL:** Chạy toàn bộ file `BTL_PTTKHT_SV2_QuanLySanCauLong/03_CSDL_SQL/quan_ly_san_cau_long.sql` trên PostgreSQL 17 (pgAdmin 4 / `psql`).