# 6.3. Class Diagram mức thiết kế

Sơ đồ dưới đây thống nhất với hợp đồng dữ liệu SV5 Unified. Các service là lớp điều phối nghiệp vụ; Repository là lớp truy cập dữ liệu; EventBus phát sự kiện thay đổi trạng thái. `BookingServiceLine` là lớp kết hợp giải quyết quan hệ nhiều-nhiều giữa Booking và Product.

```mermaid
classDiagram
  class ICourtService {
    <<interface>>
    +listCourts(filter)
    +saveCourt(data)
    +toggleMaintenance(courtId)
    +savePricingRule(data)
  }
  class IBookingService {
    <<interface>>
    +checkAvailability(courtId, date, start, end, excludeId)
    +quotePrice(data)
    +createBooking(data)
    +confirm(bookingId, staffId)
    +checkIn(bookingId)
    +complete(bookingId)
    +reschedule(bookingId, data)
    +cancel(bookingId)
  }
  class IInventoryService {
    <<interface>>
    +addService(bookingId, productId, qty)
    +returnRental(lineId, qty)
    +getServiceLines(bookingId)
    +getUnreturnedRentals(bookingId)
    +reserveStock(productId, qty)
    +releaseStock(productId, qty)
  }
  class IBillingService {
    <<interface>>
    +createInvoice(bookingId)
    +recordPayment(invoiceId, data)
    +getRevenueReport(fromDate, toDate)
  }
  class StandardPricing {
    +calculate(booking, rules)
    +discountFor(grossFee)
  }
  class VipPricing {
    +calculate(booking, rules)
    +discountFor(grossFee)
  }
  class EventBus {
    +subscribe(event, handler)
    +publish(event, data)
  }
  class User {
    -user_id: int
    -full_name: String
    -phone: String
    -role: Role
    -customer_tier: Tier
  }
  class Court {
    -court_id: int
    -court_code: String
    -court_type: CourtType
    -status: CourtStatus
  }
  class PricingRule {
    -rule_id: int
    -day_type: DayType
    -start_time: Time
    -end_time: Time
    -price_per_hour: Money
  }
  class Booking {
    -booking_id: int
    -booking_date: Date
    -start_time: Time
    -end_time: Time
    -court_fee: Money
    -status: BookingStatus
  }
  class Product {
    -product_id: int
    -product_name: String
    -product_type: ProductType
    -unit_price: Money
    -stock_quantity: int
  }
  class BookingServiceLine {
    -booking_service_id: int
    -quantity: int
    -returned_quantity: int
    -unit_price: Money
  }
  class Invoice {
    -invoice_id: int
    -court_amount: Money
    -service_amount: Money
    -discount_amount: Money
    -total_amount: Money
    -payment_status: PaymentStatus
  }
  class Payment {
    -payment_id: int
    -amount: Money
    -payment_method: Method
    -payment_type: PayType
    -status: PayStatus
  }

  StandardPricing <|-- VipPricing
  IBookingService ..> StandardPricing : uses via DI
  IBookingService ..> EventBus : publishes
  IInventoryService ..> IBookingService : checks booking
  IBillingService ..> IBookingService : gets booking
  IBillingService ..> IInventoryService : gets services
  User "1" -- "0..*" Booking : places
  Court "1" *-- "1..*" PricingRule : pricedBy
  Court "1" -- "0..*" Booking : bookedIn
  Booking "1" *-- "0..*" BookingServiceLine : contains
  Product "1" -- "0..*" BookingServiceLine : orderedAs
  Booking "1" -- "0..1" Invoice : billedBy
  Invoice "1" *-- "0..*" Payment : paidBy
```

## Trách nhiệm và phương thức nghiệp vụ

| Lớp | Trách nhiệm chính | Phương thức tiêu biểu |
|---|---|---|
| `IBookingService` | Quản lý vòng đời đặt sân | `checkAvailability`, `quotePrice`, `createBooking`, `checkIn`, `reschedule`, `cancel`, `complete` |
| `IInventoryService` | Quản lý sản phẩm, dịch vụ và đồ thuê | `addService`, `returnRental`, `getUnreturnedRentals`, `reserveStock`, `releaseStock` |
| `IBillingService` | Lập hóa đơn, ghi nhận thu tiền, báo cáo | `createInvoice`, `recordPayment`, `getRevenueReport` |
| `ICourtService` | Quản lý sân và bảng giá | `listCourts`, `saveCourt`, `toggleMaintenance`, `savePricingRule` |
| `StandardPricing`, `VipPricing` | Tính giá theo hạng khách | `calculate`, `discountFor` |
| `EventBus` | Phát/đăng ký sự kiện | `subscribe`, `publish` |
| `BookingServiceLine` | Lưu số lượng, đơn giá, số lượng đồ thuê đã trả | `quantity`, `returned_quantity`, `unit_price` |

## Quan hệ UML và bội số

- **Kế thừa:** `StandardPricing` và `VipPricing` kế thừa/triển khai cùng hợp đồng tính giá; người dùng được phân biệt bằng `User.role` (`CUSTOMER`, `STAFF`, `ADMIN`) trong mô hình dữ liệu hợp nhất. Không tạo các bảng con Customer/Staff/Admin riêng.
- **Liên kết (association):** `User 1 — 0..* Booking`; `Court 1 — 0..* Booking`; `Product 1 — 0..* BookingServiceLine`.
- **Hợp thành (composition):** `Court 1 *— 1..* PricingRule` (quy tắc giá thuộc sân); `Booking 1 *— 0..* BookingServiceLine` (dòng dịch vụ thuộc phiên đặt); `Invoice 1 *— 0..* Payment` (các khoản thu thuộc hóa đơn).
- **Liên kết hóa đơn:** `Booking 1 — 0..1 Invoice`; mỗi hóa đơn gắn duy nhất một booking, booking có thể chưa phát sinh hóa đơn.
- **Phụ thuộc:** `IBookingService` dùng `PricingStrategy` và `EventBus`; `IInventoryService` kiểm tra Booking; `IBillingService` lấy dữ liệu từ Booking và Inventory. Các phụ thuộc được cung cấp qua DI.
- **Bội số:** `Booking`–`Product` là N–N thông qua `BookingServiceLine`; một dòng dịch vụ chỉ tham chiếu một sản phẩm và một booking.

## Enum và bất biến nghiệp vụ

- `BookingStatus`: `PENDING`, `CONFIRMED`, `CHECKED_IN`, `COMPLETED`, `CANCELLED`.
- `PaymentStatus`: `UNPAID`, `PARTIAL`, `PAID`; trạng thái này thuộc `Invoice`, không thuộc `Booking`.
- `ProductType`: `CONSUMABLE`, `RENTAL`; `PaymentMethod`: `CASH`, `BANK_TRANSFER`; `PaymentType`: `DEPOSIT`, `FINAL`.
- `0 <= returned_quantity <= quantity`; chỉ sản phẩm `RENTAL` mới được ghi nhận trả.
- Tổng hóa đơn = tiền sân + tiền dịch vụ − chiết khấu; tổng Payment thành công không được vượt tổng hóa đơn.
- Hạng VIP được giảm 10% tiền sân theo PricingStrategy; `court_fee` lưu giá gốc, `discount_amount` lưu riêng trên Invoice.
