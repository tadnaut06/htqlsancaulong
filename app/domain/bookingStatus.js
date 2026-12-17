export const BookingStatus = Object.freeze({
  PENDING: 'PENDING',
  CONFIRMED: 'CONFIRMED',
  CHECKED_IN: 'CHECKED_IN',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED'
});

const NEXT = {
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: []
};

export const STATUS_LABEL = Object.freeze({
  PENDING: 'Chờ xác nhận',
  CONFIRMED: 'Đã xác nhận',
  CHECKED_IN: 'Đang chơi',
  COMPLETED: 'Đã hoàn thành',
  CANCELLED: 'Đã hủy'
});

export const canTransition = (from, to) => NEXT[from]?.includes(to) ?? false;

export const isOverlap = (a, b) => a.start_time < b.end_time && a.end_time > b.start_time;
