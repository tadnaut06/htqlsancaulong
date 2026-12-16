# SV5 – Hệ thống đặt sân cầu lông: file bàn giao

Cập nhật: 16/12/2026, sau T11 (kiểm thử tích hợp toàn bộ trên bộ file thật) và chuẩn hóa kho cục bộ. Đây là nguồn duy nhất, thay cho mọi bản kế hoạch cũ.

## 0. Cách dùng (AI đọc trước)

Người dùng gửi file này kèm một câu:

> Đọc file. Làm task T_.

Nhiều agent chạy song song được: mỗi agent nhận một task ở mục 8, chỉ tạo đúng file của task đó.

Quy tắc:
1. Trả lời tiếng Việt, ngắn. Mục tiêu là **xong**, chưa cần giảng.
2. Không tạo hay sửa file của task khác. Cần file đó thì dựa vào hợp đồng ở mục 7, không đòi xem code.
3. Giữ đúng tên file, export, method, field. Muốn đổi thì ghi vào checkpoint và hỏi, không tự đổi.
4. Không thêm framework, thư viện, backend, tính năng ngoài file.
5. Phần của SV1–SV4 chỉ soát khi được yêu cầu, không làm thay.
6. **Ghi chú mọi thứ.** Mỗi task xong phải ghi vào mục 13 (bảng file, hành vi ngoài hợp đồng, điều task sau cần biết, kiểm thử đã và chưa chạy, tồn đọng, nhật ký). Ghi cả điều đã sai và đã sửa. Người dùng sẽ cho AI khác kéo cả dự án về đọc, nên điều gì không có trong file này coi như không ai biết.
7. **Cập nhật file này ngay khi xong từng task** (mục 12, 13), rồi đưa cho người dùng bản file mới và lệnh Git của task đó (mục 14). Không để dồn đến cuối.

### Chống đứt giữa chừng khi hết token

AI không biết chắc còn bao nhiêu hạn mức, nên **luôn** làm như sau, không đợi sắp hết:

1. Xuất từng file một, mỗi file một khối code có đường dẫn. Dòng cuối file là dấu EOF: `// EOF đường-dẫn` (JS), `/* EOF đường-dẫn */` (CSS), `<!-- EOF đường-dẫn -->` (HTML), `[HẾT mục X]` (văn bản).
2. **Ngay sau mỗi file** in checkpoint:
```text
CHECKPOINT T_ | xong: <file> | còn: <file> | ghi chú: <giả định, lỗi>
Tiếp: "Đọc file. Làm task T_, từ file <file>."
```
3. Có cảnh báo giới hạn, hoặc câu trả lời đã dài: không mở file mới, in checkpoint rồi dừng.
4. Người dùng nhắn `CHỐT`: dừng ngay, chỉ in checkpoint.
5. File thiếu dấu EOF coi như hỏng: phiên sau viết lại nguyên file đó, không nối đoạn dở.

Người dùng: sau mỗi checkpoint, dán nó vào mục 12.

Khi có lỗi: gửi file này + file bị lỗi + nguyên văn lỗi.

## 1. Bối cảnh và lịch sử

- Đồ án nhóm 5 người (phân tích thiết kế hệ thống đặt sân cầu lông). Người dùng file này là **SV5**.
- SV5 **được chấm bảo vệ độc lập**, cả code lẫn phần viết.
- Đã có: bảng phân công, quy ước ngôn ngữ, ERD + lược đồ quan hệ (8 bảng), kế hoạch SV5 bản đầu, đề xuất chốt khung của một bạn trong nhóm.
- Phiên 13/12: rà lại kế hoạch, sửa lỗi (mục 3), viết file này. Tiến độ code xem mục 12. Sau đó đã soát ERD (mục 4), use case (mục 4b), DFD (mục 4c).
- Tên trong nhóm: **Dũng = SV2** (DFD, ERD, CSDL); Đạt gửi use case (có vẻ là SV3).
- Đã làm thử phần SV2 (văn bản 4.2/4.3/7, schema.sql, courts.html). **Không thuộc SV5**, không nằm trong các task ở mục 8.

### Phân công

| SV | Phần viết | Màn prototype |
|---|---|---|
| 1 | Mục 1–3 (≥5 yêu cầu phi chức năng), 4.1 phân rã chức năng, 10, phụ lục; ghép báo cáo | Tổng quan / tra cứu |
| 2 | 4.2 DFD, 4.3 ERD, 7 CSDL (≥2 index, ≥3 ràng buộc, 1 transaction) | Sân và bảng giá |
| 3 | 5.1–5.4 use case, activity, analysis class; 6.2 sequence đặt sân | Đặt sân |
| 4 | Use case dịch vụ, thanh toán; 6.2 sequence thanh toán; 6.3 class diagram | Dịch vụ và thanh toán |
| **5** | **6.1 kiến trúc, 6.4 subsystem (≥2), 8 design pattern (≥2)** | **Đăng nhập, Báo cáo doanh thu** |

### Quy ước ngôn ngữ (đã có)

- Giao diện, use case, DFD, báo cáo: **tiếng Việt**.
- Bảng, cột, enum, class, method, pattern: **tiếng Anh**.

## 2. Quyết định đang dùng

| Việc | Giá trị | Trạng thái |
|---|---|---|
| Công nghệ | HTML, CSS, JS module thuần; dữ liệu giả; chạy bằng Live Server | Giả định |
| Màu | `#16A34A` trên nền trắng | Chờ nhóm duyệt |
| 8 bảng | Users, Courts, PricingRules, Bookings, Products, BookingServices, Invoices, Payments | Khớp ERD |
| Tác nhân → role | Khách hàng `CUSTOMER`, Nhân viên quản lý `STAFF`, Quản trị viên `ADMIN` | Theo đề xuất nhóm |
| 5 trạng thái booking | `PENDING, CONFIRMED, CHECKED_IN, COMPLETED, CANCELLED` | **Đề xuất**, kế hoạch cũ chưa liệt kê |
| Khách quen | `customer_tier = 'LOYAL'`, giảm 10% tiền sân; lên hạng khi ≥10 lượt hoàn thành | Đề xuất |
| AI Agent | Không làm | Theo đề xuất nhóm |
| Hạn nộp | Chưa biết, lịch tính đến 20/12 | Hỏi SV1 |

## 3. Lỗi của kế hoạch cũ, đã sửa trong file này

1. Lịch không có ngày nào viết `bookingService`, `inventoryService` dù báo cáo và pattern cần chúng.
2. SV2 không có cột `service_fee`. Đúng là `Invoices.service_amount`, `court_amount`; `Bookings.court_fee`.
3. Đăng nhập chỉ bằng email là sai vì `email` được phép rỗng. Đăng nhập bằng **email hoặc SĐT**.
4. Tính giá nhận một `rule` sẽ sai khi giờ chơi vắt qua hai khung. Phải cộng theo từng khung.
5. Strategy truyền cố định qua constructor không chọn được theo từng khách. Truyền hàm chọn strategy.
6. "Tổng = sân + dịch vụ" thiếu `discount_amount`. Giảm khách quen đã nằm trong `court_fee`, nên `discount_amount = 0`.
7. "Application → Domain → Data" mâu thuẫn với cây code. Dùng phân tầng nới lỏng (mục 6).
8. Thiếu file khai báo interface, nơi khởi tạo và đăng ký Observer, trang đích sau đăng nhập, trang demo.
9. Thiếu `confirm`, `complete` nên booking không đi hết 5 trạng thái.

## 4. CSDL

Ký hiệu: NN = NOT NULL, UQ = UNIQUE. Tiền là NUMERIC(12,2).

- **Users**: user_id PK, full_name NN, phone UQ NN, email UQ, password_hash NN, role NN, customer_tier, is_active NN, created_at NN
- **Courts**: court_id PK, court_code UQ NN, court_name NN, court_type NN, status NN, description
- **PricingRules**: rule_id PK, court_id FK NN, day_type NN, start_time NN, end_time NN, price_per_hour NN, is_active NN
- **Bookings**: booking_id PK, customer_id FK→Users NN, staff_id FK→Users, court_id FK NN, booking_date NN, start_time NN, end_time NN, court_fee NN, status NN, note, created_at NN
- **Products**: product_id PK, product_name UQ NN, product_type NN, unit NN, unit_price NN, stock_quantity NN, is_active NN
- **BookingServices**: booking_service_id PK, booking_id FK NN, product_id FK NN, quantity NN, unit_price NN, returned_quantity NN mặc định 0 (**đề xuất thêm**, cho use case Trả vợt thuê), created_at NN
- **Invoices**: invoice_id PK, booking_id FK UQ NN, court_amount NN, service_amount NN, discount_amount NN, total_amount NN, payment_status NN, issued_at NN
- **Payments**: payment_id PK, invoice_id FK NN, amount NN, payment_method NN, payment_type NN, status NN, paid_at NN

Quan hệ: Users 1–n Bookings (khách đặt; nhân viên xác nhận, có thể trống); Courts 1–n Bookings, PricingRules; Bookings 1–n BookingServices n–1 Products; Bookings 1–0..1 Invoices 1–n Payments.

### Kết quả soát ERD (gửi SV2)

Đúng: 8 bảng, 8 khóa ngoại, bản số, tên cột hai sơ đồ khớp nhau. Cần sửa:

- Thêm CHECK: mọi enum ở mục 5; Courts.status (ACTIVE, MAINTENANCE); end_time > start_time (Bookings, PricingRules); price_per_hour > 0; quantity > 0; amount > 0; tồn kho, đơn giá, các cột tiền ≥ 0; total = court + service − discount; 0 ≤ returned_quantity ≤ quantity.
- Chống trùng bằng PostgreSQL `EXCLUDE USING gist` (cần btree_gist): Bookings theo sân + khoảng thời gian, bỏ CANCELLED; PricingRules theo sân + day_type + khung giờ, chỉ is_active.
- ERD: tách điểm nối của "đặt"/"xác nhận" (bên Users) và "sử dụng"/"phát sinh" (bên Bookings).
- Giả định ghi vào báo cáo: thu cọc thì lập hóa đơn ngay; hủy không hoàn cọc; cột tiền trong Invoices lưu dư có chủ đích để chốt số liệu; khách phải có tài khoản.

## 4b. Use case (đã soát)

Đã có: 3 sơ đồ (quản trị; đặt sân; dịch vụ và thanh toán), đủ ≥3 actor, ≥8 use case. Quản trị viên kế thừa Nhân viên quản lý. Đăng nhập là tiền điều kiện, không dùng include: đúng.

Cần sửa (ý 1, 2, 4 đã gửi nhóm):

1. (SV3) Nối Nhân viên quản lý với "Đặt sân" và "Xem lịch sân trống" (khách gọi điện, đến quầy).
2. (SV3) Tách "Hủy / Đổi lịch" thành "Hủy đặt sân" và "Đổi lịch". "Đổi lịch" include "Kiểm tra sân trống" và "Tính giá sân".
3. (Cả nhóm) Actor đang vẽ hình chữ nhật: thêm «actor» hoặc đổi sang hình người.
4. (SV3) Chưa rõ khách có tài khoản từ đâu: thêm "Đăng ký tài khoản", hoặc ghi giả định tài khoản do quản trị viên tạo. SV5 không làm màn đăng ký.
5. (SV2, SV4) "Trả vợt thuê" cần cột returned_quantity.
6. (Dũng đề xuất, chờ nhóm chốt) Thêm "Đặt cọc": «extend» vào "Đặt sân" (cọc không bắt buộc), mũi tên đứt từ Đặt cọc đến Đặt sân. Không có cổng thanh toán nên nhân viên ghi nhận cọc.

| Use case | Method |
|---|---|
| (Đăng nhập, tiền điều kiện) | AuthService.login |
| Xem lịch sân trống | checkAvailability |
| Đặt sân / Kiểm tra sân trống / Tính giá sân | createBooking / checkAvailability / PricingStrategy |
| Hủy, Đổi lịch, Xem chi tiết | cancel, reschedule, getBooking |
| Xác nhận đặt sân, Check-in | confirm, checkIn |
| Đặt cọc | createInvoice, recordPayment (type DEPOSIT) |
| Gọi dịch vụ / Kiểm tra tồn kho | addService / getStock |
| Trả vợt thuê | returnRental |
| Thanh toán hóa đơn (trả đủ → COMPLETED) | createInvoice, recordPayment |
| Xem báo cáo doanh thu, thống kê đặt sân (**chỉ ADMIN**) | getRevenueReport |
| Quản lý sân, bảng giá, tài khoản, sản phẩm và kho | Ngoài phần code của SV5 |

