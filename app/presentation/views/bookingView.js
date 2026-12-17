import { appMeta, authService, bookingService, courtService } from '../../application/container.js';
import { el, fmtMoney, pageHeader, statusBadge } from '../dom.js';

export function renderBookingView(root, ctx, user) {
  const isStaffOrAdmin = ['ADMIN', 'STAFF'].includes(user.role);
  const draft = ctx.state.draftBooking ?? {
    courtId: 1,
    date: appMeta.today,
    startTime: '17:00',
    endTime: '18:00'
  };

  let formCourtId = Number(draft.courtId);
  let formDate = draft.date;
  let formStart = draft.startTime;
  let formEnd = draft.endTime;
  let formCustomerId = user.role === 'CUSTOMER' ? user.user_id : 4;
  let formNote = '';
  let selectedId = ctx.state.selectedBookingId;
  let filterDate = 'ALL';

  function render() {
    root.replaceChildren();
    const courts = courtService.listCourts();
    const courtMap = new Map(courts.map(c => [c.court_id, c]));
    const customers = authService.listCustomers();
    const customerMap = new Map(customers.map(c => [c.user_id, c]));

    const allBookings = bookingService.listBookings({
      date: filterDate,
      customerId: user.role === 'CUSTOMER' ? user.user_id : null
    });
    if (!selectedId || !allBookings.some(b => b.booking_id === selectedId)) {
      selectedId = allBookings[0]?.booking_id ?? null;
    }

    root.append(
      pageHeader(
        'Đặt sân & Quản lý phiên chơi',
        'Phân hệ SV3 — Tự động kiểm tra trùng giờ, tách giá nhiều khung và áp dụng ưu đãi VIP -10%'
      )
    );

    // Bên trái: Form tạo đặt sân mới
    const selCourt = el(
      'select',
      {
        id: 'bk-court',
        onChange: e => { formCourtId = Number(e.target.value); updateQuote(); }
      },
      courts.map(c =>
        el('option', { value: String(c.court_id), selected: c.court_id === formCourtId }, `${c.court_code} – ${c.court_name}${c.status === 'MAINTENANCE' ? ' (Bảo trì)' : ''}`)
      )
    );
    const inDate = el('input', {
      id: 'bk-date',
      type: 'date',
      value: formDate,
      onChange: e => { formDate = e.target.value; updateQuote(); }
    });
    const inStart = el('input', {
      id: 'bk-start',
      type: 'time',
      value: formStart,
      onChange: e => { formStart = e.target.value; updateQuote(); }
    });
    const inEnd = el('input', {
      id: 'bk-end',
      type: 'time',
      value: formEnd,
      onChange: e => { formEnd = e.target.value; updateQuote(); }
    });
    const selCustomer = isStaffOrAdmin
      ? el(
          'select',
          {
            id: 'bk-customer',
            onChange: e => { formCustomerId = Number(e.target.value); updateQuote(); }
          },
          customers.map(c =>
            el('option', { value: String(c.user_id), selected: c.user_id === formCustomerId }, `${c.full_name} (${c.phone})${c.customer_tier === 'VIP' ? ' [VIP -10%]' : ''}`)
          )
        )
      : null;

    const inNote = el('input', {
      id: 'bk-note',
      placeholder: 'Ghi chú phiên chơi (tùy chọn)',
      value: formNote,
      onInput: e => { formNote = e.target.value; }
    });

    const quoteBox = el('div', { id: 'bk-quote', style: 'margin:10px 0;' });
    const formErr = el('p', { id: 'bk-error', className: 'error-box', hidden: true });

    function updateQuote() {
      quoteBox.replaceChildren();
      try {
        const available = bookingService.checkAvailability(formCourtId, formDate, formStart, formEnd);
        const q = bookingService.quotePrice({
          customerId: formCustomerId,
          courtId: formCourtId,
          date: formDate,
          startTime: formStart,
          endTime: formEnd
        });
        quoteBox.append(
          el('div', { className: 'summary-row' }, el('span', {}, 'Tình trạng sân'), available ? el('span', { className: 'badge badge-green' }, 'Sẵn sàng đặt') : el('span', { className: 'badge badge-red' }, 'Trùng lịch / Bảo trì')),
          el('div', { className: 'summary-row' }, el('span', {}, 'Tiền sân gốc'), el('strong', {}, fmtMoney(q.grossFee))),
          el('div', { className: 'summary-row' }, el('span', {}, `Chiết khấu ${q.isVip ? '(VIP -10%)' : ''}`), el('strong', { style: 'color:var(--primary);' }, q.discountAmount > 0 ? `-${fmtMoney(q.discountAmount)}` : '0 đ')),
          el('div', { className: 'summary-row total' }, el('span', {}, 'Dự kiến tiền sân'), el('span', {}, fmtMoney(q.netFee)))
        );
      } catch (err) {
        quoteBox.append(el('p', { className: 'error-box' }, err.message));
      }
    }
    updateQuote();

    const createForm = el(
      'form',
      {
        onSubmit: e => {
          e.preventDefault();
          formErr.hidden = true;
          try {
            const created = bookingService.createBooking({
              customerId: formCustomerId,
              courtId: formCourtId,
              date: formDate,
              startTime: formStart,
              endTime: formEnd,
              note: formNote,
              staffId: isStaffOrAdmin ? user.user_id : null
            });
            ctx.state.draftBooking = null;
            selectedId = created.booking_id;
            ctx.state.selectedBookingId = created.booking_id;
            ctx.toast(`Đã tạo đơn đặt sân #${created.booking_id}`);
            render();
          } catch (err) {
            formErr.textContent = err.message;
            formErr.hidden = false;
          }
        }
      },
      isStaffOrAdmin ? el('div', { className: 'form-group' }, el('label', { htmlFor: 'bk-customer' }, 'Khách hàng'), selCustomer) : null,
      el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', { htmlFor: 'bk-court' }, 'Sân'), selCourt), el('div', { className: 'form-group' }, el('label', { htmlFor: 'bk-date' }, 'Ngày chơi'), inDate)),
      el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', { htmlFor: 'bk-start' }, 'Giờ bắt đầu'), inStart), el('div', { className: 'form-group' }, el('label', { htmlFor: 'bk-end' }, 'Giờ kết thúc'), inEnd)),
      el('div', { className: 'form-group' }, el('label', { htmlFor: 'bk-note' }, 'Ghi chú'), inNote),
      quoteBox,
      formErr,
      el('button', { type: 'submit', id: 'bk-submit', className: 'btn btn-primary btn-full' }, isStaffOrAdmin ? 'Tạo & Xác nhận đặt sân' : 'Gửi yêu cầu đặt sân')
    );

    // Bên phải: Danh sách phiên & Chi tiết xử lý vòng đời
    const selected = allBookings.find(b => b.booking_id === selectedId);
    const detailCard = buildDetailCard(selected, courtMap, customerMap);

    const dateFilterIn = el('input', {
      type: 'date',
      value: filterDate === 'ALL' ? '' : filterDate,
      onChange: e => {
        filterDate = e.target.value || 'ALL';
        render();
      }
    });

    const listCard = el(
      'section',
      { className: 'card' },
      el(
        'div',
        { className: 'card-head' },
        el('h2', {}, `Danh sách phiên (${allBookings.length})`),
        el('div', { className: 'actions' }, dateFilterIn, filterDate !== 'ALL' ? el('button', { type: 'button', className: 'btn btn-secondary btn-sm', onClick: () => { filterDate = 'ALL'; render(); } }, 'Tất cả') : null)
      ),
      allBookings.length === 0
        ? el('p', { className: 'empty-box' }, 'Không có phiên đặt sân phù hợp.')
        : el(
            'table',
            { className: 'table' },
            el('thead', {}, el('tr', {}, el('th', {}, 'Mã'), el('th', {}, 'Ngày & Giờ'), el('th', {}, 'Sân'), el('th', {}, 'Khách'), el('th', {}, 'Trạng thái'))),
            el(
              'tbody',
              {},
              allBookings.map(b =>
                el(
                  'tr',
                  {
                    style: b.booking_id === selectedId ? 'background:#f0fdf4;cursor:pointer;' : 'cursor:pointer;',
                    onClick: () => {
                      selectedId = b.booking_id;
                      ctx.state.selectedBookingId = b.booking_id;
                      render();
                    }
                  },
                  el('td', {}, el('strong', {}, `#${b.booking_id}`)),
                  el('td', {}, `${b.booking_date} • ${b.start_time}–${b.end_time}`),
                  el('td', {}, courtMap.get(b.court_id)?.court_code ?? `#${b.court_id}`),
                  el('td', {}, customerMap.get(b.customer_id)?.full_name ?? `KH #${b.customer_id}`),
                  el('td', {}, statusBadge(b.status))
                )
              )
            )
          )
    );

    root.append(
      el(
        'div',
        { className: 'grid-2' },
        el('section', { className: 'card' }, el('div', { className: 'card-head' }, el('h2', {}, 'Đặt sân mới')), createForm),
        el('div', {}, detailCard, listCard)
      )
    );
  }

  function buildDetailCard(b, courtMap, customerMap) {
    if (!b) {
      return el('section', { className: 'card' }, el('p', { className: 'empty-box' }, 'Chọn một phiên đặt sân để xem chi tiết.'));
    }

    const cust = customerMap.get(b.customer_id);
    const discount = bookingService.discountForBooking(b);
    const resErr = el('p', { className: 'error-box', hidden: true });

    const rCourt = el('select', {}, courtService.listCourts().map(c => el('option', { value: c.court_id, selected: c.court_id === b.court_id }, c.court_code)));
    const rDate = el('input', { type: 'date', value: b.booking_date });
    const rStart = el('input', { type: 'time', value: b.start_time });
    const rEnd = el('input', { type: 'time', value: b.end_time });

    const actionBtns = [];
    if (isStaffOrAdmin && b.status === 'PENDING') {
      actionBtns.push(
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-sm',
          onClick: () => {
            try {
              bookingService.confirm(b.booking_id, user.user_id);
              ctx.toast(`Đã xác nhận phiên #${b.booking_id}`);
              render();
            } catch (err) {
              ctx.toast(err.message, true);
            }
          }
        }, 'Xác nhận')
      );
    }
    if (isStaffOrAdmin && b.status === 'CONFIRMED') {
      actionBtns.push(
        el('button', {
          type: 'button',
          className: 'btn btn-primary btn-sm',
          onClick: () => {
            try {
              bookingService.checkIn(b.booking_id);
              ctx.toast(`Đã Check-in phiên #${b.booking_id}`);
              render();
            } catch (err) {
              ctx.toast(err.message, true);
            }
          }
        }, 'Check-in nhận sân')
      );
    }
    if (isStaffOrAdmin && ['CONFIRMED', 'CHECKED_IN'].includes(b.status)) {
      actionBtns.push(
        el('button', {
          type: 'button',
          className: 'btn btn-secondary btn-sm',
          onClick: () => ctx.navigate('billing', { selectedBookingId: b.booking_id })
        }, 'Dịch vụ & Thanh toán')
      );
    }
    if (['PENDING', 'CONFIRMED'].includes(b.status)) {
      actionBtns.push(
        el('button', {
          type: 'button',
          className: 'btn btn-danger btn-sm',
          onClick: () => {
            try {
              bookingService.cancel(b.booking_id);
              ctx.toast(`Đã hủy phiên #${b.booking_id} (hoàn kho tự động nếu có dịch vụ)`);
              render();
            } catch (err) {
              ctx.toast(err.message, true);
            }
          }
        }, 'Hủy đặt sân')
      );
    }

    const rescheduleForm = ['PENDING', 'CONFIRMED'].includes(b.status)
      ? el(
          'form',
          {
            style: 'margin-top:12px;padding-top:12px;border-top:1px solid var(--border);',
            onSubmit: e => {
              e.preventDefault();
              resErr.hidden = true;
              try {
                bookingService.reschedule(b.booking_id, {
                  courtId: rCourt.value,
                  date: rDate.value,
                  startTime: rStart.value,
                  endTime: rEnd.value
                });
                ctx.toast(`Đã đổi lịch phiên #${b.booking_id}`);
                render();
              } catch (err) {
                resErr.textContent = err.message;
                resErr.hidden = false;
              }
            }
          },
          el('div', { className: 'muted', style: 'margin-bottom:6px;font-weight:600;' }, 'Đổi lịch nhanh'),
          el('div', { className: 'form-row' }, rCourt, rDate, rStart, rEnd),
          resErr,
          el('button', { type: 'submit', className: 'btn btn-amber btn-sm', style: 'margin-top:8px;' }, 'Cập nhật lịch')
        )
      : null;

    return el(
      'section',
      { className: 'card' },
      el('div', { className: 'card-head' }, el('h2', {}, `Chi tiết phiên #${b.booking_id}`), statusBadge(b.status)),
      el('div', { className: 'summary-row' }, el('span', {}, 'Khách hàng'), el('strong', {}, `${cust?.full_name ?? `KH #${b.customer_id}`} (${cust?.customer_tier ?? 'STANDARD'})`)),
      el('div', { className: 'summary-row' }, el('span', {}, 'Sân & Khung giờ'), el('strong', {}, `${courtMap.get(b.court_id)?.court_code ?? ''} • ${b.booking_date} ${b.start_time}–${b.end_time}`)),
      el('div', { className: 'summary-row' }, el('span', {}, 'Tiền sân (sau ưu đãi)'), el('strong', {}, `${fmtMoney(b.court_fee - discount)}${discount > 0 ? ` (giảm ${fmtMoney(discount)})` : ''}`)),
      b.note ? el('div', { className: 'summary-row' }, el('span', {}, 'Ghi chú'), el('span', {}, b.note)) : null,
      el('div', { className: 'actions', style: 'margin-top:12px;' }, actionBtns),
      rescheduleForm
    );
  }

  render();
}
