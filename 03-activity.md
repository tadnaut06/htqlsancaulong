## 5.3 Activity Diagram

### Gọi dịch vụ
```mermaid
flowchart TD
  S((Bắt đầu)) --> A[Khách yêu cầu dịch vụ]
  A --> B[NV chọn lượt đặt sân đang chơi]
  B --> C{Sân đang chơi?}
  C -- Không --> X[Thông báo không thể gọi] --> E
  C -- Có --> D[NV chọn sản phẩm và số lượng]
  D --> F{Hợp lệ và đủ kho?}
  F -- Không --> G[Báo số lượng còn lại] --> D
  F -- Có --> H[NV xác nhận] --> I[Lưu dòng dịch vụ và trừ kho]
  I --> J{Gọi thêm?}
  J -- Có --> D
  J -- Không --> K[Hiển thị đơn dịch vụ] --> E(((Kết thúc)))
```

### Thanh toán cuối giờ
```mermaid
flowchart TD
  S((Bắt đầu)) --> A[Khách yêu cầu thanh toán]
  A --> B[NV chọn lượt đặt sân]
  B --> C{Còn đồ thuê chưa trả?}
  C -- Có --> D[Thực hiện Trả vợt thuê]
  D --> D1{Đã trả đủ?}
  D1 -- Không --> Z[Tạm dừng thanh toán] --> E
  D1 -- Có --> F
  C -- Không --> F[Tính tiền sân và dịch vụ]
  F --> G[Tạo hóa đơn Chưa thanh toán]
  G --> H{Phương thức?}
  H -- Tiền mặt --> I[NV nhận tiền]
  H -- Chuyển khoản --> J[NV kiểm tra đã nhận tiền]
  I --> K{Số tiền nhận được?}
  J --> K
  K -- Chưa nhận --> H
  K -- Một phần --> L[Ghi khoản thu, Thanh toán một phần] --> H
  K -- Đủ --> M[Ghi khoản thu, Đã thanh toán, Đã hoàn thành]
  M --> N[Hiển thị biên lai và tiền thừa] --> E(((Kết thúc)))
```