## 4c. DFD (của Dũng)

Có: ngữ cảnh, mức 0 (tiến trình 1.0–5.0, kho D1–D5), mức 1 của 2.0. Ngữ cảnh và mức 0 cân bằng.

Người dùng đã gửi Dũng, chờ sửa:

- Luồng Nhân viên thiếu xác nhận đặt sân và đổi lịch.
- 4.0 cần ghi trạng thái hoàn thành vào D3.
- D1 chỉ được đọc: thêm 6.0 Quản lý tài khoản để ghi và đọc D1.

Chưa gửi:

- Luồng của 6.0 phải có cả ở sơ đồ ngữ cảnh.
- 2.4 đổi lịch phải tính lại giá: thêm luồng D2, D1 → 2.4.
- "Hạng VIP" → "hạng khách quen".
- Nhân viên cập nhật trạng thái sân có trong DFD nhưng use case không có.

Ảnh hưởng code SV5: không. confirm, reschedule, và recordPayment → complete đã có ở mục 7.

## 5. Giá trị enum

| Field | Giá trị |
|---|---|
| role | CUSTOMER, STAFF, ADMIN |
| customer_tier | REGULAR, LOYAL |
| day_type | WEEKDAY, WEEKEND (thứ 7, CN) |
| booking status | xem mục 2 |
| payment_status | UNPAID, PARTIAL, PAID |
| payment_method | CASH, TRANSFER |
| payment_type | DEPOSIT, FINAL |
| Payments.status | SUCCESS, FAILED |
| product_type | DRINK, SHUTTLECOCK, RENTAL |
| Courts.status | ACTIVE, MAINTENANCE |
| court_type | STANDARD, VIP |

Ngày `'YYYY-MM-DD'`, giờ `'HH:MM'`, thời điểm `'YYYY-MM-DDTHH:MM'`.

## 6. Kiến trúc và cây file

```mermaid
flowchart TD
  P[Presentation] --> A[Application / Service]
  A --> D[Domain / Business]
  A --> R[Data Access]
  R --> DB[(Database - mockData)]
```

| Tầng | Trách nhiệm | Không được |
|---|---|---|
| Presentation | Hiển thị, nhận thao tác, chặn trang theo vai trò | Import từ data hoặc domain |
| Application | Điều phối use case, đăng nhập và phiên làm việc | Đụng DOM |
| Domain | Luật giá, trạng thái, sự kiện | Gọi tầng khác |
| Data Access | Đọc, ghi dữ liệu | Chứa luật nghiệp vụ |
| Database | Lưu trữ | |

Đây là **phân tầng nới lỏng**: Application được gọi thẳng cả Domain và Data Access; phụ thuộc chỉ đi xuống; Domain không phụ thuộc ai.

```text
sv5/
  presentation/  theme.css, login.html, login.js, report.html, report.js,
                 booking.html (trang chờ SV3), dashboard.html (trang chờ SV1,
                 link sang report chỉ hiện với ADMIN), demo.html
  application/   interfaces.js, container.js, listeners.js, authService.js,
                 bookingService.js, inventoryService.js, billingService.js
  domain/        bookingStatus.js, pricingStrategy.js, eventBus.js
  data/          mockData.js, repositories.js
```

Chạy Live Server từ thư mục `sv5/`. Nếu dùng Git: nhánh `sv5`, mỗi ngày ≥1 commit.

## 7. Hợp đồng code

Mọi method chạy đồng bộ. Lỗi thì `throw new Error('<thông báo tiếng Việt>')`.

### data

- `mockData.js`: `export const db = { users, courts, pricingRules, bookings, products, bookingServices, invoices, payments }`, field đúng mục 4.
- `repositories.js`: export `userRepo, courtRepo, pricingRuleRepo, bookingRepo, productRepo, bookingServiceRepo, invoiceRepo, paymentRepo`, mỗi cái có `getAll(), getById(id), add(obj), update(id, patch)`; `getAll` trả mảng; `getById` trả object hoặc undefined; `add`, `update` trả object; `add` tự tăng id; id là số. Trường id theo mục 4. Mọi hàm trả **bản sao**: muốn đổi dữ liệu phải gọi `add`/`update`. Thêm `sessionRepo { get(), set(user), clear() }` dùng `sessionStorage`.

### domain (chép nguyên, không cần agent)

`domain/bookingStatus.js`

```js
export const BookingStatus = Object.freeze({
  PENDING: 'PENDING', CONFIRMED: 'CONFIRMED', CHECKED_IN: 'CHECKED_IN',
  COMPLETED: 'COMPLETED', CANCELLED: 'CANCELLED'
});
const NEXT = {
  PENDING: ['CONFIRMED', 'CANCELLED'], CONFIRMED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: ['COMPLETED'], COMPLETED: [], CANCELLED: []
};
export const canTransition = (from, to) => NEXT[from]?.includes(to) ?? false;
export const isOverlap = (a, b) => a.start_time < b.end_time && a.end_time > b.start_time;
```

Trùng giờ chỉ xét cùng sân, cùng ngày, bỏ lượt CANCELLED.

`domain/pricingStrategy.js` (`rules` truyền vào đã lọc theo sân, day_type, is_active)

```js
const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

export class StandardPricing {
  calculate(booking, rules) {
    const s = toMin(booking.start_time), e = toMin(booking.end_time);
    let total = 0, covered = 0;
    for (const r of rules) {
      const m = Math.min(e, toMin(r.end_time)) - Math.max(s, toMin(r.start_time));
      if (m > 0) { total += (m / 60) * r.price_per_hour; covered += m; }
    }
    if (e <= s || covered !== e - s) throw new Error('Khung giờ không hợp lệ');
    return total;
  }
}
export class LoyalPricing extends StandardPricing {
  calculate(booking, rules) {
    return Math.round(super.calculate(booking, rules) * 0.9);
  }
}
export const selectPricingStrategy = customer =>
  customer.customer_tier === 'LOYAL' ? new LoyalPricing() : new StandardPricing();
```

`domain/eventBus.js`

```js
export class EventBus {
  #handlers = {};
  subscribe(event, handler) {
    (this.#handlers[event] ??= []).push(handler);
  }
  publish(event, data) {
    for (const handle of this.#handlers[event] ?? []) {
      try { handle(data); } catch (error) { console.error(error); }
    }
  }
}
```

### application

`application/interfaces.js` (chép nguyên)

```js
const todo = () => { throw new Error('Not implemented'); };
export class IBookingService {
  checkAvailability() { todo(); }
  createBooking() { todo(); }
  confirm() { todo(); }
  checkIn() { todo(); }
  complete() { todo(); }
  reschedule() { todo(); }
  cancel() { todo(); }
  getBooking() { todo(); }
}
export class IInventoryService {
  addService() { todo(); }
  reserveStock() { todo(); }
  releaseStock() { todo(); }
  getServiceLines() { todo(); }
  getStock() { todo(); }
  returnRental() { todo(); }
}
export class IBillingService {
  createInvoice() { todo(); }
  recordPayment() { todo(); }
  getRevenueReport() { todo(); }
}
```

`application/container.js` (chép nguyên). Đây là nơi duy nhất khởi tạo service; presentation chỉ import từ đây, màn của SV3, SV4 cũng vậy.

```js
import * as repos from '../data/repositories.js';
import { EventBus } from '../domain/eventBus.js';
import { selectPricingStrategy } from '../domain/pricingStrategy.js';
import { AuthService } from './authService.js';
import { BookingService } from './bookingService.js';
import { InventoryService } from './inventoryService.js';
import { BillingService } from './billingService.js';
import { ScheduleListener, NotificationListener } from './listeners.js';

export const eventBus = new EventBus();
export const authService = new AuthService({ repos });
export const bookingService = new BookingService({ repos, eventBus, selectStrategy: selectPricingStrategy });
export const inventoryService = new InventoryService({ repos, bookingService });
export const billingService = new BillingService({ repos, bookingService, inventoryService });
export const schedule = new ScheduleListener({ repos });
export const notifications = new NotificationListener();

for (const listener of [schedule, inventoryService, notifications]) {
  eventBus.subscribe('statusChanged', data => listener.onStatusChanged(data));
}
```

Các service (export đúng tên, `extends` interface tương ứng):

| Service (constructor) | Method |
|---|---|
| AuthService `({repos})` | `login(identifier, password)` trả user bỏ password_hash; `logout()`; `currentUser()` |
| BookingService `({repos, eventBus, selectStrategy})` | `checkAvailability(courtId, date, startTime, endTime, excludeId)`; `createBooking({customerId, courtId, date, startTime, endTime, note})`; `confirm(bookingId, staffId)`; `checkIn(bookingId)`; `complete(bookingId)`; `reschedule(bookingId, {courtId, date, startTime, endTime})`; `cancel(bookingId)`; `getBooking(bookingId)` |
| InventoryService `({repos, bookingService})` | `addService(bookingId, productId, quantity)`; `reserveStock(productId, qty)`; `releaseStock(productId, qty)`; `getServiceLines(bookingId)`; `getStock(productId)`; `returnRental(bookingServiceId, quantity)`; `onStatusChanged({booking, to})` |
| BillingService `({repos, bookingService, inventoryService})` | `createInvoice(bookingId)`; `recordPayment(invoiceId, {amount, method, type, paidAt})`; `getRevenueReport(fromDate, toDate)` |

Luật:

- Mỗi lần tạo, đổi trạng thái, đổi lịch: `eventBus.publish('statusChanged', {booking, from, to})`.
- `createBooking` ra PENDING, tính `court_fee` bằng `selectStrategy(customer).calculate(booking, rules)`.
- `reschedule` chỉ khi PENDING/CONFIRMED, tính lại giá.
- `addService` chặn booking COMPLETED/CANCELLED, chặn thiếu kho.
- Chuyển sang CANCELLED thì InventoryService trả kho `quantity − returned_quantity` của mọi dòng dịch vụ.
- `returnRental` chỉ cho product_type RENTAL, không quá số chưa trả; tăng returned_quantity và trả kho.
- `createInvoice`: chưa có thì tạo, đã có thì tính lại số tiền và payment_status (để cộng dịch vụ gọi sau khi cọc); `total = court_fee + service_amount − discount_amount`; `discount_amount = 0`.
- `recordPayment` chặn trả quá số còn lại; trả đủ → PAID; nếu booking đang CHECKED_IN thì gọi `complete`.
- Báo cáo: chỉ hóa đơn PAID, mỗi hóa đơn một lần; ngày = `paid_at` SUCCESS muộn nhất (lấy 10 ký tự đầu). Cọc của hóa đơn chưa trả đủ không tính.
- Báo cáo trả: `{ total, courtTotal, serviceTotal, discountTotal, bookingCount, byDay:[{date,total}], byCourt:[{courtId,courtName,count,total}] }`.

Chi tiết thêm:

- `login` lưu user bằng `repos.sessionRepo.set`; sai thì throw; `currentUser()` trả user hoặc null; `logout` gọi `clear`.
- `getServiceLines`, `addService` trả dòng BookingServices đúng field mục 4.
- `listeners.js`: `ScheduleListener({repos})` có `onStatusChanged(data)`, `busySlots(courtId, date)` trả `[{bookingId, startTime, endTime}]`, không gồm CANCELLED. `NotificationListener` có `onStatusChanged(data)` và mảng `messages` (tiếng Việt).

### presentation

- `theme.css`: `--primary: #16A34A`, nền trắng; class dùng chung: `.card, .btn, .btn-alt, .input, .error, .table, .stats, .stat, .chart, .bar, .empty`.
- Đăng nhập: ô "Email hoặc số điện thoại" + mật khẩu; báo lỗi khi sai; CUSTOMER → booking.html, STAFF/ADMIN → dashboard.html.
- Báo cáo: chưa đăng nhập → login.html; chỉ ADMIN xem, role khác → "Bạn không có quyền xem". Lọc từ ngày–đến ngày (mặc định 2026-12-07 → 2026-12-12); 4 thẻ (tổng, tiền sân, tiền dịch vụ, số lượt đặt = số hóa đơn đã trả); biểu đồ cột theo ngày bằng div + CSS; bảng theo sân (số lượt, doanh thu); thông báo khi trống; nút đăng xuất.
- demo.html: nút chạy từng kịch bản và in kết quả: (a) ngày 2026-12-22 10:00–12:00, đặt sân 1 cho khách 3 (120000) và sân 2 cho khách 4 (108000); (b) hủy booking 5 thì lịch, kho, thông báo đổi; (c) chạy trước (b): thêm 1 vợt vào booking 5 (tồn 10 → 9) rồi trả (9 → 10).

