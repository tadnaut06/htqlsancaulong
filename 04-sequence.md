## 6.2 Sequence Diagram: Thanh toán hóa đơn

```mermaid
sequenceDiagram
autonumber
actor NV as Nhân viên quản lý
participant UI as CheckoutScreen «boundary»
participant C as BillingController «control»
participant B as Booking «entity»
participant S as BookingService «entity»
participant R as PricingRule «entity»
participant I as Invoice «entity»
participant P as Payment «entity»
NV ->> UI : chọn lượt đặt sân
UI ->> C : openCheckout(bookingId)
C ->> B : getDetails()
B -->> C : booking
C ->> S : findByBooking(bookingId)
S -->> C : danh sách dịch vụ
alt còn vợt chưa trả (UC Trả vợt thuê)
  C -->> UI : cảnh báo
  UI -->> NV : yêu cầu ghi nhận trả
  NV ->> UI : xác nhận đã nhận lại
  UI ->> C : returnItems(bookingId)
  C ->> S : markReturned(quantity)
end
C ->> R : calculateCourtFee(courtId, start, end)
R -->> C : tiền sân
C ->> I : create(bookingId, courtAmount, serviceAmount)
I -->> C : hóa đơn UNPAID
C -->> UI : chi tiết hóa đơn
UI -->> NV : hiển thị tổng tiền
loop đến khi trả đủ
  NV ->> UI : nhập số tiền, phương thức
  UI ->> C : pay(invoiceId, amount, method)
  alt số tiền hợp lệ
    C ->> P : create(invoiceId, amount, method)
    C ->> I : applyPayment(amount)
    I -->> C : trạng thái, số còn thiếu
    opt hóa đơn PAID
      C ->> B : complete()
    end
    C -->> UI : kết quả, tiền thừa
  else số tiền ≤ 0
    C -->> UI : báo lỗi
  end
  UI -->> NV : hiển thị kết quả
end
```

Ghi khoản thu, cập nhật hóa đơn và lượt đặt sân nằm trong cùng một giao dịch; lỗi thì rollback.
