import {
  appMeta,
  authService,
  bookingService,
  courtService,
  inventoryService,
  schedule
} from '../../application/container.js';
import { el, fmtMoney, pageHeader, statusBadge } from '../dom.js';

const HOURS = Array.from({ length: 17 }, (_, i) => i + 5); // 05..21 (khung 05:00-22:00)
const pad2 = n => `${String(n).padStart(2, '0')}:00`;

export function renderDashboardView(root, ctx, user) {
  const isStaffOrAdmin = ['ADMIN', 'STAFF'].includes(user.role);
  let selectedDate = ctx.state.dashboardDate ?? appMeta.today;
  let courtTypeFilter = 'ALL';

  function render() {
    root.replaceChildren();
    const courts = courtService.listCourts();
    const activeCourts = courts.filter(c => c.status === 'ACTIVE').length;
    const maintCourts = courts.filter(c => c.status === 'MAINTENANCE').length;
    const dayBookings = bookingService.listBookings({ date: selectedDate });
    const playingCount = dayBookings.filter(b => b.status === 'CHECKED_IN').length;
    const pendingCount = dayBookings.filter(b => b.status === 'PENDING').length;

    root.append(
      pageHeader(
        'Tổng quan & Tra cứu sân trống',
        `Ngày xem: ${selectedDate} • Bấm trực tiếp vào ô Trống trên lưới để mở màn hình Đặt sân`,
        el(
          'button',
          { type: 'button', className: 'btn btn-primary', onClick: () => ctx.navigate('booking') },
          '+ Đặt sân mới'
        )
      )
    );

    if (isStaffOrAdmin) {
      root.append(
        el(
          'div',
          { className: 'kpi-grid' },
          el('div', { className: 'kpi-card' }, el('div', { className: 'kpi-label' }, 'Sân sẵn sàng'), el('div', { className: 'kpi-value' }, `${activeCourts}/${courts.length}`), el('div', { className: 'kpi-sub' }, `${maintCourts} sân đang bảo trì`)),
          el('div', { className: 'kpi-card blue' }, el('div', { className: 'kpi-label' }, 'Đang chơi (Check-in)'), el('div', { className: 'kpi-value' }, playingCount), el('div', { className: 'kpi-sub' }, 'Phiên đang sử dụng sân')),
          el('div', { className: 'kpi-card amber' }, el('div', { className: 'kpi-label' }, 'Chờ xác nhận'), el('div', { className: 'kpi-value' }, pendingCount), el('div', { className: 'kpi-sub' }, 'Cần nhân viên duyệt')),
          el('div', { className: 'kpi-card navy' }, el('div', { className: 'kpi-label' }, 'Tổng lượt trong ngày'), el('div', { className: 'kpi-value' }, dayBookings.filter(b => b.status !== 'CANCELLED').length), el('div', { className: 'kpi-sub' }, `Ngày ${selectedDate}`))
        )
      );
    }

    // Lưới tra cứu sân trống theo ngày (dùng chung cho mọi vai trò)
    const dateInput = el('input', {
      type: 'date',
      value: selectedDate,
      onChange: e => {
        selectedDate = e.target.value;
        ctx.state.dashboardDate = selectedDate;
        render();
      }
    });
    const typeSelect = el(
      'select',
      {
        value: courtTypeFilter,
        onChange: e => {
          courtTypeFilter = e.target.value;
          render();
        }
      },
      el('option', { value: 'ALL' }, 'Tất cả loại sân'),
      el('option', { value: 'STANDARD' }, 'Sân Tiêu chuẩn'),
      el('option', { value: 'VIP' }, 'Sân VIP')
    );

    const visibleCourts = courts.filter(c => courtTypeFilter === 'ALL' || c.court_type === courtTypeFilter);
    const matrix = el(
      'table',
      { className: 'schedule-grid' },
      el(
        'thead',
        {},
        el('tr', {}, el('th', {}, 'Sân / Khung giờ'), HOURS.map(h => el('th', {}, `${String(h).padStart(2, '0')}h`)))
      ),
      el(
        'tbody',
        {},
        visibleCourts.map(c => {
          const slots = schedule.busySlots(c.court_id, selectedDate);
          return el(
            'tr',
            {},
            el('td', { className: 'court-col' }, `${c.court_code} `, el('span', { className: 'muted' }, c.court_type === 'VIP' ? '(VIP)' : '')),
            HOURS.map(h => {
              const sStr = pad2(h);
              const eStr = pad2(h + 1);
              if (c.status === 'MAINTENANCE') {
                return el('td', {}, el('button', { type: 'button', className: 'slot-btn slot-maint', disabled: true, title: 'Sân đang bảo trì' }, 'Bảo trì'));
              }
              const hit = slots.find(sl => sl.startTime < eStr && sl.endTime > sStr);
              if (hit) {
                const cls = hit.status === 'CHECKED_IN' ? 'slot-playing' : hit.status === 'PENDING' ? 'slot-pending' : 'slot-busy';
                return el(
                  'td',
                  {},
                  el(
                    'button',
                    {
                      type: 'button',
                      className: `slot-btn ${cls}`,
                      title: `Phiên #${hit.bookingId} (${hit.startTime}–${hit.endTime})`,
                      onClick: () => {
                        if (isStaffOrAdmin) ctx.navigate('booking', { selectedBookingId: hit.bookingId });
                      }
                    },
                    `#${hit.bookingId}`
                  )
                );
              }
              return el(
                'td',
                {},
                el(
                  'button',
                  {
                    type: 'button',
                    className: 'slot-btn slot-free',
                    title: `Đặt ${c.court_code} khung ${sStr}–${eStr}`,
                    onClick: () =>
                      ctx.navigate('booking', {
                        draftBooking: { courtId: c.court_id, date: selectedDate, startTime: sStr, endTime: eStr }
                      })
                  },
                  'Trống'
                )
              );
            })
          );
        })
      )
    );

    root.append(
      el(
        'section',
        { className: 'card' },
        el('div', { className: 'card-head' }, el('h2', {}, 'Lưới lịch sân trong ngày (05:00 – 22:00)'), el('div', { className: 'actions' }, dateInput, typeSelect)),
        el('div', { className: 'schedule-wrap' }, matrix)
      )
    );

    if (isStaffOrAdmin) {
      const lowStock = inventoryService.listProducts().filter(p => p.stock_quantity <= 5);
      const customers = new Map(authService.listCustomers().map(u => [u.user_id, u]));
      const courtMap = new Map(courts.map(c => [c.court_id, c]));

      const activeDayList = dayBookings.filter(b => b.status !== 'CANCELLED');

      root.append(
        el(
          'div',
          { className: 'grid-2' },
          el(
            'section',
            { className: 'card' },
            el('div', { className: 'card-head' }, el('h2', {}, `Phiên đặt sân ngày ${selectedDate}`)),
            activeDayList.length === 0
              ? el('p', { className: 'empty-box' }, 'Chưa có lượt đặt sân trong ngày này.')
              : el(
                  'table',
                  { className: 'table' },
                  el('thead', {}, el('tr', {}, el('th', {}, 'Mã'), el('th', {}, 'Sân & Giờ'), el('th', {}, 'Khách'), el('th', {}, 'Trạng thái'), el('th', {}, ''))),
                  el(
                    'tbody',
                    {},
                    activeDayList.map(b =>
                      el(
                        'tr',
                        {},
                        el('td', {}, `#${b.booking_id}`),
                        el('td', {}, `${courtMap.get(b.court_id)?.court_code ?? ''} • ${b.start_time}–${b.end_time}`),
                        el('td', {}, customers.get(b.customer_id)?.full_name ?? `KH #${b.customer_id}`),
                        el('td', {}, statusBadge(b.status)),
                        el(
                          'td',
                          {},
                          el(
                            'button',
                            {
                              type: 'button',
                              className: 'btn btn-secondary btn-sm',
                              onClick: () => ctx.navigate('booking', { selectedBookingId: b.booking_id })
                            },
                            'Chi tiết'
                          )
                        )
                      )
                    )
                  )
                )
          ),
          el(
            'section',
            { className: 'card' },
            el('div', { className: 'card-head' }, el('h2', {}, 'Cảnh báo tồn kho thấp (≤ 5)')),
            lowStock.length === 0
              ? el('p', { className: 'empty-box' }, 'Tất cả mặt hàng đều đủ tồn kho.')
              : el(
                  'table',
                  { className: 'table' },
                  el('thead', {}, el('tr', {}, el('th', {}, 'Sản phẩm'), el('th', {}, 'Đơn giá'), el('th', { className: 'num' }, 'Tồn kho'))),
                  el(
                    'tbody',
                    {},
                    lowStock.map(p =>
                      el(
                        'tr',
                        {},
                        el('td', {}, p.product_name),
                        el('td', {}, fmtMoney(p.unit_price)),
                        el('td', { className: 'num' }, el('span', { className: 'badge badge-red' }, `${p.stock_quantity} ${p.unit}`))
                      )
                    )
                  )
                )
          )
        )
      );
    }
  }

  render();
}