### Dữ liệu mẫu và kết quả phải ra

Mật khẩu mọi tài khoản `123456`; mock lưu `password_hash: 'demo$123456'` (bản thật băm và kiểm tra ở máy chủ).

| user_id | email | phone | role | tier |
|---|---|---|---|---|
| 1 | admin@demo.vn | 0900000001 | ADMIN | – |
| 2 | staff@demo.vn | 0900000002 | STAFF | – |
| 3 | khach@demo.vn | 0900000003 | CUSTOMER | REGULAR |
| 4 | quen@demo.vn | 0900000004 | CUSTOMER | LOYAL |

- Sân: 1 = "Sân 1" (S1), 2 = "Sân 2" (S2).
- Giá cả hai sân: WEEKDAY 05:00–17:00 60000; WEEKDAY 17:00–22:00 100000; WEEKEND 05:00–22:00 120000.
- Sản phẩm: 1 Nước suối 10000, tồn 99; 2 Quả cầu 25000, tồn 50; 3 Thuê vợt 30000, tồn 10.

| booking | khách | sân | ngày, giờ | court_fee | dịch vụ | trạng thái | thanh toán |
|---|---|---|---|---|---|---|---|
| 1 | 3 | 1 | 2026-12-07 16:00–18:00 | 160000 | 2 nước = 20000 | COMPLETED | cọc 50000 + trả 130000, ngày 07 |
| 2 | 4 | 2 | 2026-12-08 18:00–20:00 | 180000 | 1 vợt = 30000 (đã trả) | COMPLETED | 210000, ngày 08 |
| 3 | 3 | 1 | 2026-12-12 08:00–10:00 | 240000 | – | COMPLETED | 240000, ngày 12 |
| 4 | 3 | 2 | 2026-12-12 10:00–11:00 | 120000 | – | CANCELLED | không |
| 5 | 3 | 1 | 2026-12-21 08:00–09:00 | 60000 | 1 nước | CONFIRMED | không |

Kiểm tra báo cáo 07/12 → 12/12:

- Tổng **630000** = sân 580000 + dịch vụ 50000; 3 lượt.
- Theo ngày: 07: 180000; 08: 210000; 12: 240000.
- Theo sân: Sân 1: 2 lượt, 420000; Sân 2: 1 lượt, 210000.
- Chỉ ngày 08: 210000.
- Hủy booking 5: tồn nước 99 → 100.

## 8. Chia việc

### Đợt 0: bạn tự làm, không tốn token

**T0:** tạo cây thư mục mục 6, chép 5 file có sẵn ở mục 7: `bookingStatus.js, pricingStrategy.js, eventBus.js, interfaces.js, container.js`.

### Đợt 1: song song, mỗi agent một task, không chờ nhau

| Task | File được tạo | Xong khi | Hạn |
|---|---|---|---|
| T1 Dữ liệu | data/mockData.js, data/repositories.js | Đúng field mục 4, dữ liệu mẫu mục 7 | 14/12 |
| T2 Đăng nhập | application/authService.js, presentation/login.html, login.js | Đăng nhập bằng email hoặc SĐT, chuyển đúng trang | 15/12 |
| T3 Giao diện chung | presentation/theme.css, booking.html, dashboard.html | Đủ class mục 7; link báo cáo chỉ hiện với ADMIN | 15/12 |
| T4 Đặt sân | application/bookingService.js | Đủ 8 method, đúng luật | 16/12 |
| T5 Kho và nơi nhận | application/inventoryService.js, listeners.js | Hủy thì trả kho; trả vợt đúng | 16/12 |
| T6 Thanh toán | application/billingService.js | Báo cáo đúng cấu trúc và luật | 17/12 |
| T7 Màn báo cáo | presentation/report.html, report.js | Đủ 4 thẻ, biểu đồ, bảng, phân quyền | 17/12 |
| T8 Demo | presentation/demo.html | Ba kịch bản a, b, c | 17/12 |
| T9 Văn bản 6 | Mục 6.1, 6.4 (tiếng Việt, có sơ đồ mermaid) | Khớp mục 6, 7, 9 | 18/12 |
| T10 Văn bản 8 | Mục 8, đủ 5 ý mỗi pattern, kèm trích code ngắn | Khớp mục 7, 9 | 18/12 |

### Đợt 2: tuần tự, sau khi đợt 1 xong

| Task | Việc | Xong khi | Hạn |
|---|---|---|---|
| T11 Ghép và sửa lỗi | Bạn chạy Live Server, gửi lỗi cho một agent | Ra đúng số mục 7, ba kịch bản demo chạy | 18/12 |
| T12 Nộp | Danh sách ảnh cần chụp, ghép T9 + T10 | Đã gửi SV1 | 19/12 |
| T13 Bảo vệ | Agent hỏi từng câu, giải thích code | Trả lời được mục 11 | 20/12 |

Code chỉ chạy thử được khi đủ T0–T8. Đã gửi bảng method ở mục 9 cho SV3, SV4 thì không đổi tên nữa.

## 9. Nội dung cho mục 6.1, 6.4, 8

6.1: dùng sơ đồ, bảng và cây file ở mục 6.

6.4:

| Subsystem (interface) | Operation chính | Phụ thuộc |
|---|---|---|
| BookingSubsystem (IBookingService) | checkAvailability, createBooking, confirm, checkIn, complete, reschedule, cancel, getBooking | Không phụ thuộc subsystem khác |
| InventorySubsystem (IInventoryService) | addService, reserveStock, releaseStock, getServiceLines, getStock, returnRental | IBookingService |
| BillingSubsystem (IBillingService) | createInvoice, recordPayment, getRevenueReport | IBookingService, IInventoryService |

8:

| Ý | Strategy | Observer |
|---|---|---|
| Vấn đề | Giá khác nhau giữa khách thường và khách quen | Booking đổi trạng thái thì nhiều nơi phải cập nhật |
| Pattern | Strategy + Dependency Injection | Observer qua EventBus |
| Áp dụng | StandardPricing, LoyalPricing; hàm chọn truyền vào BookingService | Lịch, kho, thông báo đăng ký statusChanged |
| Lợi ích | Thêm cách tính không sửa bookingService | Thêm nơi nhận không sửa bookingService |
| Trade-off | Thêm lớp; phải sửa hàm chọn khi thêm cách tính | Khó lần luồng; lỗi nơi nhận phải bắt riêng, dễ lệch dữ liệu |

## 10. Cần chốt với nhóm

| Với | Nội dung | Hạn |
|---|---|---|
| SV1 | Thêm nhóm chức năng **(6) Quản lý tài khoản & phân quyền** (đề xuất mới chỉ có 5, thiếu đăng nhập); yêu cầu phi chức năng cho đăng nhập, báo cáo; hạn nộp | 14/12 |
| SV2 (Dũng) | Sửa DFD theo mục 4c, mức 0 đủ 6 nhóm; sửa ERD theo mục 4, thêm returned_quantity; đồng ý enum mục 5 | 14/12 |
| SV3 | Sequence đặt sân dùng checkAvailability → createBooking → confirm; đúng 5 trạng thái; sửa use case mục 4b | 15/12 |
| SV4 | getServiceLines, returnRental, createInvoice, recordPayment; class diagram có PricingStrategy và 3 interface | 15/12 |
| Cả nhóm | Màu #16A34A; quy tắc khách quen | 15/12 |

## 11. Checklist và câu hỏi bảo vệ

- [ ] Đăng nhập đúng, sai đều phản hồi; mỗi role vào đúng trang
- [ ] Chỉ ADMIN xem được báo cáo
- [ ] Tổng = sân + dịch vụ − giảm giá; khớp số mục 7
- [ ] presentation chỉ import từ application/container.js
- [ ] Thêm nơi nhận sự kiện hoặc cách tính giá mà không sửa bookingService
- [ ] Tên method, trạng thái khớp sơ đồ SV3, SV4
- [ ] Mục 6.1, 6.4, 8 đã vào báo cáo

| Câu hỏi | Ý trả lời |
|---|---|
| Vì sao phân tầng? | Đổi giao diện hoặc CSDL ít phải sửa luật nghiệp vụ |
| Sao Application gọi thẳng Data Access? | Phân tầng nới lỏng; Domain thuần, dễ kiểm thử |
| Tầng khác subsystem? | Tầng chia theo vai trò kỹ thuật, subsystem theo nghiệp vụ |
| Strategy hơn if/else? | Logic tính giá tách riêng, BookingService không đổi |
| Observer dở ở đâu? | Khó lần luồng, phụ thuộc thứ tự, lỗi phải xử lý riêng |
| Chống đặt trùng giờ? | checkAvailability chưa đủ, cần transaction hoặc ràng buộc CSDL (mục 7 báo cáo) |
| Mật khẩu? | Bản demo là giả; bản thật chỉ lưu hash, kiểm tra ở máy chủ |

## 12. Tiến độ

Trạng thái: chưa / đang làm / dở / xong. Chi tiết từng task (hành vi, kiểm thử, tồn đọng): xem mục 13.

| Task | Trạng thái | Checkpoint cuối |
|---|---|---|
| T0 | xong | 5 file chép sẵn đã có trong sv5/ |
| T1 | xong | data/mockData.js, data/repositories.js |
| T2 | xong | application/authService.js, presentation/login.html, login.js (authService chạy thử bằng Node; login chạy thử trên Chromium cùng T3; chi tiết mục 13) |
| T3 | xong | presentation/theme.css, booking.html, dashboard.html (đã chạy thử trên Chromium: đăng nhập, phân quyền, đăng xuất, giao diện máy tính và điện thoại) |
| T4 | xong | application/bookingService.js (đã chạy thử bằng Node, 51/51 kiểm tra đạt: 8 method, giá, trùng giờ, 5 trạng thái, đổi lịch, sự kiện) |
| T5 | xong | application/inventoryService.js, listeners.js (listeners chạy thử bằng Node với repo giả; inventoryService đã chạy với dữ liệu thật ở lần tích hợp 14/12, mục 13.4) |
| T6 | xong | application/billingService.js (46/46 kiểm tra đạt bằng Node với repo giả và dữ liệu mẫu mục 7; báo cáo ra đúng 630000 và các số mục 7) |
| T7 | xong | presentation/report.html, report.js (đã chạy thử trên Chromium với dữ liệu mẫu mục 7: phân quyền, 4 thẻ, biểu đồ, bảng, lọc, trống, lỗi; chạy với theme.css và container giả, **chưa** với file thật của bạn; mục 13) |
| T8 | xong | presentation/demo.html (đã chạy thử trên Chromium, 18 kiểm tra đạt, với BookingService **thử rút gọn**; chưa chạy với bộ file thật của bạn; mục 13) |
| T9 | xong | docs/T9_muc_6_1_6_4.md (mục 6.1 và 6.4, tiếng Việt, 4 sơ đồ mermaid đã vẽ thử được; soát lại ba lần, lần 3 có 5 lỗi (kể cả vẽ lại Hình 6.4), lần 4 đối chiếu mã thật, thêm 6 sửa; chi tiết mục 13) |
| T10 | xong | docs/T10_muc_8.md (mục 8: Strategy + Dependency Injection, Observer qua EventBus, mỗi pattern đủ 5 ý kèm trích code; 2 sơ đồ mermaid đã vẽ thử được; soát lại lần 3 và 4 (mã thật), sửa "nơi nhận tự đăng ký" và cách mô tả chống trùng giờ; chi tiết mục 13) |
| T11 | xong | Kiểm thử tích hợp toàn bộ `sv5/` trên bộ file thật (14/14 check Node + 24/24 check Edge CDP headless); sửa lệch `<header class="topbar">` ở `report.html` và `demo.html` cho khớp `theme.css` |
| T12 | chưa | |
| T13 | chưa | |

## 13. Ghi chú triển khai (nhật ký, đọc kỹ trước khi làm tiếp)

Mục này ghi **mọi thứ đã làm, đã quyết, đã kiểm thử và còn tồn đọng**, để AI hoặc người khác kéo dự án về đọc là hiểu, không phải hỏi lại. Cập nhật lần cuối: 14/12/2026, sau T10. Mục 7 vẫn là hợp đồng gốc; mục này chỉ bổ sung những gì mục 7 chưa nói rõ.

