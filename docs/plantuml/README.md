# Trọn bộ 07 sơ đồ PlantUML — SV5 (Nguyễn Huy Đức)

Tất cả **07 sơ đồ thiết kế** của SV5 trong báo cáo `PTTKHT2026_FINAL.docx` đều được viết bằng mã nguồn mở **PlantUML** (`.puml`), đồng bộ phong cách & bảng màu Cầu Lông Pro:

| STT | Hình trong báo cáo | File `.puml` | Mục |
| :---: | :--- | :--- | :---: |
| 1 | **Hình 6.1** — Kiến trúc phân tầng nới lỏng (5 tầng) | `Hinh_6.1_KienTruc_5Tang.puml` | 6.1 |
| 2 | **Hình 6.2** — Biểu đồ trình tự hủy đặt sân & EventBus | `Hinh_6.2_Sequence_HuyDatSan_EventBus.puml` | 6.1 |
| 3 | **Hình 6.3** — Tổ chức cây thư mục mã nguồn `sv5/` theo 04 tầng | `Hinh_6.3_CayThuMuc_4Tang.puml` | 6.1 |
| 4 | **Hình 6.7** — Phụ thuộc một chiều giữa các Subsystem và EventBus | `Hinh_6.7_Subsystem_EventBus.puml` | 6.4 |
| 5 | **Hình 6.8** — Vòng đời 05 trạng thái phiên đặt sân (State Diagram) | `Hinh_6.8_State_BookingLifecycle.puml` | 6.4 |
| 6 | **Hình 8.1** — Dependency Injection kết hợp Strategy tính tiền sân | `Hinh_8.1_Strategy_DI.puml` | 8.2 |
| 7 | **Hình 8.2** — Cơ chế Observer cài đặt qua EventBus | `Hinh_8.2_Observer_EventBus.puml` | 8.3 |

> *(4 hình còn lại ở Mục 9 — **Hình 9.1, 9.10, 9.11, 9.12** — là ảnh chụp màn hình giao diện `index.html`, nằm trong thư mục `SV5_Anh_BaoCao_Moi`.)*

## Cách xuất ảnh PNG / SVG từ `.puml`

- **Nhanh nhất (trực tuyến):** Mở `https://www.plantuml.com/plantuml/uml` → dán code từng file `.puml` → tải PNG / SVG.
- **Offline bằng `plantuml.jar`** (tải tại `https://plantuml.com/download`):
  ```powershell
  java -jar plantuml.jar -tpng -charset UTF-8 -DPLANTUML_LIMIT_SIZE=8192 .\SV5_PlantUML\*.puml
  ```
