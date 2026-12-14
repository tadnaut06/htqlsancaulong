## 5.2 Đặc tả Use Case

### UC-DV: Gọi dịch vụ (nước, vợt, cầu)
- **Actor chính:** Nhân viên quản lý. **Actor phụ:** Khách hàng.
- **Mô tả:** Ghi nhận dịch vụ khách yêu cầu vào phiên chơi và cập nhật tồn kho.
- **Tiền điều kiện:** Nhân viên đã đăng nhập; lượt đặt sân ở trạng thái Đang chơi.
- **Hậu điều kiện:** Dòng dịch vụ được lưu; tồn kho giảm tương ứng.

**Luồng chính**
1. Khách hàng yêu cầu dịch vụ.
2. Nhân viên chọn sân hoặc lượt đặt sân đang chơi.
3. Hệ thống hiển thị dịch vụ đã gọi và sản phẩm còn hàng.
4. Nhân viên chọn sản phẩm, nhập số lượng.
5. «include» Kiểm tra tồn kho; hệ thống tính thành tiền tạm tính.
6. Nhân viên xác nhận.
7. Hệ thống lưu dòng dịch vụ và trừ kho trong cùng một giao dịch.
8. Hệ thống hiển thị đơn dịch vụ đã cập nhật.

**Thay thế và ngoại lệ**
- **4a.** Sửa hoặc hủy món chưa lập hóa đơn: hệ thống điều chỉnh kho theo chênh lệch.
- **5a.** Không đủ tồn kho: báo số còn lại, quay lại bước 4.
- **5b.** Số lượng ≤ 0: từ chối, quay lại bước 4.
- **7a.** Lỗi ghi dữ liệu hoặc hết hàng đột ngột: rollback và thông báo.

### UC-TT: Thanh toán hóa đơn
- **Actor chính:** Nhân viên quản lý (Quản trị viên kế thừa).
- **Mô tả:** Lập hóa đơn gồm tiền sân và dịch vụ, thu tiền, kết thúc phiên chơi.
- **Tiền điều kiện:** Nhân viên đã đăng nhập; lượt đặt sân ở trạng thái Đang chơi.
- **Hậu điều kiện:** Hóa đơn Đã thanh toán, khoản thu được lưu, lượt đặt sân Đã hoàn thành.

**Luồng chính**
1. Khi khách trả sân, nhân viên mở chức năng thanh toán.
2. Nhân viên chọn lượt đặt sân cần thanh toán.
3. Hệ thống kiểm tra đồ thuê đã được trả.
4. Hệ thống tính tiền sân theo bảng giá và cộng tiền dịch vụ.
5. Hệ thống tạo hóa đơn Chưa thanh toán và hiển thị chi tiết.
6. Khách hàng chọn tiền mặt hoặc chuyển khoản.
7. Nhân viên nhập số tiền nhận được và xác nhận.
8. Hệ thống ghi khoản thu, chuyển hóa đơn sang Đã thanh toán và lượt đặt sân sang Đã hoàn thành trong một giao dịch.
9. Hệ thống hiển thị biên lai và tiền thừa.

**Thay thế và ngoại lệ**
- **3a.** Còn vợt chưa trả: thực hiện UC Trả vợt thuê trước; nếu khách chưa trả thì dừng.
- **5a.** Sai dịch vụ: hủy hóa đơn Chưa thanh toán, sửa đơn theo UC-DV rồi lập lại.
- **7a.** Trả một phần: ghi khoản thu, hóa đơn Thanh toán một phần, quay lại bước 6.
- **7b.** Chưa nhận được chuyển khoản: không ghi khoản thu.
- **8a.** Lỗi ghi dữ liệu: rollback.

### UC-TV: Trả vợt thuê
- **Actor chính:** Nhân viên quản lý (Quản trị viên kế thừa).
- **Tiền điều kiện:** Lượt đặt sân đang chơi có vợt thuê chưa trả.
- **Hậu điều kiện:** Số vợt đã trả được ghi nhận, tồn kho tăng tương ứng.

**Luồng chính**
1. Nhân viên chọn lượt đặt sân.
2. Hệ thống hiển thị số vợt còn đang thuê.
3. Nhân viên nhập số vợt nhận lại và xác nhận.
4. Hệ thống ghi nhận và cộng kho trong một giao dịch.

**Ngoại lệ**
- **3a.** Số nhập ≤ 0 hoặc lớn hơn số đang thuê: từ chối, nhập lại.
- **4a.** Lỗi ghi dữ liệu: rollback và thông báo.
