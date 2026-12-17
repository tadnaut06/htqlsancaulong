import { BookingStatus, STATUS_LABEL } from '../domain/bookingStatus.js';

export class ScheduleListener {
  #repos;

  constructor({ repos }) {
    this.#repos = repos;
  }

  onStatusChanged() {}

  busySlots(courtId, date) {
    return this.#repos.bookingRepo
      .getAll()
      .filter(b => b.court_id === Number(courtId) && b.booking_date === date && b.status !== BookingStatus.CANCELLED)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))
      .map(b => ({ bookingId: b.booking_id, startTime: b.start_time, endTime: b.end_time, status: b.status }));
  }
}

export class NotificationListener {
  messages = [];

  onStatusChanged({ booking, from, to } = {}) {
    if (!booking) return;
    const code = `#${booking.booking_id}`;
    const when = `${booking.booking_date} ${booking.start_time}–${booking.end_time}`;
    if (from == null) {
      this.messages.push(`Đặt sân ${code} đã được tạo (${when}), trạng thái "${STATUS_LABEL[to] ?? to}"`);
    } else if (from === to) {
      this.messages.push(`Đặt sân ${code} đã đổi lịch: sân #${booking.court_id}, ${when}`);
    } else {
      this.messages.push(`Đặt sân ${code} chuyển từ "${STATUS_LABEL[from] ?? from}" sang "${STATUS_LABEL[to] ?? to}"`);
    }
  }
}
