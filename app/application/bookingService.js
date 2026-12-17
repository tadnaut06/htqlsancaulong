import { BookingStatus, STATUS_LABEL, canTransition, isOverlap } from '../domain/bookingStatus.js';
import { IBookingService } from './interfaces.js';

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

  checkAvailability(courtId, date, startTime, endTime, excludeId = null) {
    this.#validateSlot(date, startTime, endTime);
    const court = this.#court(courtId);
    if (court.status === 'MAINTENANCE') return false;
    return !this.#hasConflict(court.court_id, date, startTime, endTime, excludeId);
  }

  quotePrice({ customerId, courtId, date, startTime, endTime }) {
    this.#validateSlot(date, startTime, endTime);
    const court = this.#court(courtId);
    const customer = customerId ? this.#repos.userRepo.getById(Number(customerId)) : { customer_tier: 'STANDARD' };
    const dayType = dayTypeOf(date);
    const rules = this.#repos.pricingRuleRepo
      .getAll()
      .filter(r => r.court_id === court.court_id && r.day_type === dayType && r.is_active);
    const result = this.#selectStrategy(customer).calculate({ start_time: startTime, end_time: endTime }, rules);
    return {
      ...result,
      dayType,
      isVip: customer?.customer_tier === 'VIP'
    };
  }

  createBooking({ customerId, courtId, date, startTime, endTime, note = '', staffId = null }) {
    const customer = this.#repos.userRepo.getById(Number(customerId));
    if (!customer || customer.role !== 'CUSTOMER' || !customer.is_active) {
      throw new Error('Không tìm thấy khách hàng hợp lệ');
    }

    const reason = this.#slotProblem(courtId, date, startTime, endTime);
    if (reason) throw new Error(reason);

    let initialStatus = BookingStatus.PENDING;
    let verifiedStaffId = null;
    if (staffId != null) {
      const staff = this.#repos.userRepo.getById(Number(staffId));
      if (!staff || !['STAFF', 'ADMIN'].includes(staff.role) || !staff.is_active) {
        throw new Error('Nhân viên đặt hộ không hợp lệ');
      }
      initialStatus = BookingStatus.CONFIRMED;
      verifiedStaffId = staff.user_id;
    }

    const quote = this.quotePrice({ customerId: customer.user_id, courtId, date, startTime, endTime });

    const created = this.#repos.bookingRepo.add({
      customer_id: customer.user_id,
      staff_id: verifiedStaffId,
      court_id: Number(courtId),
      booking_date: date,
      start_time: startTime,
      end_time: endTime,
      court_fee: quote.grossFee,
      status: initialStatus,
      note: String(note ?? '').trim(),
      created_at: nowStamp()
    });

    this.#eventBus.publish('statusChanged', { booking: created, from: null, to: initialStatus });
    return created;
  }

  confirm(bookingId, staffId) {
    const staff = this.#repos.userRepo.getById(Number(staffId));
    if (!staff || !['STAFF', 'ADMIN'].includes(staff.role) || !staff.is_active) {
      throw new Error('Chỉ nhân viên hoặc quản trị viên mới xác nhận được đặt sân');
    }
    return this.#transition(bookingId, BookingStatus.CONFIRMED, { staff_id: staff.user_id });
  }

  checkIn(bookingId) {
    return this.#transition(bookingId, BookingStatus.CHECKED_IN);
  }

  complete(bookingId) {
    return this.#transition(bookingId, BookingStatus.COMPLETED);
  }

  cancel(bookingId, reason = '') {
    const booking = this.getBooking(bookingId);
    const patch = reason ? { note: booking.note ? `${booking.note} | Hủy: ${reason}` : `Hủy: ${reason}` } : {};
    return this.#transition(bookingId, BookingStatus.CANCELLED, patch);
  }

  reschedule(bookingId, { courtId, date, startTime, endTime } = {}) {
    const current = this.getBooking(bookingId);
    if (![BookingStatus.PENDING, BookingStatus.CONFIRMED].includes(current.status)) {
      throw new Error('Chỉ đổi lịch được khi đặt sân đang chờ xác nhận hoặc đã xác nhận');
    }

    const nextCourtId = courtId ?? current.court_id;
    const nextDate = date ?? current.booking_date;
    const nextStart = startTime ?? current.start_time;
    const nextEnd = endTime ?? current.end_time;

    const reason = this.#slotProblem(nextCourtId, nextDate, nextStart, nextEnd, current.booking_id);
    if (reason) throw new Error(reason);

    const quote = this.quotePrice({
      customerId: current.customer_id,
      courtId: nextCourtId,
      date: nextDate,
      startTime: nextStart,
      endTime: nextEnd
    });

    const updated = this.#repos.bookingRepo.update(current.booking_id, {
      court_id: Number(nextCourtId),
      booking_date: nextDate,
      start_time: nextStart,
      end_time: nextEnd,
      court_fee: quote.grossFee
    });

    this.#eventBus.publish('statusChanged', {
      booking: updated,
      from: current.status,
      to: current.status
    });
    return updated;
  }

  getBooking(bookingId) {
    const booking = this.#repos.bookingRepo.getById(Number(bookingId));
    if (!booking) throw new Error('Không tìm thấy đặt sân');
    return booking;
  }

  listBookings({ date = 'ALL', status = 'ALL', customerId = null } = {}) {
    return this.#repos.bookingRepo
      .getAll()
      .filter(b => date === 'ALL' || b.booking_date === date)
      .filter(b => status === 'ALL' || b.status === status)
      .filter(b => customerId == null || b.customer_id === Number(customerId))
      .sort((a, b) => b.booking_date.localeCompare(a.booking_date) || a.start_time.localeCompare(b.start_time));
  }

  discountForBooking(booking) {
    const customer = this.#repos.userRepo.getById(booking.customer_id);
    return this.#selectStrategy(customer).discountFor(booking.court_fee);
  }

  #transition(bookingId, to, extra = {}) {
    const current = this.getBooking(bookingId);
    if (!canTransition(current.status, to)) {
      throw new Error(
        `Không thể chuyển đặt sân từ "${STATUS_LABEL[current.status]}" sang "${STATUS_LABEL[to]}"`
      );
    }
    const updated = this.#repos.bookingRepo.update(current.booking_id, { ...extra, status: to });
    this.#eventBus.publish('statusChanged', { booking: updated, from: current.status, to });
    return updated;
  }

  #validateSlot(date, startTime, endTime) {
    if (!isValidDate(date)) throw new Error('Ngày không hợp lệ');
    if (!isValidTime(startTime) || !isValidTime(endTime) || endTime <= startTime) {
      throw new Error('Khung giờ không hợp lệ');
    }
  }

  #court(courtId) {
    const court = this.#repos.courtRepo.getById(Number(courtId));
    if (!court) throw new Error('Không tìm thấy sân');
    return court;
  }

  #hasConflict(courtId, date, startTime, endTime, excludeId) {
    const skip = excludeId == null ? null : Number(excludeId);
    return this.#repos.bookingRepo.getAll().some(b =>
      b.court_id === courtId &&
      b.booking_date === date &&
      b.status !== BookingStatus.CANCELLED &&
      b.booking_id !== skip &&
      isOverlap({ start_time: startTime, end_time: endTime }, b)
    );
  }

  #slotProblem(courtId, date, startTime, endTime, excludeId = null) {
    this.#validateSlot(date, startTime, endTime);
    const court = this.#court(courtId);
    if (court.status === 'MAINTENANCE') return 'Sân đang bảo trì';
    if (this.#hasConflict(court.court_id, date, startTime, endTime, excludeId)) {
      return 'Sân đã có người đặt trong khung giờ này';
    }
    return null;
  }
}
