## 6.3 Class Diagram mức thiết kế

```mermaid
classDiagram
class User {
  <<abstract>>
  -userId: int
  -username: String
  -passwordHash: String
  -fullName: String
  -phone: String
  +authenticate(password) boolean
  +updateProfile(fullName, phone)
}
class Customer {
  +requestBooking(courtId, start, end) Booking
  +viewHistory() List~Booking~
}
class Staff {
  +checkIn(booking)
  +confirmPayment(invoice, amount, method)
}
class Admin {
  +manageProduct(product)
  +managePricing(rule)
}
class Court {
  -courtId: int
  -name: String
  -status: CourtStatus
  +isAvailable(start, end) boolean
}
class PricingRule {
  -ruleId: int
  -startTime: Time
  -endTime: Time
  -dayType: DayType
  -pricePerHour: Money
  +appliesTo(time) boolean
  +calculateFee(start, end) Money
}
class Booking {
  -bookingId: int
  -startTime: DateTime
  -endTime: DateTime
  -status: BookingStatus
  +checkIn()
  +addService(product, quantity) BookingService
  +removeService(lineId)
  +getServiceTotal() Money
  +complete()
  +cancel()
}
class BookingService {
  -lineId: int
  -quantity: int
  -returnedQty: int
  -unitPrice: Money
  +changeQuantity(quantity)
  +markReturned(quantity)
  +getSubtotal() Money
}
class Product {
  -productId: int
  -name: String
  -type: ProductType
  -unitPrice: Money
  -stockQty: int
  +hasStock(quantity) boolean
  +decreaseStock(quantity)
  +increaseStock(quantity)
}
class Invoice {
  -invoiceId: int
  -courtAmount: Money
  -serviceAmount: Money
  -status: InvoiceStatus
  -createdAt: DateTime
  +getTotal() Money
  +getAmountDue() Money
  +applyPayment(amount)
  +voidInvoice()
}
class Payment {
  -paymentId: int
  -amount: Money
  -method: PaymentMethod
  -paidAt: DateTime
  +validate() boolean
  +printReceipt()
}
User <|-- Customer
User <|-- Staff
Staff <|-- Admin
Customer "1" -- "0..*" Booking : places
Court "1" -- "0..*" Booking : isBookedIn
Court "1" *-- "1..*" PricingRule : pricedBy
Booking "1" *-- "0..*" BookingService : contains
Product "1" -- "0..*" BookingService : orderedAs
Booking "1" -- "0..1" Invoice : billedBy
Invoice "1" *-- "0..*" Payment : paidBy
Staff "1" -- "0..*" Invoice : issues
```

- **Kế thừa:** Customer và Staff kế thừa User, Admin kế thừa Staff; lưu chung bảng Users, phân biệt bằng cột role.
- **Composition:** dòng dịch vụ thuộc Booking, Payment thuộc Invoice, PricingRule thuộc Court.
- **BookingService** giải quyết quan hệ N–N giữa Booking và Product.
- **InvoiceStatus:** UNPAID, PARTIAL, PAID, VOID.
