import { BookingStatus } from '../domain/bookingStatus.js';

const STATUS_LABEL = {
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  CHECKED_IN: 'Đã nhận sân',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy'
};

// Nơi nhận 1: lịch sân. Không giữ bản sao riêng; mỗi lần hỏi đọc thẳng từ repo
// nên luôn khớp với dữ liệu sau mọi sự kiện (tạo, đổi trạng thái, đổi lịch).
export class ScheduleListener {
  #repos;

  constructor({ repos }) {
    this.#repos = repos;
  }

  // Mọi sự kiện statusChanged đều làm lịch đổi; vì đọc thẳng từ repo nên không cần làm gì thêm.
  onStatusChanged() {}

  // Các khung giờ đã bị chiếm của một sân trong một ngày, không gồm lượt CANCELLED.
  busySlots(courtId, date) {
    return this.#repos.bookingRepo.getAll()
      .filter(b => b.court_id === Number(courtId) && b.booking_date === date && b.status !== BookingStatus.CANCELLED)
      .sort((a, b) => a.start_time.localeCompare(b.start_time))
      .map(b => ({ bookingId: b.booking_id, startTime: b.start_time, endTime: b.end_time }));
  }
}

// Nơi nhận 2: thông báo (giả lập, chỉ ghi vào mảng messages bằng tiếng Việt).
export class NotificationListener {
  messages = [];

  onStatusChanged({ booking, from, to } = {}) {
    if (!booking) return;
    const code = `#${booking.booking_id}`;
    const when = `${booking.booking_date} ${booking.start_time}–${booking.end_time}`;
    if (from == null) {
      this.messages.push(`Đặt sân ${code} đã được tạo (${when}), đang chờ xác nhận`);
    } else if (from === to) {
      this.messages.push(`Đặt sân ${code} đã đổi lịch: sân ${booking.court_id}, ${when}`);
    } else {
      this.messages.push(`Đặt sân ${code} chuyển từ "${STATUS_LABEL[from] ?? from}" sang "${STATUS_LABEL[to] ?? to}"`);
    }
  }
}
// EOF application/listeners.js
