export const DEFAULT_TODAY = '2026-12-17';

const user = (user_id, full_name, phone, email, role, customer_tier = null) => ({
  user_id,
  full_name,
  phone,
  email,
  password_hash: 'demo$123456',
  role,
  customer_tier,
  is_active: true,
  created_at: '2026-12-01T08:00'
});

const court = (court_id, court_code, court_name, court_type = 'STANDARD', status = 'ACTIVE', description = '') => ({
  court_id,
  court_code,
  court_name,
  court_type,
  status,
  description
});

const rule = (rule_id, court_id, day_type, start_time, end_time, price_per_hour) => ({
  rule_id,
  court_id,
  day_type,
  start_time,
  end_time,
  price_per_hour,
  is_active: true
});

const booking = (booking_id, customer_id, staff_id, court_id, booking_date, start_time, end_time, court_fee, status, note = '') => ({
  booking_id,
  customer_id,
  staff_id,
  court_id,
  booking_date,
  start_time,
  end_time,
  court_fee,
  status,
  note,
  created_at: '2026-12-01T08:00'
});

const product = (product_id, product_name, product_type, unit, unit_price, stock_quantity) => ({
  product_id,
  product_name,
  product_type,
  unit,
  unit_price,
  stock_quantity,
  is_active: true
});

const line = (booking_service_id, booking_id, product_id, quantity, unit_price, returned_quantity = 0) => ({
  booking_service_id,
  booking_id,
  product_id,
  quantity,
  returned_quantity,
  unit_price,
  created_at: '2026-12-01T08:00'
});

const invoice = (invoice_id, booking_id, court_amount, service_amount, discount_amount, payment_status, issued_at) => ({
  invoice_id,
  booking_id,
  court_amount,
  service_amount,
  discount_amount,
  total_amount: court_amount + service_amount - discount_amount,
  payment_status,
  issued_at
});

const payment = (payment_id, invoice_id, amount, payment_method, payment_type, paid_at) => ({
  payment_id,
  invoice_id,
  amount,
  payment_method,
  payment_type,
  status: 'SUCCESS',
  paid_at
});

