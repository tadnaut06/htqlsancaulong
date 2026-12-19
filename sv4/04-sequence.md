# 6.2. Sequence Diagram mức thiết kế

Các sơ đồ dùng thống nhất tên lớp theo prototype hợp nhất: `BookingService`, `InventoryService`, `BillingService`, `Repositories`, `PricingStrategy`, `EventBus`. Trạng thái đặt sân: `PENDING`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`; trạng thái thanh toán nằm riêng ở hóa đơn.

## 6.2.1. Đặt sân và xử lý trùng giờ

```mermaid
sequenceDiagram
  autonumber
  actor KH as Khách hàng / Nhân viên
  participant UI as bookingView «boundary»
  participant BS as BookingService «control»
  participant ST as PricingStrategy «domain»
  participant RP as Repositories «subsystem»
  participant EB as EventBus «domain»

  KH->>UI: Chọn sân, ngày, giờ bắt đầu và kết thúc
  UI->>BS: checkAvailability(courtId, date, start, end)
  BS->>RP: courtRepo.getById(courtId) & bookingRepo.getAll()
  alt Sân bảo trì hoặc trùng khung giờ
    BS-->>UI: false
    UI-->>KH: Hiển thị cảnh báo "Trùng lịch / Bảo trì"
  else Sân trống hợp lệ
    BS-->>UI: true
    UI->>BS: quotePrice(customerId, courtId, date, start, end)
    BS->>ST: selectPricingStrategy(customer).calculate(slot, rules)
    ST-->>BS: { grossFee, discountAmount, netFee }
    BS-->>UI: Hiển thị giá gốc, chiết khấu VIP và dự kiến
    KH->>UI: Xác nhận tạo đơn đặt sân
    UI->>BS: createBooking({customerId, courtId, date, start, end, staffId})
    BS->>RP: Kiểm tra lại và lưu phiên trong giao dịch
    alt Khung giờ vừa bị chiếm
      RP-->>BS: Từ chối lưu
      BS-->>UI: Yêu cầu chọn lịch khác
      UI-->>KH: Hiển thị lịch mới
    else Lưu thành công
      RP-->>BS: PENDING nếu tự đặt, CONFIRMED nếu đặt hộ
    BS->>EB: publish("statusChanged", {booking, from: null, to})
    BS-->>UI: Trả về booking mới
    UI-->>KH: Thông báo đặt sân thành công
    end
  end
```

## 6.2.2. Thanh toán hóa đơn, đặt cọc và tất toán

```mermaid
sequenceDiagram
  autonumber
  actor NV as Nhân viên quản lý
  participant UI as serviceBillingView «boundary»
  participant BL as BillingService «control»
  participant INV as InventoryService «control»
  participant BK as BookingService «control»
  participant RP as Repositories «subsystem»

  NV->>UI: Chọn phiên đang chơi / cần thanh toán
  UI->>BL: createInvoice(bookingId)
  BL->>BK: getBooking(bookingId) & discountForBooking(booking)
  BL->>INV: getServiceLines(bookingId)
  BL->>RP: invoiceRepo.add/update(court, service, discount, total)
  BL-->>UI: Trả về hóa đơn chi tiết
  UI-->>NV: Hiển thị tổng tiền, chiết khấu VIP, đã cọc, còn lại

  loop Đến khi thanh toán đủ hoặc dừng thu cọc
    NV->>UI: Nhập số tiền, chọn phương thức và loại (DEPOSIT/FINAL)
    UI->>BL: recordPayment(invoiceId, {amount, method, type})
    BL->>INV: getUnreturnedRentals(bookingId)
    INV-->>BL: Danh sách đồ thuê chưa trả
    alt Số tiền sai hoặc vượt số còn thu
      BL-->>UI: Từ chối ghi khoản thu
    else Còn đồ thuê và (FINAL hoặc thu đủ)
      BL-->>UI: Yêu cầu trả đủ đồ thuê
      NV->>UI: Bấm "Nhận lại" ghi nhận trả vợt
      UI->>INV: returnRental(bookingServiceId, 1)
    else Hợp lệ
      BL->>RP: Ghi Payment SUCCESS, cập nhật PARTIAL hoặc PAID
      opt Hóa đơn đạt PAID và booking đang CHECKED_IN
        BL->>BK: complete(bookingId)
      end
      BL-->>UI: Trả về giao dịch thành công
    end
  end
```

**Quy tắc giao dịch:** ghi Payment và đồng bộ `Invoices.payment_status` phải nguyên tử. Nếu ghi khoản thu thất bại hoặc tổng tiền thu vượt hóa đơn, giao dịch rollback. `DEPOSIT` có thể thu trước; `FINAL` hoặc bất kỳ khoản thu nào làm hóa đơn đạt đủ tiền đều bị chặn khi còn đồ thuê chưa trả. Booking chỉ chuyển `COMPLETED` khi hóa đơn `PAID` và phiên đang `CHECKED_IN`.

**Chống đặt trùng:** tầng nghiệp vụ kiểm tra sân bảo trì và giao nhau của hai khoảng thời gian theo quy tắc `[start, end)`; CSDL PostgreSQL tiếp tục áp dụng ràng buộc loại trừ (`EXCLUDE USING gist`) trên sân và khoảng thời gian để chặn hai yêu cầu đồng thời cùng chiếm một khung giờ. Khi đổi lịch, phải loại chính `bookingId` hiện tại khỏi phép kiểm tra xung đột.

## 6.2.3. Check-in lượt đặt sân
```mermaid
sequenceDiagram
  autonumber
  actor NV as Nhân viên
  participant UI as bookingView «boundary»
  participant BK as BookingService «control»
  participant RP as Repositories «subsystem»
  participant EB as EventBus «domain»
  NV->>UI: Tìm và mở chi tiết phiên
  UI->>BK: getBooking(bookingId)
  BK->>RP: bookingRepo.getById(bookingId)
  RP-->>BK: booking
  alt Trạng thái CONFIRMED và đúng phiên
    UI->>BK: checkIn(bookingId)
    BK->>RP: update(status = CHECKED_IN)
    BK->>EB: publish(statusChanged)
    BK-->>UI: Check-in thành công
    UI-->>NV: Hiển thị phiên đang chơi
  else Không hợp lệ / đã hủy / đã check-in
    BK-->>UI: Trả lỗi trạng thái
    UI-->>NV: Thông báo không thể check-in
  end
