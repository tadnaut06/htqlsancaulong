import { BookingStatus } from '../domain/bookingStatus.js';
import { IBillingService } from './interfaces.js';

const pad = n => String(n).padStart(2, '0');
const nowStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
// Tiền là NUMERIC(12,2): làm tròn 2 chữ số để tránh sai số số thực.
const round2 = n => Math.round(n * 100) / 100;
const isDate = s => {
  if (typeof s !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const [y, m, d] = s.split('-').map(Number);
  const t = new Date(Date.UTC(y, m - 1, d));
  return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d;
};
const METHODS = ['CASH', 'TRANSFER'];
const TYPES = ['DEPOSIT', 'FINAL'];

export class BillingService extends IBillingService {
  #repos;
  #bookingService;
  #inventoryService;

  constructor({ repos, bookingService, inventoryService }) {
    super();
    this.#repos = repos;
    this.#bookingService = bookingService;
    this.#inventoryService = inventoryService;
  }

  // Chưa có hóa đơn thì tạo; đã có thì tính lại số tiền và payment_status
  // (để cộng dịch vụ gọi sau khi cọc). total = court_fee + service_amount - discount_amount.
  // Giảm khách quen đã nằm trong court_fee nên discount_amount = 0.
  createInvoice(bookingId) {
    const booking = this.#bookingService.getBooking(bookingId);
    if (booking.status === BookingStatus.CANCELLED) throw new Error('Không thể lập hóa đơn cho đặt sân đã hủy');

    const court_amount = round2(booking.court_fee);
    const service_amount = round2(
      this.#inventoryService.getServiceLines(booking.booking_id)
        .reduce((sum, line) => sum + line.quantity * line.unit_price, 0)
    );
    const discount_amount = 0;
    const total_amount = round2(court_amount + service_amount - discount_amount);

    const existing = this.#invoiceOf(booking.booking_id);
    if (existing) {
      const paid = this.#paidOf(existing.invoice_id);
      return this.#repos.invoiceRepo.update(existing.invoice_id, {
        court_amount, service_amount, discount_amount, total_amount,
        payment_status: this.#statusFor(total_amount, paid)
      });
    }
    return this.#repos.invoiceRepo.add({
      booking_id: booking.booking_id,
      court_amount, service_amount, discount_amount, total_amount,
      payment_status: 'UNPAID',
      issued_at: nowStamp()
    });
  }

  // Ghi một khoản thanh toán thành công. Không cho trả quá số còn lại.
  // Trả đủ -> PAID; nếu booking đang CHECKED_IN thì hoàn thành booking. Trả về dòng Payments mới.
  recordPayment(invoiceId, { amount, method, type, paidAt } = {}) {
    const invoice = this.#repos.invoiceRepo.getById(Number(invoiceId));
    if (!invoice) throw new Error('Không tìm thấy hóa đơn');
    const money = round2(Number(amount));
    if (amount === '' || amount == null || !Number.isFinite(money) || money <= 0) throw new Error('Số tiền phải lớn hơn 0');
    if (!METHODS.includes(method)) throw new Error('Phương thức thanh toán không hợp lệ');
    if (!TYPES.includes(type)) throw new Error('Loại thanh toán không hợp lệ');
    if (paidAt != null && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(paidAt)) throw new Error('Thời điểm thanh toán không hợp lệ');

    const remaining = round2(invoice.total_amount - this.#paidOf(invoice.invoice_id));
    if (money > remaining) throw new Error(`Số tiền vượt quá số còn lại (còn ${remaining})`);

    const payment = this.#repos.paymentRepo.add({
      invoice_id: invoice.invoice_id,
      amount: money,
      payment_method: method,
      payment_type: type,
      status: 'SUCCESS',
      paid_at: paidAt ?? nowStamp()
    });
    const status = this.#statusFor(invoice.total_amount, this.#paidOf(invoice.invoice_id));
    this.#repos.invoiceRepo.update(invoice.invoice_id, { payment_status: status });

    if (status === 'PAID') {
      const booking = this.#bookingService.getBooking(invoice.booking_id);
      if (booking.status === BookingStatus.CHECKED_IN) this.#bookingService.complete(booking.booking_id);
    }
    return payment;
  }

  // Chỉ hóa đơn PAID, mỗi hóa đơn tính một lần, vào ngày của khoản SUCCESS muộn nhất.
  // Cọc của hóa đơn chưa trả đủ không tính. fromDate, toDate dạng 'YYYY-MM-DD', gồm cả hai đầu.
  getRevenueReport(fromDate, toDate) {
    if (!isDate(fromDate) || !isDate(toDate)) throw new Error('Ngày không hợp lệ');
    if (fromDate > toDate) throw new Error('Khoảng ngày không hợp lệ: ngày bắt đầu phải trước hoặc bằng ngày kết thúc');

    const report = { total: 0, courtTotal: 0, serviceTotal: 0, discountTotal: 0, bookingCount: 0, byDay: [], byCourt: [] };
    const days = new Map();
    const courts = new Map();

    for (const invoice of this.#repos.invoiceRepo.getAll()) {
      if (invoice.payment_status !== 'PAID') continue;
      const stamps = this.#repos.paymentRepo.getAll()
        .filter(p => p.invoice_id === invoice.invoice_id && p.status === 'SUCCESS')
        .map(p => p.paid_at)
        .sort();
      if (stamps.length === 0) continue;
      const date = stamps[stamps.length - 1].slice(0, 10);
      if (date < fromDate || date > toDate) continue;

      report.total += invoice.total_amount;
      report.courtTotal += invoice.court_amount;
      report.serviceTotal += invoice.service_amount;
      report.discountTotal += invoice.discount_amount;
      report.bookingCount += 1;
      days.set(date, (days.get(date) ?? 0) + invoice.total_amount);

      const booking = this.#repos.bookingRepo.getById(invoice.booking_id);
      if (booking) {
        const row = courts.get(booking.court_id) ?? { count: 0, total: 0 };
        row.count += 1;
        row.total += invoice.total_amount;
        courts.set(booking.court_id, row);
      }
    }

    for (const key of ['total', 'courtTotal', 'serviceTotal', 'discountTotal']) report[key] = round2(report[key]);
    report.byDay = [...days.entries()]
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, total]) => ({ date, total: round2(total) }));
    report.byCourt = [...courts.entries()]
      .sort(([a], [b]) => a - b)
      .map(([courtId, row]) => ({
        courtId,
        courtName: this.#repos.courtRepo.getById(courtId)?.court_name ?? `Sân ${courtId}`,
        count: row.count,
        total: round2(row.total)
      }));
    return report;
  }

  // ---- nội bộ ----

  #invoiceOf(bookingId) {
    return this.#repos.invoiceRepo.getAll().find(i => i.booking_id === bookingId);
  }

  #paidOf(invoiceId) {
    return round2(this.#repos.paymentRepo.getAll()
      .filter(p => p.invoice_id === invoiceId && p.status === 'SUCCESS')
      .reduce((sum, p) => sum + p.amount, 0));
  }

  #statusFor(total, paid) {
    if (paid <= 0) return 'UNPAID';
    return paid >= total ? 'PAID' : 'PARTIAL';
  }
}
// EOF application/billingService.js
