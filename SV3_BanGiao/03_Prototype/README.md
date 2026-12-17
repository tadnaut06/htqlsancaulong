# SV3 – Hướng dẫn trình diễn mục 9.4

Mở [SV3_DatSan.html](SV3_DatSan.html) bằng Chrome hoặc Edge. Bản này đóng gói từ ứng dụng tích hợp SV5, giữ các phân hệ liên quan để trình diễn chuyển màn hình. Tệp chạy ngoại tuyến, lưu dữ liệu mẫu riêng trong trình duyệt và không kết nối PostgreSQL.

## Kịch bản trình diễn

1. Bắt đầu với dữ liệu mẫu. Chọn tài khoản VIP trên màn hình đăng nhập. Chọn sân S01, ngày 21/12/2026, từ 10:00 đến 12:00. Kiểm tra giá sau giảm là 108.000 đồng.
2. Gửi yêu cầu. Kiểm tra phiên mới ở trạng thái Chờ xác nhận. Gửi lại cùng lịch để xem lỗi trùng giờ.
3. Đổi ngày sang 22/12/2026 trong phần Đổi lịch nhanh rồi cập nhật. Chọn Hủy đặt sân và xác nhận.
4. Đăng xuất, chọn tài khoản nhân viên. Vào Đặt sân & Phiên chơi, chọn khách VIP và lịch ban đầu. Chọn Tạo & Xác nhận đặt sân. Kiểm tra trạng thái Đã xác nhận, sau đó chọn Check-in nhận sân để chuyển sang Đang chơi.

Các bước trên được thử bằng Chrome ngoại tuyến với hai phiên trình duyệt riêng cho khách và nhân viên. Mã phiên trên ảnh có thể khác khi chạy liên tiếp. Bản mẫu sử dụng ngày mô phỏng 17/12/2026.

## Tài liệu và phạm vi

- [Nội dung báo cáo 9.4](../01_BaoCao/BaoCao_SV3.md) kèm ba ảnh chụp trên bản HTML.
- Màn hình bookingView.js của bản SV5 Unified được nhúng trong HTML cùng các mô-đun phụ thuộc.
- Biểu mẫu đặt hộ chọn khách có sẵn. Chưa có bước tạo hồ sơ mới ngay trên biểu mẫu. Nút hủy không nhập lý do NO_SHOW. Bản mẫu không tự kiểm tra hạn cọc 15 phút.

