const user = (user_id, full_name, phone, email, role, customer_tier = null) => ({
  user_id, full_name, phone, email, password_hash: 'demo$123456',
  role, customer_tier, is_active: true, created_at: '2026-12-01T08:00'
});
const court = (court_id, court_code, court_name) => ({
  court_id, court_code, court_name, court_type: 'STANDARD', status: 'ACTIVE', description: ''
});
const rule = (rule_id, court_id, day_type, start_time, end_time, price_per_hour) => ({
  rule_id, court_id, day_type, start_time, end_time, price_per_hour, is_active: true
});
const booking = (booking_id, customer_id, staff_id, court_id, booking_date, start_time, end_time, court_fee, status) => ({
  booking_id, customer_id, staff_id, court_id, booking_date, start_time, end_time,
  court_fee, status, note: '', created_at: '2026-12-01T08:00'
});
const product = (product_id, product_name, product_type, unit, unit_price, stock_quantity) => ({
  product_id, product_name, product_type, unit, unit_price, stock_quantity, is_active: true
});
const line = (booking_service_id, booking_id, product_id, quantity, unit_price, returned_quantity = 0) => ({
  booking_service_id, booking_id, product_id, quantity, unit_price, returned_quantity,
  created_at: '2026-12-01T08:00'
});
const invoice = (invoice_id, booking_id, court_amount, service_amount, issued_at) => ({
  invoice_id, booking_id, court_amount, service_amount, discount_amount: 0,
  total_amount: court_amount + service_amount, payment_status: 'PAID', issued_at
});
const payment = (payment_id, invoice_id, amount, payment_method, payment_type, paid_at) => ({
  payment_id, invoice_id, amount, payment_method, payment_type, status: 'SUCCESS', paid_at
});

export const db = {
  users: [
    user(1, 'Quản trị viên', '0900000001', 'admin@demo.vn', 'ADMIN'),
    user(2, 'Nhân viên quầy', '0900000002', 'staff@demo.vn', 'STAFF'),
    user(3, 'Nguyễn Văn Khách', '0900000003', 'khach@demo.vn', 'CUSTOMER', 'REGULAR'),
    user(4, 'Trần Thị Quen', '0900000004', 'quen@demo.vn', 'CUSTOMER', 'LOYAL')
  ],
  courts: [court(1, 'S1', 'Sân 1'), court(2, 'S2', 'Sân 2')],
  pricingRules: [
    rule(1, 1, 'WEEKDAY', '05:00', '17:00', 60000),
    rule(2, 1, 'WEEKDAY', '17:00', '22:00', 100000),
    rule(3, 1, 'WEEKEND', '05:00', '22:00', 120000),
    rule(4, 2, 'WEEKDAY', '05:00', '17:00', 60000),
    rule(5, 2, 'WEEKDAY', '17:00', '22:00', 100000),
    rule(6, 2, 'WEEKEND', '05:00', '22:00', 120000)
  ],
  bookings: [
    booking(1, 3, 2, 1, '2026-12-07', '16:00', '18:00', 160000, 'COMPLETED'),
    booking(2, 4, 2, 2, '2026-12-08', '18:00', '20:00', 180000, 'COMPLETED'),
    booking(3, 3, 2, 1, '2026-12-12', '08:00', '10:00', 240000, 'COMPLETED'),
    booking(4, 3, null, 2, '2026-12-12', '10:00', '11:00', 120000, 'CANCELLED'),
    booking(5, 3, 2, 1, '2026-12-21', '08:00', '09:00', 60000, 'CONFIRMED')
  ],
  products: [
    product(1, 'Nước suối', 'DRINK', 'chai', 10000, 99),
    product(2, 'Quả cầu', 'SHUTTLECOCK', 'quả', 25000, 50),
    product(3, 'Thuê vợt', 'RENTAL', 'cái', 30000, 10)
  ],
  bookingServices: [line(1, 1, 1, 2, 10000), line(2, 2, 3, 1, 30000, 1), line(3, 5, 1, 1, 10000)],
  invoices: [
    invoice(1, 1, 160000, 20000, '2026-12-07T15:00'),
    invoice(2, 2, 180000, 30000, '2026-12-08T20:00'),
    invoice(3, 3, 240000, 0, '2026-12-12T10:00')
  ],
  payments: [
    payment(1, 1, 50000, 'CASH', 'DEPOSIT', '2026-12-07T15:00'),
    payment(2, 1, 130000, 'CASH', 'FINAL', '2026-12-07T18:05'),
    payment(3, 2, 210000, 'TRANSFER', 'FINAL', '2026-12-08T20:05'),
    payment(4, 3, 240000, 'CASH', 'FINAL', '2026-12-12T10:05')
  ]
};
// EOF data/mockData.js
