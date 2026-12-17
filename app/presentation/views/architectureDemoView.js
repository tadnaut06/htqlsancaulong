import {
  bookingService,
  inventoryService,
  notifications,
  resetDemoData,
  schedule
} from '../../application/container.js';
import { el, fmtMoney, pageHeader } from '../dom.js';

const slotText = slots => (slots.length ? slots.map(s => `#${s.bookingId} (${s.startTime}–${s.endTime})`).join(', ') : '(trống)');

export function renderArchitectureDemoView(root, ctx, user) {
  if (user.role !== 'ADMIN') {
    root.append(el('p', { className: 'error-box' }, 'Chỉ Quản trị viên mới xem được mục kiểm chứng kiến trúc.'));
    return;
  }

  root.replaceChildren();
  const outA = el('ul', { id: 'demo-out-a', className: 'log' });
  const outC = el('ul', { id: 'demo-out-c', className: 'log' });
  const outB = el('ul', { id: 'demo-out-b', className: 'log' });
  const notifList = el('ul', { id: 'demo-notifs', className: 'log' });

  function makeLogger(ul) {
    ul.replaceChildren();
    const add = (cls, txt) => ul.append(el('li', { className: cls }, txt));
    return {
      info: txt => add('muted', txt),
      check(label, actual, expected, fmt = String) {
        const ok = actual === expected;
        add(ok ? 'ok' : 'err', `${ok ? '✔' : '✘'} ${label}: ${fmt(actual)}${ok ? '' : ` (mong đợi ${fmt(expected)})`}`);
      },
      step(label, fn) {
        try {
          return fn();
        } catch (err) {
          add('err', `✘ ${label}: ${err.message}`);
          return null;
        }
      },
      expectError(label, fn, expectedPart) {
        try {
          fn();
          add('err', `✘ ${label}: đáng lẽ phải báo lỗi`);
        } catch (err) {
          const ok = err.message.includes(expectedPart);
          add(ok ? 'ok' : 'err', `${ok ? '✔' : '✘'} ${label}: "${err.message}"`);
        }
      }
    };
  }

  function renderNotifs() {
    notifList.replaceChildren();
    if (notifications.messages.length === 0) {
      notifList.append(el('li', { className: 'muted' }, 'Chưa có sự kiện nào được phát trong phiên hiện tại.'));
      return;
    }
    for (const msg of [...notifications.messages].reverse()) {
      notifList.append(el('li', {}, `• ${msg}`));
    }
  }

  function runA() {
    const log = makeLogger(outA);
    const bStd = log.step('Đặt S01 cho khách thường (#3)', () =>
      bookingService.createBooking({ customerId: 3, courtId: 1, date: '2026-12-22', startTime: '10:00', endTime: '12:00' })
    );
    if (bStd) {
      const dStd = bookingService.discountForBooking(bStd);
      log.check('Tiền sân gốc khách thường', bStd.court_fee, 120000, fmtMoney);
      log.check('Chiết khấu khách thường', dStd, 0, fmtMoney);
    }

    const bVip = log.step('Đặt S02 cho khách VIP (#4)', () =>
      bookingService.createBooking({ customerId: 4, courtId: 2, date: '2026-12-22', startTime: '10:00', endTime: '12:00' })
    );
    if (bVip) {
      const dVip = bookingService.discountForBooking(bVip);
      log.check('Tiền sân gốc khách VIP', bVip.court_fee, 120000, fmtMoney);
      log.check('Chiết khấu VIP (10%)', dVip, 12000, fmtMoney);
      log.check('Thực thu tiền sân VIP', bVip.court_fee - dVip, 108000, fmtMoney);
    }
    log.info(`Lịch S01 ngày 22/12: ${slotText(schedule.busySlots(1, '2026-12-22'))}`);
    renderNotifs();
  }

  function runC() {
    const log = makeLogger(outC);
    log.check('Tồn kho vợt (SP #4) ban đầu', inventoryService.getStock(4), 10);
    const line = log.step('Thuê 1 vợt cho phiên #5', () => inventoryService.addService(5, 4, 1));
    if (line) {
      log.check('Tồn kho sau khi thêm', inventoryService.getStock(4), 9);
      const ret = log.step('Ghi nhận trả 1 vợt', () => inventoryService.returnRental(line.booking_service_id, 1));
      if (ret) {
        log.check('returned_quantity', ret.returned_quantity, 1);
        log.check('Tồn kho sau khi trả', inventoryService.getStock(4), 10);
      }
      log.expectError('Chặn trả vượt số chưa trả', () => inventoryService.returnRental(line.booking_service_id, 1), 'còn 0');
    }
    renderNotifs();
  }

  function runB() {
    const log = makeLogger(outB);
    log.check('Tồn kho nước suối (SP #2) trước hủy', inventoryService.getStock(2), 99);
    const beforeCount = notifications.messages.length;
    const cancelled = log.step('Hủy phiên #5 (đang giữ 1 nước)', () => bookingService.cancel(5));
    if (cancelled) {
      log.check('Trạng thái #5', bookingService.getBooking(5).status, 'CANCELLED');
      log.check('Lịch S01 ngày 21/12 trống lại', schedule.busySlots(1, '2026-12-21').length, 0);
      log.check('Observer hoàn kho nước suối', inventoryService.getStock(2), 100);
      log.check('Số thông báo mới phát sinh', notifications.messages.length - beforeCount, 1);
    }
    renderNotifs();
  }

  root.append(
    pageHeader(
      'Kiểm chứng Kiến trúc & Design Patterns',
      'Phân hệ SV5 — Chạy 3 kịch bản chứng minh Strategy + DI và Observer (EventBus) trên dữ liệu thật của app/',
      el('button', {
        type: 'button',
        id: 'demo-reset-run-all',
        className: 'btn btn-primary',
        onClick: () => {
          resetDemoData();
          runA();
          runC();
          runB();
        }
      }, 'Khôi phục mẫu & Chạy cả ba (a → c → b)')
    ),
    el(
      'div',
      { className: 'grid-2' },
      el(
        'div',
        {},
        el('section', { className: 'card' }, el('div', { className: 'card-head' }, el('h2', {}, '(a) Strategy + DI (Tính giá & Chiết khấu VIP)'), el('button', { type: 'button', id: 'demo-btn-a', className: 'btn btn-secondary btn-sm', onClick: runA }, 'Chạy (a)')), outA),
        el('section', { className: 'card' }, el('div', { className: 'card-head' }, el('h2', {}, '(c) Inventory & Trả vợt thuê (chạy trước b)'), el('button', { type: 'button', id: 'demo-btn-c', className: 'btn btn-secondary btn-sm', onClick: runC }, 'Chạy (c)')), outC),
        el('section', { className: 'card' }, el('div', { className: 'card-head' }, el('h2', {}, '(b) Observer qua EventBus (Hủy sân tự hoàn kho)'), el('button', { type: 'button', id: 'demo-btn-b', className: 'btn btn-secondary btn-sm', onClick: runB }, 'Chạy (b)')), outB)
      ),
      el('section', { className: 'card' }, el('div', { className: 'card-head' }, el('h2', {}, 'Nhật ký sự kiện EventBus (NotificationListener)')), notifList)
    )
  );

  renderNotifs();
}