export function createSeedData() {
  const pricingRules = [];
  let rid = 1;
  for (let cid = 1; cid <= 6; cid++) {
    const isVip = cid === 5;
    pricingRules.push(
      rule(rid++, cid, 'WEEKDAY', '05:00', '17:00', isVip ? 90000 : 60000),
      rule(rid++, cid, 'WEEKDAY', '17:00', '22:00', isVip ? 150000 : 100000),
      rule(rid++, cid, 'WEEKEND', '05:00', '22:00', isVip ? 160000 : 120000)
    );
  }

  return {
    users: [
      user(1, 'Lê Quốc Bảo (Quản trị)', '0900000001', 'admin@demo.vn', 'ADMIN'),
      user(2, 'Trần Văn Hùng (Nhân viên)', '0900000002', 'staff@demo.vn', 'STAFF'),
      user(3, 'Nguyễn Văn Khách', '0900000003', 'khach@demo.vn', 'CUSTOMER', 'STANDARD'),
      user(4, 'Nguyễn Minh Anh', '0900000004', 'vip@demo.vn', 'CUSTOMER', 'VIP'),
      user(5, 'Phạm Gia Huy', '0912345678', 'huy.pham@gmail.com', 'CUSTOMER', 'STANDARD'),
      user(6, 'CLB Cầu Lông Bách Khoa', '0987654321', 'clb.bk@gmail.com', 'CUSTOMER', 'VIP')
    ],
    courts: [
      court(1, 'S01', 'Sân 01 - Thảm PVC', 'STANDARD', 'ACTIVE', 'Sân tiêu chuẩn trong nhà, ánh sáng chống chói'),
      court(2, 'S02', 'Sân 02 - Thảm PVC', 'STANDARD', 'ACTIVE', 'Sân tiêu chuẩn trong nhà, gần khu vực quầy'),
      court(3, 'S03', 'Sân 03 - Thảm PVC', 'STANDARD', 'ACTIVE', 'Sân tiêu chuẩn thi đấu, thoáng mát'),
      court(4, 'S04', 'Sân 04 - Thảm PVC', 'STANDARD', 'ACTIVE', 'Sân tiêu chuẩn, phù hợp đánh đôi'),
      court(5, 'S05', 'Sân 05 - Yonex VIP', 'VIP', 'ACTIVE', 'Sân thảm Yonex thi đấu, biên rộng, có quạt làm mát'),
      court(6, 'S06', 'Sân 06 - Thảm PVC', 'STANDARD', 'MAINTENANCE', 'Đang bảo trì thay bóng đèn LED')
    ],
    pricingRules,
    bookings: [
      // Kỳ 07/12 - 12/12/2026: dữ liệu chuẩn cho Báo cáo doanh thu (tổng thực thu 630.000 đ)
      booking(1, 3, 2, 1, '2026-12-07', '16:00', '18:00', 160000, 'COMPLETED'),
      booking(2, 4, 2, 2, '2026-12-08', '18:00', '20:00', 200000, 'COMPLETED'),
      booking(3, 3, 2, 1, '2026-12-12', '08:00', '10:00', 240000, 'COMPLETED'),
      booking(4, 3, null, 2, '2026-12-12', '10:00', '11:00', 120000, 'CANCELLED', 'Khách báo bận đột xuất'),
      // Ngày 21/12/2026: dành cho kịch bản kiểm chứng Observer & Thuê/Trả vợt
      booking(5, 3, 2, 1, '2026-12-21', '08:00', '09:00', 60000, 'CONFIRMED', 'Đặt trước giữ sẵn 1 nước suối'),
      // Vận hành hôm nay (2026-12-17)
      booking(6, 5, 2, 1, '2026-12-17', '17:00', '19:00', 200000, 'CHECKED_IN', 'Đang chơi, có cọc và thuê vợt'),
      booking(7, 6, 2, 5, '2026-12-17', '19:00', '21:00', 300000, 'CONFIRMED', 'Khách VIP đặt cố định tối thứ 5'),
      booking(8, 5, null, 3, '2026-12-17', '20:00', '21:30', 150000, 'PENDING', 'Khách đặt online chờ xác nhận')
    ],
    products: [
      product(1, 'Nước khoáng Revive', 'CONSUMABLE', 'Chai', 15000, 48),
      product(2, 'Nước suối Aquafina', 'CONSUMABLE', 'Chai', 10000, 99),
      product(3, 'Ống cầu Hải Yến S70', 'CONSUMABLE', 'Ống', 220000, 4),
      product(4, 'Thuê vợt Yonex', 'RENTAL', 'Cây', 30000, 10),
      product(5, 'Thuê giày cầu lông', 'RENTAL', 'Đôi', 40000, 6)
    ],
    bookingServices: [
      line(1, 1, 2, 2, 10000, 0),
      line(2, 2, 4, 1, 30000, 1),
      line(3, 5, 2, 1, 10000, 0),
      line(4, 6, 1, 2, 15000, 0),
      line(5, 6, 4, 1, 30000, 0)
    ],
    invoices: [
      invoice(1, 1, 160000, 20000, 0, 'PAID', '2026-12-07T18:00'),
      invoice(2, 2, 200000, 30000, 20000, 'PAID', '2026-12-08T20:00'),
      invoice(3, 3, 240000, 0, 0, 'PAID', '2026-12-12T10:00'),
      invoice(4, 6, 200000, 60000, 0, 'PARTIAL', '2026-12-17T16:50')
    ],
    payments: [
      payment(1, 1, 50000, 'BANK_TRANSFER', 'DEPOSIT', '2026-12-07T09:00'),
      payment(2, 1, 130000, 'CASH', 'FINAL', '2026-12-07T18:05'),
      payment(3, 2, 210000, 'CASH', 'FINAL', '2026-12-08T20:05'),
      payment(4, 3, 240000, 'BANK_TRANSFER', 'FINAL', '2026-12-12T10:05'),
      payment(5, 4, 100000, 'BANK_TRANSFER', 'DEPOSIT', '2026-12-17T14:00')
    ]
  };
}