```

## 6.2.4. Đổi lịch đặt sân
```mermaid
sequenceDiagram
  autonumber
  actor NV as Nhân viên / Khách hàng
  participant UI as bookingView «boundary»
  participant BK as BookingService «control»
  participant RP as Repositories «subsystem»
  participant PS as PricingStrategy «domain»
  NV->>UI: Chọn lượt đặt và lịch mới
  UI->>BK: reschedule(bookingId, data)
  BK->>RP: Kiểm tra lịch mới, loại trừ chính phiên đang đổi
  RP-->>BK: Dữ liệu hiện tại
  alt Sai quyền, ngoài PENDING/CONFIRMED hoặc sân bảo trì/trùng giờ
    BK-->>UI: Từ chối đổi lịch + lý do
    UI-->>NV: Hiển thị lỗi, giữ lịch cũ
  else Khung giờ hợp lệ
    BK->>PS: calculate(new slot, pricing rules)
    PS-->>BK: Giá sân mới
    BK->>RP: update lịch và court_fee
    RP-->>BK: Booking đã cập nhật
    BK-->>UI: Đổi lịch thành công
    UI-->>NV: Hiển thị lịch mới và giá mới
  end
```

## 6.2.5. Hủy lịch đặt sân
```mermaid
sequenceDiagram
  autonumber
  actor NV as Nhân viên / Khách hàng
  participant UI as bookingView «boundary»
  participant BK as BookingService «control»
  participant EB as EventBus «domain»
  participant INV as InventoryService «control»
  participant RP as Repositories «subsystem»
  NV->>UI: Xác nhận hủy, kèm lý do nếu có
  UI->>BK: cancel(bookingId, reason)
  BK->>RP: kiểm tra booking và trạng thái
  alt Không có quyền hoặc phiên ngoài PENDING và CONFIRMED
    BK-->>UI: Báo không thể hủy
  else Được phép hủy
    BK->>RP: update(status = CANCELLED, note)
    BK->>EB: publish(statusChanged)
    EB->>INV: onStatusChanged(booking, from, CANCELLED)
    INV->>RP: Hoàn kho một lần cho từng dòng: quantity − returned_quantity
    INV-->>EB: Hoàn kho thành công
    BK-->>UI: Hủy lịch thành công
  end
  UI-->>NV: Hiển thị kết quả
```

## 6.2.6. Gọi dịch vụ
```mermaid
sequenceDiagram
  autonumber
  actor NV as Nhân viên
  participant UI as serviceBillingView «boundary»
  participant INV as InventoryService «control»
  participant BK as BookingService «control»
  participant RP as Repositories «subsystem»
  NV->>UI: Chọn phiên và sản phẩm, nhập số lượng
  UI->>BK: getBooking(bookingId)
  BK-->>UI: Trạng thái phiên
  UI->>INV: addService(bookingId, productId, qty)
  INV->>RP: kiểm tra product, stock và booking
  alt Phiên không CONFIRMED/CHECKED_IN hoặc thiếu hàng/số lượng sai
    RP-->>INV: Không hợp lệ
    INV-->>UI: Báo lỗi, không thay đổi dữ liệu
  else Hợp lệ
    INV->>RP: Trừ tồn và ghi BookingServiceLine trong một giao dịch
    alt Lỗi ghi hoặc thiếu tồn khi lưu
      RP-->>INV: Hoàn tác cả hai thay đổi
      INV-->>UI: Báo lỗi và giữ đơn cũ
    else Ghi thành công
      RP-->>INV: Dòng dịch vụ mới
      INV-->>UI: Cập nhật đơn và tồn kho
    end
  end
  UI-->>NV: Hiển thị đơn dịch vụ
```

## 6.2.7. Trả vợt / đồ thuê
```mermaid
sequenceDiagram
  autonumber
  actor NV as Nhân viên
  participant UI as serviceBillingView «boundary»
  participant INV as InventoryService «control»
  participant RP as Repositories «subsystem»
  NV->>UI: Chọn dòng thuê và số lượng nhận lại
  UI->>INV: returnRental(lineId, qty)
  INV->>RP: lấy BookingServiceLine và Product
  alt Không phải RENTAL, phiên đã hủy hoặc số trả ngoài 1..còn thuê
    RP-->>INV: Không hợp lệ
    INV-->>UI: Báo lỗi, không hoàn kho
  else Hợp lệ
    INV->>RP: transaction: tăng returned_quantity + cộng tồn kho
    RP-->>INV: Đã cập nhật
    INV-->>UI: Trả đồ thành công
  end
  UI-->>NV: Cập nhật số đã trả và tồn kho
```
