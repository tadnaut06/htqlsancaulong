# 9.5. Đơn dịch vụ và thanh toán

Sau khi đăng nhập, nhân viên chọn Dịch vụ & Thanh toán trên thanh điều hướng. Ba cột hiển thị phiên và sản phẩm, đơn dịch vụ cùng đồ thuê, hóa đơn và các khoản thu. Phiên đã xác nhận cho phép giữ dịch vụ trước. Khi khách đang chơi, nhân viên có thể cập nhật đơn, nhận lại đồ thuê và thu tiền.

| Khu vực | Thao tác và phản hồi | Use case |
|---|---|---|
| Chọn phiên | Đối chiếu sân, khách, giờ chơi và trạng thái trước khi ghi dịch vụ. | UC04 |
| Danh mục sản phẩm | Chọn + Thêm để ghi một đơn vị theo đơn giá hiện tại và trừ tồn khả dụng. | UC09, UC12 |
| Đơn dịch vụ | Giảm số lượng để hoàn phần chênh lệch. Chọn Nhận lại 1 khi khách trả đồ thuê. | UC09, UC10 |
| Hóa đơn | Xem tiền sân, dịch vụ, giảm giá, tổng hóa đơn, số đã thu và số còn phải thu. | UC11 |
| Thanh toán | Chọn DEPOSIT hoặc FINAL, phương thức và số tiền. Chỉ xác nhận sau khi đã nhận tiền. | UC20, UC11 |
| Lịch sử thu | Kiểm tra từng khoản đã nhận để tránh thu trùng. | UC11 |

Ví dụ, ở phiên 120, tiền sân là 120.000 đồng. Thuê hai vợt với giá 30.000 đồng mỗi chiếc đưa tổng hóa đơn lên 180.000 đồng. Sau khi thu cọc 50.000 đồng, số còn lại là 130.000 đồng. Nếu mới trả một vợt, hệ thống chặn tất toán. Khi trả đủ và thanh toán phần còn lại, hóa đơn chuyển sang PAID và phiên đang chơi chuyển sang COMPLETED.

Bản HTML chạy độc lập với dữ liệu mẫu trong trình duyệt. Các giao dịch chỉ mô phỏng quy tắc tại quầy, chưa kết nối cổng thanh toán hoặc PostgreSQL.

