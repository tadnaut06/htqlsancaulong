import { BookingStatus } from '../domain/bookingStatus.js';
import { IBillingService } from './interfaces.js';

const METHODS = ['CASH', 'BANK_TRANSFER'];
const TYPES = ['DEPOSIT', 'FINAL'];
const round2 = n => Math.round((n + Number.EPSILON) * 100) / 100;

const pad = n => String(n).padStart(2, '0');
const nowStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

const isDate = s => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s ?? '')) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};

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

  getInvoiceByBooking(bookingId) {
    return this.#invoiceOf(Number(bookingId)) ?? null;
  }

  getPaymentsByInvoice(invoiceId) {
    return this.#repos.paymentRepo
      .getAll()
      .filter(p => p.invoice_id === Number(invoiceId))
      .sort((a, b) => a.payment_id - b.payment_id);
  }

  createInvoice(bookingId) {
    const booking = this.#bookingService.getBooking(bookingId);
    if (booking.status === BookingStatus.CANCELLED) {
      throw new Error('Không thể lập hóa đơn cho đặt sân đã hủy');
    }

    const lines = this.#inventoryService.getServiceLines(booking.booking_id);
    const court_amount = round2(booking.court_fee);
    const service_amount = round2(lines.reduce((sum, l) => sum + l.quantity * l.unit_price, 0));
    const discount_amount = round2(this.#bookingService.discountForBooking(booking));
    const total_amount = round2(court_amount + service_amount - discount_amount);

    const existing = this.#invoiceOf(booking.booking_id);
    if (existing) {
      const payment_status = this.#statusFor(total_amount, this.#paidOf(existing.invoice_id));
      return this.#repos.invoiceRepo.update(existing.invoice_id, {
        court_amount,
        service_amount,
        discount_amount,
        total_amount,
        payment_status
      });
    }

    return this.#repos.invoiceRepo.add({
      booking_id: booking.booking_id,
      court_amount,
      service_amount,
      discount_amount,
      total_amount,
      payment_status: 'UNPAID',
      issued_at: nowStamp()
    });
  }

  recordPayment(invoiceId, { amount, method, type, paidAt } = {}) {
    const invoice = this.#repos.invoiceRepo.getById(Number(invoiceId));
    if (!invoice) throw new Error('Không tìm thấy hóa đơn');

    const money = round2(Number(amount));
    if (amount === '' || amount == null || !Number.isFinite(money) || money <= 0) {
      throw new Error('Số tiền phải lớn hơn 0');
    }
    if (!METHODS.includes(method)) throw new Error('Phương thức thanh toán không hợp lệ');
    if (!TYPES.includes(type)) throw new Error('Loại thanh toán không hợp lệ');
    if (paidAt != null && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(paidAt)) {
      throw new Error('Thời điểm thanh toán không hợp lệ');
    }

    const paidSoFar = this.#paidOf(invoice.invoice_id);
    const remaining = round2(invoice.total_amount - paidSoFar);
    if (money > remaining) throw new Error(`Số tiền vượt quá số còn lại (còn ${remaining})`);

    const willCompletePayment = round2(paidSoFar + money) >= invoice.total_amount;
    if (type === 'FINAL' || willCompletePayment) {
      const unreturned = this.#inventoryService.getUnreturnedRentals(invoice.booking_id);
      if (unreturned.length > 0) {
        const pendingCount = unreturned.reduce((s, l) => s + (l.quantity - l.returned_quantity), 0);
        throw new Error(`Còn ${pendingCount} đồ thuê chưa trả, vui lòng ghi nhận trả trước khi tất toán`);
      }
    }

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
      if (booking.status === BookingStatus.CHECKED_IN) {
        this.#bookingService.complete(booking.booking_id);
      }
    }
    return payment;
  }

  getRevenueReport(fromDate, toDate) {
    if (!isDate(fromDate) || !isDate(toDate)) throw new Error('Ngày không hợp lệ');
    if (fromDate > toDate) {
      throw new Error('Khoảng ngày không hợp lệ: ngày bắt đầu phải trước hoặc bằng ngày kết thúc');
    }

    const report = {
      total: 0,
      courtTotal: 0,
      serviceTotal: 0,
      discountTotal: 0,
      bookingCount: 0,
      byDay: [],
      byCourt: []
    };
    const days = new Map();
    const courts = new Map();

    for (const invoice of this.#repos.invoiceRepo.getAll()) {
      if (invoice.payment_status !== 'PAID') continue;
      const stamps = this.#repos.paymentRepo
        .getAll()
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

    for (const key of ['total', 'courtTotal', 'serviceTotal', 'discountTotal']) {
      report[key] = round2(report[key]);
    }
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

  #invoiceOf(bookingId) {
    return this.#repos.invoiceRepo.getAll().find(i => i.booking_id === bookingId);
  }

  #paidOf(invoiceId) {
    return round2(
      this.#repos.paymentRepo
        .getAll()
        .filter(p => p.invoice_id === invoiceId && p.status === 'SUCCESS')
        .reduce((sum, p) => sum + p.amount, 0)
    );
  }

  #statusFor(total, paid) {
    if (paid <= 0) return 'UNPAID';
    return paid >= total ? 'PAID' : 'PARTIAL';
  }
}
