import { BookingStatus, canTransition, isOverlap } from '../domain/bookingStatus.js';
import { IBookingService } from './interfaces.js';

const STATUS_LABEL = {
  PENDING: 'Chờ xác nhận', CONFIRMED: 'Đã xác nhận', CHECKED_IN: 'Đã nhận sân',
  COMPLETED: 'Đã hoàn thành', CANCELLED: 'Đã hủy'
};

const pad = n => String(n).padStart(2, '0');
const nowStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
const isValidDate = s => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s ?? '')) return false;
  const d = new Date(`${s}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
};
const isValidTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s ?? '');
const dayTypeOf = date => ([0, 6].includes(new Date(`${date}T00:00:00Z`).getUTCDay()) ? 'WEEKEND' : 'WEEKDAY');

export class BookingService extends IBookingService {
  #repos;
  #eventBus;
  #selectStrategy;

  constructor({ repos, eventBus, selectStrategy }) {
    super();
    this.#repos = repos;
    this.#eventBus = eventBus;
    this.#selectStrategy = selectStrategy;
  }

  // true = sân trống. Sai ngày, giờ hoặc không có sân thì throw.
  // excludeId: bỏ qua một lượt đặt (dùng khi đổi lịch, để không tự trùng với chính nó).
  checkAvailability(courtId, date, startTime, endTime, excludeId) {
    const exclude = excludeId == null ? null : Number(excludeId);
    return this.#slotProblem(Number(courtId), date, startTime, endTime, exclude) === null;
  }

  // Kiểm tra trùng giờ và ghi nằm trong cùng một lần chạy đồng bộ nên không bị chen ngang.
  // Bản thật cần transaction hoặc ràng buộc EXCLUDE ở CSDL (mục 7 báo cáo).
  createBooking({ customerId, courtId, date, startTime, endTime, note } = {}) {
    const customer = this.#repos.userRepo.getById(Number(customerId));
    if (!customer || customer.role !== 'CUSTOMER' || !customer.is_active) {
      throw new Error('Không tìm thấy khách hàng');
    }
    const court = Number(courtId);
    const problem = this.#slotProblem(court, date, startTime, endTime, null);
    if (problem) throw new Error(problem);

    const booking = this.#repos.bookingRepo.add({
      customer_id: customer.user_id,
      staff_id: null,
      court_id: court,
      booking_date: date,
      start_time: startTime,
      end_time: endTime,
      court_fee: this.#price(customer, court, date, startTime, endTime),
      status: BookingStatus.PENDING,
      note: note ?? '',
      created_at: nowStamp()
    });
    this.#eventBus.publish('statusChanged', { booking, from: null, to: BookingStatus.PENDING });
    return booking;
  }

  confirm(bookingId, staffId) {
    const staff = this.#repos.userRepo.getById(Number(staffId));
    if (!staff || !staff.is_active || !['STAFF', 'ADMIN'].includes(staff.role)) {
      throw new Error('Chỉ nhân viên hoặc quản trị viên mới xác nhận được đặt sân');
    }
    return this.#changeStatus(bookingId, BookingStatus.CONFIRMED, { staff_id: staff.user_id });
  }

  checkIn(bookingId) {
    return this.#changeStatus(bookingId, BookingStatus.CHECKED_IN);
  }

  complete(bookingId) {
    return this.#changeStatus(bookingId, BookingStatus.COMPLETED);
  }

  cancel(bookingId) {
    return this.#changeStatus(bookingId, BookingStatus.CANCELLED);
  }

  // Chỉ PENDING hoặc CONFIRMED. Trường nào không truyền thì giữ giá trị cũ. Tính lại giá.
  reschedule(bookingId, { courtId, date, startTime, endTime } = {}) {
    const old = this.#load(bookingId);
    if (![BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(old.status)) {
      throw new Error('Chỉ đổi lịch được khi đặt sân đang chờ xác nhận hoặc đã xác nhận');
    }
    const next = {
      court: courtId == null ? old.court_id : Number(courtId),
      date: date ?? old.booking_date,
      start: startTime ?? old.start_time,
      end: endTime ?? old.end_time
    };
    const problem = this.#slotProblem(next.court, next.date, next.start, next.end, old.booking_id);
    if (problem) throw new Error(problem);

    const customer = this.#repos.userRepo.getById(old.customer_id);
    const booking = this.#repos.bookingRepo.update(old.booking_id, {
      court_id: next.court,
      booking_date: next.date,
      start_time: next.start,
      end_time: next.end,
      court_fee: this.#price(customer, next.court, next.date, next.start, next.end)
    });
    this.#eventBus.publish('statusChanged', { booking, from: old.status, to: old.status });
    return booking;
  }

  getBooking(bookingId) {
    return this.#load(bookingId);
  }

  // ---- nội bộ ----

  #load(bookingId) {
    const booking = this.#repos.bookingRepo.getById(Number(bookingId));
    if (!booking) throw new Error('Không tìm thấy đặt sân');
    return booking;
  }

  #changeStatus(bookingId, to, patch = {}) {
    const before = this.#load(bookingId);
    if (!canTransition(before.status, to)) {
      throw new Error(`Không thể chuyển đặt sân từ "${STATUS_LABEL[before.status]}" sang "${STATUS_LABEL[to]}"`);
    }
    const booking = this.#repos.bookingRepo.update(before.booking_id, { ...patch, status: to });
    this.#eventBus.publish('statusChanged', { booking, from: before.status, to });
    return booking;
  }

  // Trả về thông báo lỗi nếu không đặt được, null nếu sân trống.
  // Trùng giờ chỉ xét cùng sân, cùng ngày, bỏ lượt CANCELLED.
  #slotProblem(courtId, date, startTime, endTime, excludeId) {
    if (!isValidDate(date)) throw new Error('Ngày không hợp lệ');
    if (!isValidTime(startTime) || !isValidTime(endTime) || endTime <= startTime) {
      throw new Error('Khung giờ không hợp lệ');
    }
    const court = this.#repos.courtRepo.getById(courtId);
    if (!court) throw new Error('Không tìm thấy sân');
    if (court.status !== 'ACTIVE') return 'Sân đang bảo trì';

    const wanted = { start_time: startTime, end_time: endTime };
    const clash = this.#repos.bookingRepo.getAll().some(b =>
      b.court_id === courtId && b.booking_date === date &&
      b.status !== BookingStatus.CANCELLED && b.booking_id !== excludeId &&
      isOverlap(wanted, b));
    return clash ? 'Sân đã có người đặt trong khung giờ này' : null;
  }

  // Lọc luật giá theo sân, loại ngày, is_active rồi giao cho Strategy chọn theo khách.
  #price(customer, courtId, date, startTime, endTime) {
    const rules = this.#repos.pricingRuleRepo.getAll().filter(r =>
      r.court_id === courtId && r.day_type === dayTypeOf(date) && r.is_active);
    const fee = this.#selectStrategy(customer).calculate({ start_time: startTime, end_time: endTime }, rules);
    return Math.round(fee * 100) / 100;
  }
}
// EOF application/bookingService.js