### 13.0 Thứ tự đọc cho AI mới

1. Mục 0 (quy tắc), 2 (quyết định), 5 (enum), 7 (hợp đồng code).
2. Mục 12 (tiến độ), rồi mục 13 này.
3. Code trong `sv5/`, theo thứ tự `domain` → `data` → `application` → `presentation`.
4. Mục 10 và 4b, 4c chỉ cần đọc khi làm việc với SV1–SV4.

### 13.1 Bản đồ file đã có

| File | Task | Trạng thái | Đã kiểm thử bằng |
|---|---|---|---|
| domain/bookingStatus.js, pricingStrategy.js, eventBus.js | T0 | Chép nguyên từ mục 7, không sửa | Gián tiếp qua test T4 |
| application/interfaces.js, container.js | T0 | Chép nguyên từ mục 7, không sửa | Gián tiếp. Sau T6 đã đủ file để container tải được; **chưa** chạy thử trên trình duyệt |
| data/mockData.js, repositories.js | T1 | Xong (làm ở phiên khác). Phiên 14/12 chỉ đọc lại: khớp mục 4 và mục 7 | Gián tiếp qua test T2, T4 (dùng repo thật) |
| application/authService.js | T2 | Xong | Node |
| presentation/login.html, login.js | T2 | Xong | Chromium (Playwright) |
| presentation/theme.css, booking.html, dashboard.html | T3 | Xong (làm lại một lần, xem 13.6) | Chromium, máy tính và điện thoại |
| application/bookingService.js | T4 | Xong | Node, 51 kiểm tra đạt |
| application/inventoryService.js | T5 | Xong (nhận bản có sẵn, soát khớp mục 7) | Node, chạy tích hợp file thật 14/12 |
| application/listeners.js | T5 | Xong | Node, repo giả |
| application/billingService.js | T6 | Xong | Node, repo giả, 46 kiểm tra đạt |
| presentation/report.html, report.js | T7, T11 | Xong (T11 sửa `<header>` khớp `theme.css`) | Edge headless (CDP) trên file thật `sv5/`, 24 kiểm tra toàn luồng đạt |
| presentation/demo.html | T8, T11 | Xong (T11 sửa `<header>` khớp `theme.css`) | Edge headless (CDP) trên file thật `sv5/`, 3 kịch bản (a, c, b) đạt |
| docs/T9_muc_6_1_6_4.md | T9 | Xong (văn bản, không phải mã; nằm ngoài `sv5/`, xem mục 14) | 4 sơ đồ mermaid vẽ thử bằng mermaid 10.9.8 trên Chromium, đạt |
| docs/T10_muc_8.md | T10 | Xong (văn bản; nằm ngoài `sv5/`) | 2 sơ đồ mermaid vẽ thử bằng mermaid 10.9.8 trên Chromium, đạt; đối chiếu mã trong mục 7 |
| docs/SV5_gop_y_nhom_va_doi_chieu_bao_ve.md | T11/T12 | Xong (checklist góp ý nhóm & bảng đối chiếu bảo vệ SV5) | Đối chiếu trực tiếp với `main`, `sv1`–`sv4` |

**Chưa có:** không còn file code nào. Còn T12 (gửi SV1 kiểm tra ảnh/ghép bản cuối) và T13 (bảo vệ).

### 13.2 Hành vi và quyết định ngoài hợp đồng

**T2. AuthService (`application/authService.js`)**
- Lớp thường, **không** `extends` vì mục 7 không có `IAuthService`. Dùng trường riêng `#repos`.
- `login(identifier, password)`:
  - Cắt khoảng trắng đầu cuối. Thiếu một trong hai ô → `'Vui lòng nhập email hoặc số điện thoại và mật khẩu'`.
  - Khớp email không phân biệt hoa thường, hoặc khớp SĐT sau khi bỏ mọi khoảng trắng (`'0900 000 003'` vẫn khớp).
  - Mật khẩu so với `'demo$' + mật khẩu`.
  - Sai tài khoản và sai mật khẩu dùng **cùng một câu** `'Email, số điện thoại hoặc mật khẩu không đúng'` (không lộ tài khoản có tồn tại hay không).
  - Đúng mật khẩu nhưng `is_active = false` → `'Tài khoản đã bị khóa'`.
  - Thành công: bỏ `password_hash`, lưu bằng `sessionRepo.set`, trả user đã bỏ hash.
- `logout()` gọi `sessionRepo.clear()`. `currentUser()` trả user hoặc `null`.
- **Chuyển trang (`login.js`)**: CUSTOMER → `booking.html`; STAFF, ADMIN → `dashboard.html`. Role lạ → tự `logout`, báo `'Tài khoản không có quyền truy cập'`. Lỗi hiện trong phần tử `#error` (class `.error`, `role="alert"`).
- **Cố ý không làm**: không tự chuyển trang khi người đã đăng nhập mở lại `login.html` (mục 7 không yêu cầu).
- `login.html` có một dòng gợi ý 4 tài khoản demo và mật khẩu `123456`. **Nên xóa dòng này trước khi nộp** nếu giảng viên không muốn lộ tài khoản.

**T3. Giao diện chung**
- `theme.css`: biến `--primary: #16A34A`, `--primary-dark`, `--primary-soft`, `--text`, `--muted`, `--border`, `--danger`, `--radius`, `--page-width: 960px`. Nền trắng, không có chế độ tối.
- Đủ 11 class của mục 7. Cách dùng đã quy định cho T7:
  - `.stats` chứa các `.stat`. Mỗi `.stat` có `<span class="label">` và `<span class="value">`.
  - `.table`: cột số đặt class `num` ở cả `th` và `td` để căn phải.
  - `.chart` chứa các `.bar`. Chiều cao cột đặt bằng `style="height:60%"`. Trong `.bar`: `<em>` là giá trị trên đầu cột, `<span>` là nhãn dưới chân cột. Mẫu đầy đủ nằm trong comment của `theme.css`.
  - `.empty`: khung nét đứt cho trạng thái trống. `.error`: chữ đỏ. `.btn` nút chính, `.btn-alt` nút viền (cũng dùng cho link điều hướng).
- Class phụ do mình thêm: `.container`, `.topbar`, `.user`, `.nav`, `.muted`, và `[hidden]{display:none !important}` (cần vì `.btn-alt` có `display` riêng, nếu không thuộc tính `hidden` bị đè).
- `.card` có `overflow-x: auto`: nội dung rộng cuộn ngang trong thẻ, trang không bị cuộn ngang.
- `dashboard.html` (chỉ là trang chờ SV1):
  - Chưa đăng nhập → `login.html`. CUSTOMER → `booking.html`.
  - STAFF, ADMIN thấy nút "Đặt sân". Nút "Báo cáo doanh thu" (trỏ `report.html`) **chỉ được tạo bằng JS khi role là ADMIN**, nên STAFF không có link này trong DOM.
  - Nút "Đăng xuất" gọi `authService.logout()` rồi về `login.html`.
- `booking.html` (chỉ là trang chờ SV3): chưa đăng nhập → `login.html`; mọi role đã đăng nhập đều vào được; role khác CUSTOMER thấy thêm link "Về tổng quan".
- Cả hai trang dùng `<script type="module">` ngay trong HTML và chỉ import từ `../application/container.js`.

**T4. BookingService (`application/bookingService.js`)**
- `extends IBookingService`, trường riêng `#repos`, `#eventBus`, `#selectStrategy`. Import từ `domain/bookingStatus.js` và `./interfaces.js`.
- `checkAvailability(courtId, date, startTime, endTime, excludeId)`:
  - Trả **boolean**: `true` = sân trống; `false` = trùng giờ hoặc sân `MAINTENANCE`.
  - **Throw** khi dữ liệu sai: `'Ngày không hợp lệ'`, `'Khung giờ không hợp lệ'` (giờ sai định dạng hoặc kết thúc ≤ bắt đầu), `'Không tìm thấy sân'`.
  - Trùng giờ chỉ xét cùng sân, cùng ngày, bỏ lượt CANCELLED, bỏ lượt có `booking_id = excludeId`. Hai khung liền kề (12:00 và 12:00) không tính là trùng.
- `createBooking({customerId, courtId, date, startTime, endTime, note})`:
  - `customerId` phải là user role CUSTOMER và `is_active`, nếu không → `'Không tìm thấy khách hàng'` (nhân viên không đặt cho chính mình).
  - Thứ tự kiểm tra: khách → ngày, giờ → sân → trùng giờ → giá. Trùng giờ → `'Sân đã có người đặt trong khung giờ này'`; sân bảo trì → `'Sân đang bảo trì'`.
  - `day_type` tính từ ngày: thứ 7, chủ nhật là `WEEKEND`, còn lại `WEEKDAY`.
  - Giá = `selectStrategy(customer).calculate({start_time, end_time}, rules)` với `rules` đã lọc theo sân, `day_type`, `is_active`; **làm tròn 2 chữ số thập phân**. Giờ nằm ngoài mọi luật giá (ví dụ 23:00–23:30) → `'Khung giờ không hợp lệ'` (do `StandardPricing` ném).
  - Ghi: `staff_id = null`, `status = 'PENDING'`, `note = note ?? ''`, `created_at` theo giờ máy dạng `'YYYY-MM-DDTHH:MM'`.
  - Phát `statusChanged` với `{booking, from: null, to: 'PENDING'}`. Trả về booking.
- `confirm(bookingId, staffId)`: `staffId` phải là user STAFF hoặc ADMIN còn hoạt động, nếu không → `'Chỉ nhân viên hoặc quản trị viên mới xác nhận được đặt sân'`. Ghi `staff_id`.
- `checkIn`, `complete`, `cancel` và `confirm` đều đi qua `canTransition`. Sai luồng → `'Không thể chuyển đặt sân từ "<nhãn>" sang "<nhãn>"'` với nhãn tiếng Việt (Chờ xác nhận, Đã xác nhận, Đã nhận sân, Đã hoàn thành, Đã hủy). Mỗi lần đổi thành công phát `{booking, from, to}`.
- `reschedule(bookingId, {courtId, date, startTime, endTime})`:
  - Chỉ khi PENDING hoặc CONFIRMED, nếu không → `'Chỉ đổi lịch được khi đặt sân đang chờ xác nhận hoặc đã xác nhận'`.
  - Trường nào bỏ trống thì **giữ giá trị cũ**. Kiểm tra trùng giờ với `excludeId` là chính booking này. Tính lại `court_fee` theo hạng của khách.
  - Phát `statusChanged` với `from = to = trạng thái hiện tại` (để lịch sân cập nhật). Lỗi thì dữ liệu không đổi.
- `getBooking(bookingId)`: trả **bản sao** booking; không có thì throw `'Không tìm thấy đặt sân'`.
- Mọi id nhận số **hoặc chuỗi số** (tự ép bằng `Number`), vì giá trị lấy từ ô nhập HTML là chuỗi.
- Không chặn đặt vào ngày quá khứ. Giờ mở cửa suy ra từ `PricingRules` (mock: 05:00–22:00).
- Bước kiểm tra trùng và bước ghi nằm trong **cùng một lần chạy đồng bộ** nên không bị chen ngang. Bản thật cần transaction hoặc ràng buộc `EXCLUDE` (mục 4, 11).

**T5. Kho và nơi nhận (`application/inventoryService.js`, `application/listeners.js`)**
- `inventoryService.js` (có sẵn từ trước, soát lại khớp mục 7): `extends IInventoryService`, trường riêng `#repos`, `#bookingService`.
  - `addService`: chặn booking COMPLETED (`'Không thể gọi dịch vụ khi đặt sân đã hoàn thành'`) và CANCELLED (`'...đã hủy'`), sản phẩm `is_active = false` (`'Sản phẩm đã ngừng bán'`); trừ kho trước, ghi dòng sau; ghi dòng lỗi thì hoàn kho. Dòng mới có `returned_quantity = 0`, `unit_price` lấy từ sản phẩm.
  - `reserveStock`/`releaseStock` trả tồn kho mới; thiếu hàng → `'Không đủ hàng trong kho (còn N)'`.
  - `returnRental`: chỉ `RENTAL`, không vượt số chưa trả. **Ngoài hợp đồng:** booking đã CANCELLED thì chặn (`'Đặt sân đã hủy, hàng đã được trả kho'`), vì hủy đã trả kho phần chưa trả, trả thêm sẽ cộng kho hai lần.
  - `onStatusChanged({booking, from, to})`: chỉ khi `to = CANCELLED` và `from ≠ CANCELLED`; trả kho `quantity − returned_quantity` mọi dòng.
  - Số lượng và id nhận số hoặc chuỗi số; số lượng phải nguyên dương (`'Số lượng phải là số nguyên dương'`).
