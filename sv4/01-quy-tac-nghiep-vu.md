# Quy tắc nghiệp vụ dịch vụ và thanh toán

| Mã | Quy tắc | Tham chiếu |
|---|---|---|
| BR1 | Nhân viên hoặc quản trị viên thao tác thay khách. Chỉ thêm hoặc sửa dịch vụ ở phiên CONFIRMED hoặc CHECKED_IN. | UC09 |
| BR2 | Số lượng là số nguyên dương, không vượt tồn khả dụng. Ghi dòng dịch vụ và trừ kho trong cùng giao dịch. Nếu lỗi, hoàn tác cả hai. | UC09, UC12 |
| BR3 | Chốt đơn giá khi gọi. Khi giảm số lượng, hoàn kho phần giảm và không giảm xuống dưới số đã trả. Khi hủy phiên, hoàn đúng một lần phần chưa hoàn của mỗi dòng, kể cả hàng bán giữ trước. | UC03, UC09 |
| BR4 | Chỉ nhận lại đồ RENTAL, có thể trả từng phần. Số trả không vượt số còn thuê. Có thể lập hóa đơn và thu cọc một phần khi còn đồ thuê. Chặn FINAL hoặc khoản thu đủ nếu chưa trả hết. | UC10, UC11, UC20 |
| BR5 | Tổng hóa đơn bằng tiền sân gốc cộng dịch vụ trừ chiết khấu. Khách VIP được giảm 10% tiền sân. Số còn thu bằng tổng hóa đơn trừ các khoản SUCCESS, kể cả tiền cọc. | UC08, UC11 |
| BR6 | Mỗi phiên có tối đa một hóa đơn và có thể thu nhiều đợt. Chỉ khi hóa đơn PAID và phiên CHECKED_IN mới chuyển phiên sang COMPLETED. | UC11, UC20 |
| BR7 | Nhân viên xác nhận tiền mặt hoặc chuyển khoản đã nhận. Không thu quá số còn lại. Bản demo tại quầy dùng DEPOSIT cho khoản thu một phần, FINAL cho toàn bộ số còn lại. | UC11, UC20 |
