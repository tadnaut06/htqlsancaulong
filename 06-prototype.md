# 9.3. Prototype: Đơn dịch vụ và Thanh toán (SV4)

**Tệp chạy trực tiếp:** `04_Prototype_UI/index.html` (bản sao tiện mở: `SV4_prototype_dichvu_thanhtoan.html`). Mở bằng Chrome/Edge; dữ liệu demo được lưu trong `localStorage` của trình duyệt.

| Vùng trên màn hình | Thao tác | Use Case |
|---|---|---|
| Phiên đang chơi | Chọn lượt đặt sân, xem khách hàng, trạng thái, thời gian | UC-DV bước 2, UC-TT bước 2 |
| Danh mục sản phẩm | Thêm sản phẩm, kiểm tra tồn kho và loại sản phẩm | UC-DV bước 3–5 |
| Đơn dịch vụ | Giảm số lượng, nhận lại từng món thuê, xem số lượng đã trả | UC-DV 4a, UC-TV |
| Hóa đơn | Xem tiền sân, dịch vụ, chiết khấu VIP, tổng tiền, đã thu và còn phải thu | UC-TT |
| Khung thanh toán | Chọn DEPOSIT/FINAL, tiền mặt/chuyển khoản, nhập số tiền, xác nhận | UC-TT bước 6–9 |
| Lịch sử thu | Theo dõi các khoản thanh toán theo từng phiên | UC-TT |

**Quy tắc đã mô phỏng:** chỉ phiên `CONFIRMED`/`CHECKED_IN` được gọi dịch vụ; trừ kho khi thêm dịch vụ; cộng kho khi nhận lại đồ thuê; không cho trả vượt số lượng chưa trả; VIP được giảm 10% tiền sân; không thu vượt số còn phải trả; khoản `FINAL` yêu cầu trả đủ đồ thuê và thanh toán hết số còn lại. Dữ liệu được kiểm tra trước khi ghi khoản thu.

> Đây là prototype frontend độc lập, dùng dữ liệu mẫu và `localStorage`; chưa kết nối API hoặc CSDL PostgreSQL.
