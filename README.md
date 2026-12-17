# SV4 — Hệ thống quản lý sân cầu lông

## Phạm vi bàn giao
- `04-sequence.md`: Mục 6.2 — 7 biểu đồ tuần tự: đặt sân/trùng giờ, thanh toán, check-in, đổi lịch, hủy lịch, gọi dịch vụ, trả vợt.
- `05-class.md`: Mục 6.3 — Class Diagram mức thiết kế, phương thức, quan hệ, bội số, enum và bất biến.
- `SV4_models.puml`: nguồn PlantUML gồm Use Case, Activity, Sequence thanh toán và Class Diagram thiết kế.
- `diagrams/`: nguồn Mermaid và ảnh PNG tham chiếu cho Sequence đặt sân, Sequence thanh toán, Class Diagram.
- `04_Prototype_UI/index.html`: Prototype tương tác đơn dịch vụ và thanh toán.
- `06-prototype.md`: mô tả màn hình và ánh xạ Use Case.

## Chạy prototype
Mở `04_Prototype_UI/index.html` trực tiếp bằng Chrome/Edge. Nhấn **Khôi phục dữ liệu mẫu** để reset dữ liệu localStorage.

## Quy ước đồng bộ SV5 Unified
Booking có các trạng thái `PENDING`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`; thanh toán thuộc Invoice (`UNPAID`, `PARTIAL`, `PAID`). Sản phẩm gồm `CONSUMABLE` và `RENTAL`. Khoản thu dùng `DEPOSIT`/`FINAL`; phương thức `CASH`/`BANK_TRANSFER`.