- `listeners.js`:
  - `ScheduleListener({repos})`: không giữ bản sao; `busySlots(courtId, date)` đọc thẳng `bookingRepo`, bỏ CANCELLED, sắp theo `start_time`, trả `[{bookingId, startTime, endTime}]`. `onStatusChanged` để trống có chủ đích.
  - `NotificationListener`: mảng `messages` tiếng Việt, 3 loại: tạo (`from` null), đổi trạng thái (nhãn tiếng Việt), đổi lịch (`from = to`). Không có `booking` thì bỏ qua.

**T6. BillingService (`application/billingService.js`)**
- `extends IBillingService`, trường riêng `#repos`, `#bookingService`, `#inventoryService`. Import `BookingStatus` và `./interfaces.js`.
- `createInvoice(bookingId)`:
  - Lấy booking qua `bookingService.getBooking` (không có → `'Không tìm thấy đặt sân'`). **Ngoài hợp đồng:** booking CANCELLED → `'Không thể lập hóa đơn cho đặt sân đã hủy'`; PENDING, CONFIRMED, CHECKED_IN, COMPLETED đều lập được.
  - `court_amount = court_fee`; `service_amount = Σ quantity × unit_price` của mọi dòng (`getServiceLines`), **không trừ phần RENTAL đã trả** (hóa đơn mẫu 2 = 180000 + 30000); `discount_amount = 0`; `total_amount = court + service − discount`; làm tròn 2 chữ số.
  - Chưa có hóa đơn: tạo, `payment_status = 'UNPAID'`, `issued_at` theo giờ máy. Đã có (tìm theo `booking_id`): cập nhật 4 số tiền, tính lại `payment_status` từ tổng các khoản SUCCESS, **giữ nguyên** `invoice_id` và `issued_at`. Gọi lại không tạo hóa đơn thứ hai.
  - Hệ quả: hóa đơn PAID mà gọi thêm dịch vụ rồi `createInvoice` lại sẽ về PARTIAL (và ra khỏi báo cáo cho đến khi trả đủ).
- `recordPayment(invoiceId, {amount, method, type, paidAt})`:
  - Thứ tự kiểm tra và thông báo: hóa đơn (`'Không tìm thấy hóa đơn'`) → số tiền (`'Số tiền phải lớn hơn 0'`; nhận số hoặc chuỗi số) → `method` ∈ CASH, TRANSFER (`'Phương thức thanh toán không hợp lệ'`) → `type` ∈ DEPOSIT, FINAL (`'Loại thanh toán không hợp lệ'`) → `paidAt` nếu có phải dạng `'YYYY-MM-DDTHH:MM'` (`'Thời điểm thanh toán không hợp lệ'`) → vượt số còn lại (`'Số tiền vượt quá số còn lại (còn N)'`).
  - `paidAt` bỏ trống thì lấy giờ máy. Ghi `status = 'SUCCESS'`. Số còn lại = `total_amount` − tổng các khoản SUCCESS (khoản FAILED bỏ qua).
  - **Trả về dòng Payments vừa ghi** (hợp đồng không nói trả gì).
  - Trả đủ → hóa đơn `PAID`; nếu booking đang `CHECKED_IN` thì gọi `bookingService.complete`. Booking ở trạng thái khác (ví dụ CONFIRMED) thì **không** đổi trạng thái.
  - Không chặn trả tiền cho booking đã bị hủy sau khi có hóa đơn (hoàn cọc ngoài phạm vi).
- `getRevenueReport(fromDate, toDate)`:
  - Hai ngày dạng `'YYYY-MM-DD'`, phải là ngày có thật (`'Ngày không hợp lệ'`); từ > đến → `'Khoảng ngày không hợp lệ: ngày bắt đầu phải trước hoặc bằng ngày kết thúc'`. Tính gồm cả hai đầu.
  - Chỉ hóa đơn `PAID` có ít nhất một khoản SUCCESS; ngày = 10 ký tự đầu của `paid_at` SUCCESS muộn nhất. Cọc của hóa đơn chưa đủ không tính.
  - Cấu trúc đúng mục 7. `byDay` sắp tăng theo ngày; `byCourt` sắp theo `courtId`, chỉ gồm sân có doanh thu; `courtName` lấy từ `courtRepo`. Khoảng trống → mọi số 0 và hai mảng rỗng.

**T7. Màn báo cáo (`presentation/report.html`, `report.js`)**
- `report.js` là module, chỉ import `authService`, `billingService` từ `../application/container.js`. Không dùng `innerHTML`: mọi nội dung dựng bằng `textContent`/`createElement`.
- Phân quyền theo `authService.currentUser()`: chưa đăng nhập → `location.replace('login.html')`; role khác ADMIN → hiện `#denied` (`'Bạn không có quyền xem'`, class `.error`) và ẩn toàn bộ `#content`; ADMIN → hiện nội dung và tải báo cáo ngay.
- Thanh trên cùng: tên người dùng kèm vai trò tiếng Việt (Khách hàng, Nhân viên, Quản trị viên), link "Về tổng quan" (`dashboard.html`, tự chuyển CUSTOMER sang `booking.html`), nút "Đăng xuất" (`logout()` rồi về `login.html`). Hai nút này hiện với mọi role đã đăng nhập, kể cả khi bị chặn.
- Bộ lọc: hai ô ngày (`#from`, `#to`, mặc định 2026-12-07 → 2026-12-12), nút "Xem báo cáo" (cũng chạy khi nhấn Enter).
- Hiển thị: 4 `.stat` (Tổng doanh thu, Tiền sân, Tiền dịch vụ, Số lượt đặt); biểu đồ cột theo ngày (`.chart` > `.bar` với `<em>` = số tiền, `<span>` = nhãn `DD/MM`; chiều cao = `total / max × 100%`, tối thiểu 4%); bảng theo sân (Sân, Số lượt, Doanh thu; hai cột số có class `num`). Tiền định dạng `630.000 đ` (`Intl.NumberFormat('vi-VN')`).
- Trạng thái trống (`bookingCount = 0`): 4 thẻ về 0, hiện `.empty` `'Không có doanh thu trong khoảng ngày này.'`, ẩn biểu đồ và bảng.
- Lỗi từ `getRevenueReport` (ngày sai, từ > đến) hiện trong `#error` (`.error`, `role="alert"`), ẩn kết quả cũ; chọn lại ngày đúng thì lỗi biến mất.
- `<style>` riêng trong `report.html` chỉ có 3 luật cho hàng bộ lọc và khoảng cách giữa các khối (`.stack`, `.filter`); không sửa `theme.css`.
- **Giả định chưa kiểm với file thật:** cấu trúc thanh trên cùng (`<header class="topbar">` chứa `<strong>`, `<span class="user">`, `<nav class="nav">`) suy ra từ tên class ở T3, **không** chép từ `dashboard.html`. Nếu `dashboard.html` dùng cấu trúc khác, sửa phần `<header>` của `report.html` cho giống.

**T8. Demo (`presentation/demo.html`)**
- Một file, `<script type="module">` ngay trong HTML, chỉ import `bookingService`, `inventoryService`, `schedule`, `notifications` từ `../application/container.js`. Không cần đăng nhập (mục 7 không yêu cầu).
- Thứ tự thẻ trên trang theo **thứ tự nên chạy**: (a), rồi (c), rồi (b) (mục 7: "(c) chạy trước (b)"). Có nút "Chạy cả ba" chạy theo thứ tự a, c, b. Mỗi kịch bản có nút riêng và khung kết quả riêng (`ul.log`, có `aria-live`), chạy lại thì xóa kết quả cũ.
- Quy ước kết quả: dòng xanh `✔` = khớp giá trị mong đợi; dòng đỏ `✘` (class `.error`) = sai hoặc có lỗi; dòng xám (`.muted`) = thông tin.
- (a): ngày 2026-12-22 10:00–12:00; `createBooking` sân 1 cho khách 3 (mong đợi 120.000 đ), sân 2 cho khách 4 (mong đợi 108.000 đ); in mã booking, lịch hai sân (`busySlots`) và thông báo mới nhất.
- (c): kiểm tồn vợt 10 → `addService(5, 3, 1)` → 9 → `returnRental(<id dòng mới>, 1)` → `returned_quantity = 1`, tồn 10; thử trả thêm lần nữa, mong đợi lỗi `'Số lượng trả vượt quá số chưa trả (còn 0)'` (dòng này tính là đạt).
- (b): kiểm tồn nước 99 và lịch sân 1 ngày 21/12 có `#5` → `cancel(5)` → `getBooking(5).status = 'CANCELLED'`, lịch trống, tồn nước 100, đúng 1 thông báo mới. **Không phụ thuộc giá trị trả về của `cancel`.**
- Chạy lại một kịch bản trong cùng lần tải trang thì báo lỗi hợp lệ (trùng giờ ở (a); hủy lại ở (b); thêm dịch vụ vào booking đã hủy ở (c)) kèm dòng gợi ý "Tải lại trang (F5)". Đây là hành vi đúng, không phải lỗi.
- Giả định chưa kiểm với file thật: cấu trúc thanh trên cùng giống `report.html` (xem T7); các lớp `.muted`, `.error`, `.btn`, `.btn-alt`, `.card`, `.container`, `.topbar`, `.nav` có trong `theme.css`. Trang có `<style>` riêng cho khoảng cách và danh sách kết quả (`.stack`, `.log`, `.actions`) và dùng `var(--primary-dark, #15803d)` cho dòng xanh.

**T9. Văn bản mục 6.1 và 6.4 (`docs/T9_muc_6_1_6_4.md`)**
- Tiếng Việt, tên bảng, class, method giữ tiếng Anh theo quy ước. Dòng cuối `[HẾT mục 6.1, 6.4]`.
- **6.1** gồm: 6.1.1 kiểu kiến trúc (phân tầng nới lỏng) + Hình 6.1 (flowchart); 6.1.2 bảng trách nhiệm từng tầng kèm tên file thật; 6.1.3 lý do chọn và nhược điểm; 6.1.4 luồng hủy đặt sân + Hình 6.2 (sequence); 6.1.5 cây thư mục (Hình 6.3, khối text).
- **6.4** gồm: 6.4.1 bảng 3 subsystem (interface, lớp, dữ liệu ghi, dữ liệu chỉ đọc, phụ thuộc) + Hình 6.4 (flowchart phụ thuộc); 6.4.2 BookingSubsystem + Hình 6.5 (state diagram 5 trạng thái); 6.4.3 InventorySubsystem; 6.4.4 BillingSubsystem; 6.4.5 lợi ích và đánh đổi.
- Số liệu và quan hệ lấy từ mục 6, 7, 9 và từ mã đã làm. Các điểm ngoài mục 9, **cần SV1 và nhóm biết khi ghép**:
  - `AuthService` **không** tính là subsystem (không có interface trong hợp đồng); `ScheduleListener`, `NotificationListener` chỉ là nơi nhận sự kiện. Chỉ có 3 subsystem, đủ yêu cầu ≥2.
  - Bảng "dữ liệu ghi / chỉ đọc": Billing đọc `Bookings` và `Courts` trực tiếp qua repo trong `getRevenueReport` (đúng với mã T6), nên ghi là "chỉ đọc", không nói là chỉ qua interface.
  - Hình 6.4 (đã vẽ lại ở lần soát 3): Booking phát lên `EventBus` (mũi tên đứt), `EventBus` báo cho Inventory (mũi tên đứt). Booking **không** gọi Inventory; **`container.js`** đăng ký `InventoryService` làm nơi nhận (bản đầu ghi nhầm là "Inventory tự đăng ký nhận").
  - 6.1.4 nói `BookingService` chỉ phát sự kiện **sau khi đã ghi dữ liệu** (khớp 13.3), và không khẳng định giá trị trả về của `cancel` (hợp đồng không nói).
  - 6.1.3 và 6.4.5 nhắc lại trade-off Observer (lỗi nơi nhận chỉ `console.error`) và chống trùng giờ cần transaction hoặc ràng buộc CSDL, trỏ về mục 7 và 8 của báo cáo. **Mục 8 (T10) phải có đúng hai điểm này** để các mục tham chiếu nhau khớp.
