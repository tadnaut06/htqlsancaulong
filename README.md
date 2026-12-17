# Hệ thống Quản lý Đặt sân & Dịch vụ Sân Cầu Lông (`sv5-unified`)

Bản đồng bộ lần 1 (nhánh `sv5-unified`) tổng hợp toàn bộ tài nguyên của 5 thành viên nhóm PTTKHT trên cùng một **Hợp đồng dữ liệu 8 bảng** và **kiến trúc phân tầng 4 lớp (ES Modules thuần)**, tối ưu gọn gàng và sát nghiệp vụ vận hành tại quầy.

> Nhánh gốc `sv5` của SV5 vẫn được giữ nguyên độc lập phục vụ chấm bảo vệ cá nhân.

## Cấu trúc thư mục

- `database/quan_ly_san_cau_long.sql`: Lược đồ PostgreSQL chuẩn 3NF (8 bảng, `BookingServices.returned_quantity`, `EXCLUDE USING gist`, Trigger & Stored Procedure giao dịch nguyên tử).
- `app/`: Ứng dụng Prototype hợp nhất đủ 5 phân hệ (SV1–SV5) chạy trên kiến trúc 4 tầng (`domain/` → `data/` + `localStorage` → `application/container.js` → `presentation/`).
- `docs/report/BAO_CAO_TONG_HOP.md` & `docs/report/PTTKHT_BaoCao_DongBo_SV5.docx`: Báo cáo tổng hợp hoàn chỉnh Mục 1–10 + Phụ lục (đầy đủ Mục 6.2, 6.3 và Mục 9 cả 5 phân hệ).
- `docs/diagrams/` & `docs/screenshots/`: Toàn bộ sơ đồ UML/DFD/ERD và ảnh chụp thật từ `app/`.
- `docs/HANDOFF_ROUND2.md`: Tài liệu bàn giao cho trưởng nhóm thực hiện đồng bộ lần 2.

## Cách chạy nhanh Prototype (`app/`)

1. Mở thư mục `app/` bằng **VS Code Live Server** (hoặc chạy `npx http-server app -p 5500` / `python -m http.server 5500` tại `app/`).
2. Truy cập `http://localhost:5500/`.
3. Tài khoản demo (mật khẩu chung `123456`):
   - **Quản trị viên (`ADMIN`):** `admin@demo.vn` / `0900000001`
   - **Nhân viên quầy (`STAFF`):** `staff@demo.vn` / `0900000002`
   - **Khách thường (`STANDARD`):** `khach@demo.vn` / `0900000003`
   - **Khách VIP (`VIP`, -10% tiền sân):** `vip@demo.vn` / `0900000004`