- **Soát lại lần 2 (14/12):** đối chiếu văn bản với mục 6, 7, 9 và 13.2 (T2 đến T8). (Lần này ghi "mọi thứ đều khớp" là **nói quá**: lần 3 tìm ra thêm lỗi, xem dưới.) Chỉ sửa 6.4.3 cho đúng mã T5: `addService` còn từ chối **sản phẩm đã ngừng bán**; `returnRental` từ chối **booking đã hủy**. Không đổi sơ đồ, không đổi số mục, không đổi số hình.
- **Soát lại lần 3 (14/12, yêu cầu "kiểm tra thật kỹ" cả T9 và T10):** đọc lại toàn văn, đối chiếu từng câu với mục 4, 5, 6, 7, 9 và 13.2, chạy kiểm tra máy (mọi tên trong dấu huyền có trong file bàn giao; tham chiếu mục, hình; dòng EOF), vẽ lại cả 6 sơ đồ và xem ảnh. Lỗi tìm được và đã sửa:
  1. **Sai về ai đăng ký nơi nhận (T9 6.4.1, T10 8.3 và chú thích Hình 8.2, cả ghi chú này ở bản đầu):** viết "InventoryService tự đăng ký" hoặc "các nơi nhận gọi subscribe", nhưng mã ở mục 7 cho thấy `container.js` gọi `eventBus.subscribe` thay cho cả ba nơi nhận (`InventoryService` không nhận `eventBus` trong constructor). Cũng mâu thuẫn với 6.1.2 của chính T9. Đã sửa cả hai văn bản.
  2. **Hình 6.4 lệch với chữ:** `flowchart BT` đặt Booking ở giữa hình, trong khi văn bản nói Booking ở dưới cùng; lần vẽ thử trước chỉ xem "đúng nội dung" mà không đối chiếu bố cục. Vẽ lại bằng `flowchart TB`, thêm nút `EventBus` giữa Booking và Inventory.
  3. **6.4.5 nói "chỉ gọi nhau qua interface" chưa đủ:** `onStatusChanged` không có trong `IInventoryService` nhưng `container.js` đăng ký nó, nên bản thay thế `InventoryService` cũng phải có phương thức này. Đã thêm câu giải thích. Câu "Billing → Inventory → Booking, không có vòng" đã nói rõ là xét lời gọi phương thức, chiều ngược lại chỉ qua sự kiện.
  4. Hình 6.2: bước trả kho của `InventoryService` còn đọc dòng dịch vụ trước khi `productRepo.update`; đã ghi rõ. Rút tên người tham gia `Domain` cho hình gọn hơn.
  5. 6.4.2 `reschedule` ghi "đổi sân hoặc giờ", mã còn đổi **ngày**; 6.4.4 `getRevenueReport` thiếu `discountTotal`. Đã bổ sung.
  - Đã kiểm và **đúng**: bảng dữ liệu ghi/chỉ đọc của 3 subsystem; sơ đồ trạng thái khớp `canTransition`; thứ tự `[schedule, inventoryService, notifications]` khớp Hình 6.2; ví dụ giá 120.000 đ và 108.000 đ (22/12/2026 là thứ ba, khung 05:00 đến 17:00 giá 60.000 đ/giờ; khách 3 là REGULAR, khách 4 là LOYAL); hai điểm chéo ở 6.4.5 và 8.4; số mục và số hình được tham chiếu đều tồn tại.
  - Lần 3 **chưa** đối chiếu với mã thật (khi đó chưa có file); đã bù ở lần 4 dưới đây.
- **Soát lại lần 4 (14/12, có mã thật):** người dùng gửi `authService.js`, `billingService.js`, `bookingService.js`, `container.js`, `interfaces.js`, `inventoryService.js`, `listeners.js`. Đối chiếu từng khẳng định của T9 và T10 với mã (đọc mã, chưa chạy). **Đúng, không cần sửa:** bảng dữ liệu ghi và chỉ đọc của 3 subsystem (kể cả Billing đọc `Bookings`, `Courts` qua `bookingRepo`, `courtRepo` trong `getRevenueReport`); mọi phụ thuộc trong Hình 6.4; Booking chỉ import `domain/bookingStatus.js` và `interfaces.js`; mọi lần `publish` đều sau khi ghi repo; sự kiện tạo `from = null`, đổi lịch `from = to`; điều kiện trả kho của `onStatusChanged`; ba loại thông báo; `ScheduleListener.onStatusChanged` để trống; `container.js` khớp đoạn trích ở 8.2 và 8.3 từng ký tự; thứ tự `[schedule, inventoryService, notifications]`. Lỗi tìm được và đã sửa:
  1. **Chống trùng giờ (T9 6.4.5, T10 8.4):** văn bản viết "`checkAvailability` kiểm tra rồi `createBooking` ghi". Mã thật: `createBooking` **không** gọi `checkAvailability`, mà tự gọi `#slotProblem` (cùng logic) rồi `bookingRepo.add` trong một lần chạy đồng bộ. Đã sửa cả hai.
  2. **Bảng 6.1.2 ghi Application "phân quyền"**, nhưng mã cho thấy `AuthService` chỉ đăng nhập, đăng xuất, trả người dùng hiện tại; việc chặn trang theo vai trò nằm ở Presentation (`report.js`, `dashboard.html`). Đã chuyển "ẩn hoặc chặn trang theo vai trò" sang hàng Presentation, đổi hàng Application thành "đăng nhập và phiên làm việc, gom nhiều bước thành một thao tác" (ví dụ `addService` trừ kho rồi ghi dòng, lỗi thì hoàn kho), và thêm đoạn nói bản demo chỉ chặn ở giao diện, hệ thống thật phải kiểm tra ở máy chủ. **Điểm này lệch với bảng ở mục 6 của file này** (mục 6 vẫn ghi Application có "giao dịch, phân quyền"); văn bản đúng với mã, mục 6 là kế hoạch ban đầu, nên SV1 và nhóm cần biết nếu có ai đối chiếu hai nơi.
  3. **6.4.1 viết `ScheduleListener` "chỉ là nơi nhận sự kiện"**: nó còn có `busySlots` để giao diện tra lịch. Đã sửa.
  4. **6.4.5 "thay thế dễ" chưa nói hết:** Billing đọc thẳng `Bookings` qua repo nên bản thay thế `BookingService` phải ghi dữ liệu cùng dạng. Đã thêm vào cùng chỗ với ngoại lệ `onStatusChanged`.
  5. **T10 8.2 trích gọi chiến lược chưa đúng mã:** mã gọi trong `#price` là `selectStrategy(customer).calculate({start_time, end_time}, rules)` rồi làm tròn 2 chữ số, không truyền nguyên `booking`. Đã sửa.
  6. Bổ sung nhỏ ở 6.4.3 (`returnRental` chỉ sản phẩm `RENTAL`) và 6.4.4 (`createInvoice` từ chối booking đã hủy).
  - **Vẫn chưa chạy được:** `domain/*.js`, `data/*.js` (`EventBus`, `pricingStrategy`, `repositories`, `mockData`) không có trong lần gửi này, nên các đoạn trích từ domain (`LoyalPricing`, `selectPricingStrategy`, `publish`) chỉ khớp với mục 7, chưa với file thật.
- Đưa vào báo cáo Word hoặc PDF: sơ đồ mermaid phải xuất thành ảnh (dán mã vào mermaid.live, hoặc dùng tiện ích Markdown Preview Mermaid trong VS Code) rồi chèn vào, đánh số hình theo quy ước của báo cáo chung (SV1 ghép). Số hình 6.1–6.5 ở đây là tạm.

**T10. Văn bản mục 8 (`docs/T10_muc_8.md`)**
- Tiếng Việt, tên class, method, tệp giữ tiếng Anh. Dòng cuối `[HẾT mục 8]`. Khoảng 1574 từ, 2 sơ đồ mermaid (Hình 8.1 class diagram, Hình 8.2 flowchart), 4 đoạn code trích nguyên văn từ mục 7 (`LoyalPricing` và `selectPricingStrategy`; dòng khởi tạo `bookingService` ở `container.js`; vòng `subscribe` ở `container.js`; `publish` của `EventBus`).
- Cấu trúc: 8.1 bảng tổng quan hai pattern (6 hàng: 5 ý của mục 9 + cột tệp); 8.2 Strategy + Dependency Injection; 8.3 Observer qua EventBus; 8.4 hai lưu ý khi chuyển sang hệ thống thật. Mỗi pattern trong 8.2, 8.3 có đủ 5 ý theo thứ tự: Vấn đề, Pattern, Áp dụng, Lợi ích, Trade-off.
- **Khớp T9 (đã đối chiếu):** 8.3 dẫn Hình 6.4 và 6.4.1 (Booking ở dưới cùng, không import Inventory), Hình 6.2 (luồng hủy), 6.4.5 (trade-off lỗi nơi nhận). 8.4 có **đúng hai điểm** mà T9 hứa ở 6.1.3 và 6.4.5: (1) lỗi nơi nhận chỉ `console.error` nên kho có thể lệch; (2) chống trùng giờ cần transaction hoặc ràng buộc loại trừ ở CSDL, trỏ về mục 7 của báo cáo (CSDL của SV2).
- **Điểm ngoài mục 9, cần SV1 và nhóm biết khi ghép:**
  - Mục 9 chỉ có bảng 5 ý; mục 8 mở rộng thêm 8.4. Nếu SV1 muốn mục 8 ngắn hơn, có thể bỏ 8.4 **nhưng** khi đó phải thêm hai điểm trên vào mục 6.4.5 là chỗ duy nhất còn lại (hiện 6.4.5 đã có cả hai, chỉ không có chiều trỏ ngược).
  - Trong 8.3 nói rõ `ScheduleListener.onStatusChanged` **để trống có chủ đích** (lịch đọc thẳng từ repo), vẫn được đăng ký. Đây là sự thật của mã T5, không phải thiếu sót; nếu giảng viên hỏi "vậy nó có phải observer không", trả lời: nó là nơi nhận đã đăng ký, chỉ là hiện chưa cần phản ứng.
  - 8.2 nói **khoản giảm khách quen nằm sẵn trong `court_fee`**, nên `discount_amount = 0` và báo cáo không tách được tổng tiền giảm. Đúng với T4, T6; là một trade-off có thật.
  - 8.4 điểm 1 đề xuất hướng xử lý (ghi sự kiện cùng giao dịch rồi mới giao cho nơi nhận, thử lại khi lỗi; phát sau khi commit) và **ghi rõ chưa cài đặt**. Không có trong mã.
  - Ví dụ 120.000 đ và 108.000 đ lấy từ kịch bản (a) của `demo.html` (khách 3 và khách 4, cùng khung 10:00 đến 12:00); hai sân cùng đơn giá 60.000 đ/giờ khung đó nên nói "cùng khung giờ" là đúng.
  - Không thêm pattern thứ ba (Repository, Factory...). Dependency Injection được trình bày như một phần của Strategy, theo mục 9. Muốn thêm pattern phải hỏi.
- Đưa vào báo cáo Word hoặc PDF: như T9, sơ đồ mermaid phải xuất thành ảnh rồi chèn vào; số hình 8.1, 8.2 là tạm, SV1 đánh lại theo báo cáo chung.

### 13.3 Điều các task sau phải biết

- **Sự kiện `statusChanged`** `{booking, from, to}`:
  - Tạo: `from = null`, `to = 'PENDING'`.
  - Đổi trạng thái: `from` và `to` khác nhau.
  - Đổi lịch: `from = to`.
  - BookingService phát **sau khi đã ghi repo**, nên khi nơi nhận chạy thì `booking.status` đã là trạng thái mới.
  - **T5** phải chỉ trả kho khi `to === 'CANCELLED'` (và `from !== 'CANCELLED'`); các sự kiện khác bỏ qua. `ScheduleListener` coi mọi sự kiện là dấu hiệu cần đọc lại lịch (hoặc đọc thẳng từ repo mỗi lần gọi `busySlots`).
  - `EventBus` bắt lỗi từng nơi nhận và chỉ `console.error`. Lỗi trả kho sẽ **không** làm hủy booking thất bại, dễ lệch dữ liệu. Đây chính là trade-off Observer ở mục 9.
- **T5**: `bookingService.getBooking` ném lỗi khi không tìm thấy và trả bản sao. Muốn đổi dữ liệu phải qua repo `update`.
- **Sau T6**: đã đủ 4 service và `listeners.js`, nên `container.js` tải được (chưa thử trên trình duyệt). `inventoryService.getServiceLines(bookingId)` trả dòng BookingServices; T6 dùng nó để tính `service_amount` (= tổng `quantity × unit_price`, **không** trừ phần RENTAL đã trả; xem 13.2 T6).
- **T6**:
  - `reschedule` đổi `court_fee` nhưng **không** động tới `Invoices`. Hóa đơn chỉ cập nhật lại khi gọi `createInvoice` lần nữa (đúng luật "đã có thì tính lại").
  - `complete` chỉ chạy được khi booking đang `CHECKED_IN`. `recordPayment` chỉ gọi `complete` khi booking đang `CHECKED_IN`.
  - Hóa đơn mẫu 1–3 đã `PAID`; booking 5 (CONFIRMED) chưa có hóa đơn.
- **T7 xong**: link "Báo cáo doanh thu" ở `dashboard.html` giờ đã trỏ tới trang có thật. Báo cáo kiểm tra quyền bằng `authService.currentUser()`: chưa đăng nhập → `login.html`; không phải ADMIN → `'Bạn không có quyền xem'`. Dùng đúng cách đặt class ở 13.2. `getRevenueReport` **throw** khi ngày sai hoặc từ > đến (thông báo ở 13.2 T6): `report.js` phải bắt lỗi và hiện bằng `.error`, không để trang trắng. Doanh thu theo `byCourt` có `courtName` sẵn, không cần tra thêm.
- **T8** (đã chạy thử bằng BookingService rút gọn: đúng id 6 và 7, dòng dịch vụ #4; **chưa** bằng bản thật): kịch bản (a) tạo booking id **6** (sân 1, 120000) và **7** (sân 2, 108000). Chạy (a) hai lần trong cùng một lần tải trang sẽ báo trùng giờ. Kịch bản (c): dòng dịch vụ mới của booking 5 sẽ có `booking_service_id = 4` (đã có dòng 1–3).
- **Mọi trang** chỉ import từ `application/container.js`. `container.js` import đủ 4 service và `listeners.js` nên **thiếu bất kỳ file nào thì mọi trang import container đều không tải được**. Khi thử từng phần, tạo file giả tạm bên ngoài dự án, không đưa vào Git.

### 13.4 Kết quả kiểm thử

Môi trường: sandbox của AI, Node và Chromium chạy qua Playwright, kèm file giả tạm cho T5, T6 (không nằm trong sản phẩm giao). **Chưa** chạy bằng Live Server trên máy người dùng, **chưa** thử Firefox, Safari.

- **AuthService (Node):** chưa đăng nhập → `null`; đăng nhập bằng email; email viết hoa kèm khoảng trắng; SĐT; SĐT có khoảng trắng giữa; tài khoản khách quen có `customer_tier = LOYAL`; sai mật khẩu; sai tài khoản; ô trống; kết quả trả về không có `password_hash`; đăng xuất → `null`. Tất cả đạt.
- **Màn báo cáo (Chromium, Playwright, 24 kiểm tra đạt):** dùng `billingService`, `inventoryService` thật với repo giả (dữ liệu mẫu mục 7), `authService` giả đọc `sessionStorage`, và `theme.css` **giả** dựng theo mô tả ở 13.2. Đạt: chưa đăng nhập → `login.html`; CUSTOMER, STAFF thấy `'Bạn không có quyền xem'`, không thấy nội dung, không lỗi JS; ADMIN thấy 630.000 đ / 580.000 đ / 50.000 đ / 3, ba cột 07/12, 08/12, 12/12 (180.000, 210.000, 240.000; cao 75%, 87,5%, 100%), bảng Sân 1 (2 lượt, 420.000 đ), Sân 2 (1 lượt, 210.000 đ); lọc ngày 08 ra 210.000 đ; khoảng trống hiện `.empty`; ngày ngược hiện lỗi rồi sửa lại thì hết; trang không cuộn ngang ở rộng 1100 và 380; thẻ 2×2 trên điện thoại; đăng xuất về `login.html`. **Chưa** chạy với `theme.css`, `dashboard.html`, `repositories.js` thật.
- **Văn bản T9:** cả 4 khối mermaid (flowchart ×2, sequenceDiagram, stateDiagram-v2) đã `mermaid.render` thành công bằng mermaid 10.9.8 trong Chromium và xem lại ảnh: đúng nội dung, không vỡ chữ. Chưa kiểm bằng trình xem Markdown của GitHub hay VS Code. Chưa ai ngoài AI đọc soát nội dung.
- **Văn bản T10 (soát lại lần 3 và 4):** cả 2 khối mermaid (classDiagram, flowchart) đã `mermaid.render` thành công bằng mermaid 10.9.8 trong Chromium và xem lại ảnh. Ở lần soát 3, cả 6 sơ đồ của T9 và T10 được vẽ lại và xem ảnh; Hình 6.4 đổi bố cục (xem 13.2 T9). Lần đầu nhãn mũi tên ở classDiagram hiện cả dấu ngoặc kép (classDiagram không bỏ ngoặc ở nhãn như flowchart); đã bỏ ngoặc, vẽ lại đạt. Đối chiếu bằng tay: tên file, method, tham số, thứ tự đăng ký nơi nhận, điều kiện trả kho, ba loại thông báo, nội dung 4 đoạn code với mục 7 và 13.2. Chưa kiểm bằng trình xem Markdown của GitHub hay VS Code. Chưa ai ngoài AI đọc soát nội dung.
- **Demo (Chromium, 18 kiểm tra đạt):** `container.js` **thử** gồm dữ liệu mẫu mục 7, `EventBus`, `pricingStrategy`, `InventoryService`, `listeners.js` **thật**, và một `BookingService` **rút gọn** tự viết theo hợp đồng (chỉ `createBooking`, `cancel`, `getBooking`). Đạt: (a) 120.000 đ và 108.000 đ, mã #6 và #7, lịch mỗi sân có đúng một khung, có thông báo; chạy (a) lần hai báo trùng giờ kèm gợi ý; (c) tồn vợt 10 → 9 → 10, dòng #4, trả lần hai báo `còn 0`; (b) tồn nước 99 → 100, lịch sân 1 trống lại, đúng 1 thông báo `chuyển từ "Đã xác nhận" sang "Đã hủy"`; chạy (b) lần hai báo `Không thể chuyển đặt sân từ "Đã hủy" sang "Đã hủy"`; (c) chạy sau (b) báo `Không thể gọi dịch vụ khi đặt sân đã hủy`; "Chạy cả ba" không có dòng sai; không lỗi JS; không cuộn ngang ở rộng 1100 và 380. (Bài thử lần đầu báo 2 lỗi do tôi đếm sai số dấu ✔ trong bài thử, không phải lỗi code; đã sửa bài thử.) **Chưa** chạy với `bookingService.js`, `repositories.js`, `mockData.js`, `theme.css` thật.
- **Luồng đăng nhập (Chromium):** ADMIN → `dashboard.html` có link báo cáo; STAFF (nhập SĐT) → `dashboard.html` không có link; CUSTOMER → `booking.html`; đăng xuất rồi mở lại trang → về `login.html`; sai mật khẩu → hiện lỗi, vẫn ở `login.html`; chưa đăng nhập mở `dashboard.html`, `booking.html` → về `login.html`; không có lỗi JS.
- **Giao diện (Chromium, rộng 1100 và 380):** thử đủ 11 class; thuộc tính `hidden` hoạt động; trang không cuộn ngang; thẻ số liệu xếp 4 cột (máy tính) và 2×2 (điện thoại); biểu đồ cột dàn đều; bảng đủ chiều rộng.
- **listeners.js (Node, repo giả):** `busySlots` lọc đúng sân, đúng ngày, bỏ CANCELLED, sắp theo giờ, nhận id dạng chuỗi, ngày khác trả mảng rỗng; `NotificationListener` ghi đúng 3 loại thông báo; gọi không tham số không lỗi. Đạt.
- **inventoryService.js:** **chưa chạy thử** (cần `data/repositories.js` thật). Cần thử: hủy booking 5 → tồn nước 99 → 100; thêm 1 vợt vào booking 5 (10 → 9) rồi trả (9 → 10); trả quá số lượng; trả sản phẩm không phải RENTAL; thêm dịch vụ khi booking COMPLETED/CANCELLED; thiếu kho thì không ghi gì.
- **BillingService (Node, 46 kiểm tra đạt):** chạy với repo giả theo mục 4 và dữ liệu mẫu mục 7, `bookingService` giả (chỉ `getBooking`, `complete`) và `InventoryService` thật. Đạt: báo cáo 07→12 ra 630000 (sân 580000, dịch vụ 50000, 3 lượt), `byDay` 180000/210000/240000, `byCourt` Sân 1 420000 (2 lượt), Sân 2 210000; chỉ ngày 08 = 210000; khoảng trống; ngày sai, ngày ngược; tạo hóa đơn booking 5 (70000, UNPAID), gọi lại không nhân đôi, nhận id chuỗi; booking hủy, không tồn tại; số tiền 0, chữ, rỗng, sai phương thức, sai loại, sai `paidAt`, hóa đơn không có, trả quá số; cọc → PARTIAL và không vào báo cáo; thêm dịch vụ sau cọc rồi tính lại (120000); trả đủ → PAID, booking CONFIRMED giữ nguyên; trả đủ khi CHECKED_IN → COMPLETED (cọc thì chưa); PAID → PARTIAL khi thêm dịch vụ; khoản FAILED bị bỏ qua; ngày tính theo khoản SUCCESS muộn nhất. **Chưa** chạy với `BookingService` và `repositories.js` thật.
- **BookingService (Node, 51 kiểm tra đạt):** số mục 7 (120000, 108000, 160000, 240000, giá Chủ nhật 90 phút = 180000); trùng giờ, liền kề, khác sân, khác ngày, lượt CANCELLED, `excludeId` (số và chuỗi); dữ liệu sai (giờ, ngày không có thật, không có sân, ngoài luật giá, khách sai, sân bảo trì); đủ vòng đời 5 trạng thái và các chuyển trạng thái bị chặn; đổi lịch (tính lại giá khách quen, đổi sân và ngày, trùng người khác, lỗi thì dữ liệu giữ nguyên); hủy booking 5 thì khung giờ trống lại; `getBooking` trả bản sao; sự kiện phát đúng số lượng và nội dung.
- **Tích hợp toàn bộ `sv5/` trên bộ file thật (16/12, T11):**
  - **Node.js (14/14 kiểm tra đạt):** chạy trực tiếp `sv5/application/container.js` (chỉ giả `sessionStorage`) — Auth, báo cáo `630000`, kịch bản `(a)`, `(c)`, `(b)`, và vòng đời đầy đủ `confirm → checkIn → createInvoice → recordPayment → COMPLETED`.
  - **Microsoft Edge headless qua CDP + HTTP server tĩnh phục vụ `sv5/` (24/24 kiểm tra đạt, 0 lỗi JS):** kiểm tra chuyển hướng chưa đăng nhập, đăng nhập sai, `CUSTOMER → booking.html`, `STAFF → dashboard.html` (không có link báo cáo, bị chặn ở `report.html`), `ADMIN → dashboard.html → report.html` (`630.000 đ`, `580.000 đ`, `50.000 đ`, `3`, 3 cột biểu đồ, 2 dòng sân, lọc trống, lọc ngày ngược, không cuộn ngang ở `1100px` và `380px`, `<header class="topbar">` căn thẳng hàng), và `demo.html` bấm "Chạy cả ba (a, c, b)" đạt 100% dòng xanh `✔`.

### 13.5 Tồn đọng, rủi ro, giả định

1. **Dữ liệu giả mất khi chuyển trang.** `db` nằm trong bộ nhớ của từng trang HTML; mỗi lần sang trang khác (hoặc tải lại) là về dữ liệu mẫu. Chỉ phiên đăng nhập (`sessionStorage`) được giữ. Hệ quả: booking tạo ở `booking.html` (SV3) sẽ **không** hiện ở `report.html`; ba kịch bản của `demo.html` chạy trong một trang nên không bị ảnh hưởng. Muốn giữ dữ liệu giữa các trang phải sửa `data/repositories.js` (ví dụ lưu `db` vào `sessionStorage`) — chưa làm, vì ngoài phạm vi và cần nhóm đồng ý.
2. ~~`report.html` đã có nhưng chưa thử với `theme.css` và thanh trên cùng thật.~~ **Đã xử lý ở T11 (16/12):** sửa `<header class="topbar">` ở `report.html` và `demo.html` dùng `<h1>` + `<div class="user">` khớp `theme.css`, đã chạy kiểm tra trên Edge thật. Lưu ý: vì dữ liệu giả vẫn nằm trong RAM từng trang (điểm 1), `report.html` luôn hiển thị dữ liệu mẫu mục 7.
3. Mật khẩu demo `demo$123456` là giả. Bản thật chỉ lưu hash và kiểm tra ở máy chủ (mục 11).
4. `sessionStorage` riêng từng tab: mở tab mới phải đăng nhập lại.
5. Không chặn đặt sân quá khứ; giờ mở cửa chỉ do luật giá quyết định.
6. Dòng gợi ý tài khoản demo trong `login.html` (xem 13.2) — thống nhất giữ lại để tiện demo/chấm bài.
7. **GitHub & Cục bộ (đã xử lý 16/12):** Đã kiểm chứng toàn bộ 6 nhánh (`main`, `sv1`–`sv5`) trên `tadnaut06/htqlsancaulong`; dọn bản clone trùng trong `New folder/`, chuẩn hóa về một kho duy nhất tại `PHÂN TÍCH THIẾT KẾ HỆ THỐNG\htqlsancaulong` (nhánh `sv5`, bổ sung `.gitignore`). Phần sửa T11 đã commit cục bộ, sẵn sàng push lên `origin/sv5`.
8. ~~`demo.html` và các trang giao diện chưa chạy với bộ file thật.~~ **Đã kiểm chứng ở T11 (16/12)** trên HTTP server + Edge headless với trọn bộ `sv5/`, toàn bộ 24/24 kiểm tra đạt.
9. `service_amount` không trừ phần RENTAL đã trả (đã quyết ở T6, lý do: hóa đơn mẫu 2). Nếu nhóm muốn tính khác phải sửa cả dữ liệu mẫu.
10. Các việc chờ nhóm (mục 4b, 4c, 10) không đổi, chưa có tin mới.
11. **T9 và T10 là văn bản của riêng SV5**, chưa ai trong nhóm đọc. Cần SV1 xác nhận: số mục (6.1, 6.4, 8), cách đánh số hình, và hai điểm chéo (lỗi nơi nhận ở 6.4.5 và 8.3; trùng giờ ở 6.4.5, 8.4 và mục 7 của SV2) không mâu thuẫn với phần của SV2, SV3, SV4.
12. Hóa đơn đã trả đủ khi booking còn CONFIRMED rồi mới hủy thì **vẫn tính vào doanh thu** (đúng luật "chỉ hóa đơn PAID" ở mục 7; hoàn tiền ngoài phạm vi). Chưa sửa; muốn loại CANCELLED khỏi báo cáo phải hỏi.

### 13.6 Nhật ký phiên

- **14/12/2026, phiên 1:** đọc file bàn giao, kho GitHub và `files.zip` (T0, T1 khớp mục 4, 7). Làm T2: AuthService, trang đăng nhập; chạy thử AuthService bằng Node. Ghi T2 xong vào mục 12.
- **14/12, T3 lần 1:** làm `theme.css`, `booking.html`, `dashboard.html`; chưa chạy thử trên trình duyệt.
- **14/12, T3 làm lại:** người dùng yêu cầu làm lại; chạy thử bằng Chromium và sửa 4 lỗi giao diện: thanh trên cùng lệch với nội dung; biểu đồ dồn trái; bảng bị co trên điện thoại; thẻ số liệu xếp 4 hàng trên điện thoại. Đổi chữ trang chờ cho gọn. Ghi T3 xong.
- **14/12, T4:** làm `bookingService.js`; viết bộ kiểm tra 51 mục (một lỗi đầu tiên là do bài test đếm sai số sự kiện, không phải lỗi code; đã sửa test, đạt 51/51). Ghi T4 xong.
- **14/12:** người dùng yêu cầu **ghi mọi thứ vào file** vì sẽ cho công cụ AI khác kéo cả dự án về đọc. Thêm mục 13 này và quy tắc 6 ở mục 0.

- **14/12, T5:** nhận `inventoryService.js` có sẵn, soát khớp mục 7 (không sửa); làm `listeners.js`, chạy thử bằng Node với repo giả. Ghi T5 xong. Thêm mục 14 (Git) và quy tắc 7.

- **14/12, T6:** làm `billingService.js` theo mục 7; viết bộ kiểm tra 46 mục bằng repo giả (dữ liệu mẫu mục 7); đạt ngay lần đầu, báo cáo ra 630000. Ghi T6 xong.

- **14/12, T7:** làm `report.html`, `report.js`; dựng môi trường thử (container, theme giả) và chạy 24 kiểm tra bằng Chromium. Lần chạy thử đầu hỏng do lỗi lệnh dựng thư mục thử (không phải lỗi code), dựng lại thì đạt. Ghi T7 xong.

- **14/12, T8:** làm `demo.html`; dựng `container.js` thử (BookingService rút gọn) và chạy 18 kiểm tra bằng Chromium; sửa bài thử đếm sai. Ghi T8 xong. Đã đủ T0–T8: bước tiếp theo là T11 (bạn chạy Live Server).

- **14/12, T9:** viết mục 6.1, 6.4 (khoảng 1.900 từ, 4 sơ đồ; đã soát lại hai lần sau đó, xem 13.2); bài thử đầu của sơ đồ báo "mermaid is not defined" do trang thử thiếu `charset=utf-8`, không phải lỗi sơ đồ; sửa trang thử rồi 4/4 vẽ được. Ghi T9 xong.

- **14/12, T9 soát lại:** người dùng gọi lại T9. Soát văn bản với hợp đồng và ghi chú T2–T8; sửa 2 chỗ ở 6.4.3 (xem 13.2 T9). Chưa chạy lại mermaid vì không đổi sơ đồ.

- **14/12, T10:** viết mục 8 (Strategy + DI, Observer), đối chiếu mã trong mục 7 và hai lời hứa của T9; 2 sơ đồ mermaid. Lỗi lúc vẽ: nhãn mũi tên classDiagram hiện dấu ngoặc kép, đã sửa, vẽ lại đạt. (Lỗi nội dung "nơi nhận tự đăng ký" ở 8.3 chỉ phát hiện ở lần soát 3.) Ghi T10 xong. Đã đủ T0–T10: bước tiếp theo là T11 (bạn chạy Live Server với bộ file thật).

- **14/12, soát T9 và T10 lần 3:** người dùng yêu cầu kiểm tra thật kỹ. Tìm ra 5 lỗi (xem 13.2 T9, mục "Soát lại lần 3"), trong đó lỗi nặng nhất là ghi sai ai đăng ký nơi nhận sự kiện, có ở cả hai văn bản. Lỗi này lọt qua hai lần soát trước vì chỉ đối chiếu tên và thứ tự, chưa đọc dòng `eventBus.subscribe` ở `container.js`. Sơ đồ Hình 6.4 vẽ lại.

- **14/12, soát T9 và T10 lần 4:** người dùng gửi 7 file mã thật; đối chiếu bằng cách đọc, tìm thêm 6 chỗ lệch (xem 13.2 T9). Hai chỗ đáng chú ý: mô tả chống trùng giờ (`createBooking` không gọi `checkAvailability`) và bảng 6.1.2 ghi "phân quyền" ở Application trong khi mã đặt nó ở Presentation.

- **14/12, chạy thử tích hợp:** người dùng gửi đủ domain, data, application, T9, T10. 30 kiểm tra đạt (13.4). Sửa T10 8.2 (ví dụ giá thiếu chữ "ngày thường"; cuối tuần giá khác), mục 6 (phân quyền nằm ở Presentation, khớp T9), bảng 13.1 bị đứt, lệnh Git ở 14.
- **16/12, chuẩn hóa cục bộ & T11:** đối chiếu đủ 6 nhánh GitHub (`main`, `sv1`–`sv5`); chuẩn hóa 1 kho sạch tại `PHÂN TÍCH THIẾT KẾ HỆ THỐNG\htqlsancaulong` và xóa bản trùng trong `New folder/`. Phát hiện và sửa lỗi `<header class="topbar">` ở `report.html` và `demo.html` (dùng `<h1>` + `<div class="user">` khớp `theme.css`). Chạy kiểm thử bộ file thật đạt 14/14 Node + 24/24 Edge headless (CDP). Bổ sung `.gitignore` và `docs/SV5_gop_y_nhom_va_doi_chieu_bao_ve.md`.

### 13.7 Mẫu ghi chú cho task tiếp theo

Mỗi task xong, thêm vào mục 13: (1) dòng trong bảng 13.1; (2) hành vi và quyết định ngoài hợp đồng ở 13.2; (3) điều task sau cần biết ở 13.3; (4) kiểm thử đã chạy và chưa chạy ở 13.4; (5) tồn đọng ở 13.5; (6) một dòng nhật ký ở 13.6. Ghi cả những gì đã sai và đã sửa, không chỉ kết quả cuối.

## 14. Git: đẩy code lên GitHub

Kho: `https://github.com/tadnaut06/htqlsancaulong` (ngày 14/12 chỉ có `README.md` trên `main`). Nhánh của SV5: `sv5`. Thư mục `sv5/` nằm **ở gốc kho**, cùng cấp `README.md`. Mỗi ngày ≥1 commit.

Cấu trúc trong kho:

```text
htqlsancaulong/
  README.md
  sv5/
    presentation/  domain/  application/  data/
  docs/                      (văn bản T9, T10; không thuộc Live Server)
```

Đường dẫn trong mục 6 tính từ `sv5/`; ví dụ `application/listeners.js` nằm ở `htqlsancaulong/sv5/application/listeners.js`. Live Server mở từ thư mục `sv5/`.

### 14.1 Làm một lần

1. Cài Git (git-scm.com). Kiểm tra: `git --version`.
2. Đặt tên (một lần): `git config --global user.name "Tên bạn"` và `git config --global user.email "email-github-của-bạn"`.
3. Cần quyền ghi vào kho. Nếu không phải chủ kho, nhờ chủ kho (tadnaut06) mời làm Collaborator; nếu không được thì Fork rồi đẩy lên bản fork.
4. Kéo kho về: `git clone https://github.com/tadnaut06/htqlsancaulong.git` rồi `cd htqlsancaulong`.
5. Tạo nhánh: `git checkout -b sv5`.
6. Chép thư mục `sv5/` (đã có đủ file hiện tại) vào trong `htqlsancaulong/`.
7. Đẩy lần đầu:
```bash
git add sv5 docs
git commit -m "SV5: T0-T10"
git push -u origin sv5
```
Lần đầu đẩy, Git mở cửa sổ trình duyệt để đăng nhập GitHub; nếu hỏi mật khẩu thì dùng Personal Access Token (GitHub → Settings → Developer settings → Tokens), không dùng mật khẩu tài khoản.

### 14.2 Sau mỗi task

Chép file mới vào đúng thư mục trong `htqlsancaulong/sv5/`, rồi:
```bash
git status
git add sv5 docs
git commit -m "T6: billingService"
git push
```
Quy ước tên commit: `T<số>: <file hoặc việc>`.

### 14.3 Không đưa vào Git

File thử tạm (ví dụ `t.mjs`, file giả thay `billingService.js`), `node_modules/`, ghi chú riêng. Chỉ đưa file thuộc cây mục 6 vào `sv5/`. Nếu lỡ `git add` nhầm: `git restore --staged <file>`.

### 14.4 Lỗi thường gặp

- `fatal: not a git repository`: đang đứng sai thư mục, `cd` vào `htqlsancaulong`.
- `Permission denied` / `403`: chưa có quyền ghi (xem 14.1 bước 3) hoặc token sai.
- `rejected ... non-fast-forward`: nhánh trên GitHub có commit mới; chạy `git pull --rebase origin sv5` rồi `git push`.
- Xem đã đẩy chưa: mở GitHub, chọn nhánh `sv5`, thấy thư mục `sv5/`.

### 14.5 Trạng thái

| Việc | Trạng thái |
|---|---|
| Đã đẩy nhánh `sv5` lên GitHub | Đã có trên `origin/sv5` tới `c3e26fb`; bản sửa T11 đang ở commit cục bộ sẵn sàng push |
| Commit gần nhất | `T11: fix topbar headers, add gitignore, update handoff and defense guide` (cục bộ) |
