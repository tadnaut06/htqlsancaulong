import {
  authService,
  billingService,
  bookingService,
  courtService,
  inventoryService
} from '../../application/container.js';
import { el, fmtMoney, pageHeader, paymentBadge, statusBadge } from '../dom.js';

export function renderServiceBillingView(root, ctx, user) {
  if (!['ADMIN', 'STAFF'].includes(user.role)) {
    root.append(el('p', { className: 'error-box' }, 'Chỉ Nhân viên hoặc Quản trị viên mới được phép thao tác dịch vụ và thanh toán.'));
    return;
  }

  let selectedBookingId = ctx.state.selectedBookingId;

  function render() {
    root.replaceChildren();
    const courts = new Map(courtService.listCourts().map(c => [c.court_id, c]));
    const customers = new Map(authService.listCustomers().map(u => [u.user_id, u]));
    const allBookings = bookingService.listBookings().filter(b => b.status !== 'CANCELLED');

    if (!selectedBookingId || !allBookings.some(b => b.booking_id === selectedBookingId)) {
      const preferred = allBookings.find(b => b.status === 'CHECKED_IN') ?? allBookings.find(b => b.status === 'CONFIRMED') ?? allBookings[0];
      selectedBookingId = preferred?.booking_id ?? null;
    }

    root.append(
      pageHeader(
        'Đơn dịch vụ & Thanh toán',
        'Phân hệ SV4 — Bắt buộc trả đủ đồ thuê (RENTAL) trước khi tất toán FINAL; hỗ trợ thanh toán nhiều đợt'
      )
    );

    if (!selectedBookingId) {
      root.append(el('p', { className: 'empty-box' }, 'Chưa có phiên đặt sân khả dụng.'));
      return;
    }

    const bk = bookingService.getBooking(selectedBookingId);
    const cust = customers.get(bk.customer_id);
    const products = inventoryService.listProducts();
    const productMap = new Map(products.map(p => [p.product_id, p]));
    const lines = inventoryService.getServiceLines(bk.booking_id);
    const canEditService = ['CONFIRMED', 'CHECKED_IN'].includes(bk.status);

    // Tự động tính/đồng bộ số liệu hóa đơn nếu đã có hóa đơn, hoặc hiển thị tạm tính
    let invoice = billingService.getInvoiceByBooking(bk.booking_id);
    const payments = invoice ? billingService.getPaymentsByInvoice(invoice.invoice_id) : [];
    const paidSum = payments.filter(p => p.status === 'SUCCESS').reduce((s, p) => s + p.amount, 0);

    const grossCourt = bk.court_fee;
    const serviceTotal = lines.reduce((s, l) => s + l.quantity * l.unit_price, 0);
    const discountTotal = bookingService.discountForBooking(bk);
    const grandTotal = invoice ? invoice.total_amount : grossCourt + serviceTotal - discountTotal;
    const remaining = Math.max(0, grandTotal - paidSum);

    // Cột 1: Chọn phiên & Danh mục sản phẩm
    const bkSelect = el(
      'select',
      {
        id: 'sv4-booking-select',
        onChange: e => {
          selectedBookingId = Number(e.target.value);
          ctx.state.selectedBookingId = selectedBookingId;
          render();
        }
      },
      allBookings.map(b => {
        const cName = courts.get(b.court_id)?.court_code ?? `#${b.court_id}`;
        const uName = customers.get(b.customer_id)?.full_name ?? `KH #${b.customer_id}`;
        return el('option', { value: String(b.booking_id), selected: b.booking_id === bk.booking_id }, `#${b.booking_id} • ${cName} • ${b.booking_date} ${b.start_time}–${b.end_time} • ${uName} [${b.status}]`);
      })
    );

    const prodList = el(
      'div',
      { style: 'margin-top:12px;' },
      products.map(p =>
        el(
          'div',
          { className: 'summary-row' },
          el(
            'div',
            {},
            el('strong', {}, p.product_name),
            el('div', { className: 'muted' }, `${fmtMoney(p.unit_price)} / ${p.unit} • Còn ${p.stock_quantity} (${p.product_type === 'RENTAL' ? 'Cho thuê' : 'Bán'})`)
          ),
          el(
            'button',
            {
              type: 'button',
              className: 'btn btn-primary btn-sm',
              disabled: !canEditService || p.stock_quantity <= 0,
              onClick: () => {
                try {
                  inventoryService.addService(bk.booking_id, p.product_id, 1);
                  if (billingService.getInvoiceByBooking(bk.booking_id)) {
                    billingService.createInvoice(bk.booking_id);
                  }
                  ctx.toast(`Đã thêm 1 ${p.product_name} vào phiên #${bk.booking_id}`);
                  render();
                } catch (err) {
                  ctx.toast(err.message, true);
                }
              }
            },
            '+ Thêm'
          )
        )
      )
    );

    const col1 = el(
      'section',
      { className: 'card' },
      el('div', { className: 'card-head' }, el('h2', {}, 'Phiên chơi & Sản phẩm'), statusBadge(bk.status)),
      el('div', { className: 'form-group' }, el('label', { htmlFor: 'sv4-booking-select' }, 'Chọn phiên đặt sân'), bkSelect),
      el('div', { className: 'muted' }, `Khách hàng: ${cust?.full_name ?? ''} (${cust?.customer_tier ?? 'STANDARD'})`),
      !canEditService ? el('p', { className: 'muted', style: 'margin-top:6px;color:var(--amber);' }, 'Chỉ thêm/sửa dịch vụ khi phiên ở trạng thái Đã xác nhận hoặc Đang chơi.') : null,
      prodList
    );

    // Cột 2: Đơn dịch vụ & Trả vợt thuê
    const orderContent = lines.length === 0
      ? el('p', { className: 'empty-box' }, 'Phiên này chưa gọi dịch vụ.')
      : lines.map(l => {
          const prod = productMap.get(l.product_id);
          const isRental = prod?.product_type === 'RENTAL';
          const unreturned = l.quantity - l.returned_quantity;
          return el(
            'div',
            { className: 'summary-row' },
            el(
              'div',
              {},
              el('strong', {}, `${prod?.product_name ?? `SP #${l.product_id}`} × ${l.quantity}`),
              el('div', { className: 'muted' }, `${fmtMoney(l.quantity * l.unit_price)}${isRental ? ` • Đã trả: ${l.returned_quantity}/${l.quantity}` : ''}`)
            ),
            el(
              'div',
              { className: 'actions' },
              canEditService
                ? el('button', {
                    type: 'button',
                    className: 'btn btn-secondary btn-sm',
                    onClick: () => {
                      try {
                        inventoryService.updateServiceQty(l.booking_service_id, -1);
                        if (billingService.getInvoiceByBooking(bk.booking_id)) billingService.createInvoice(bk.booking_id);
                        render();
                      } catch (err) {
                        ctx.toast(err.message, true);
                      }
                    }
                  }, '−')
                : null,
              isRental && unreturned > 0
                ? el('button', {
                    type: 'button',
                    className: 'btn btn-amber btn-sm',
                    onClick: () => {
                      try {
                        inventoryService.returnRental(l.booking_service_id, 1);
                        ctx.toast(`Đã ghi nhận trả 1 ${prod.product_name}`);
                        render();
                      } catch (err) {
                        ctx.toast(err.message, true);
                      }
                    }
                  }, 'Nhận lại 1')
                : null
            )
          );
        });

    const col2 = el(
      'section',
      { className: 'card' },
      el('div', { className: 'card-head' }, el('h2', {}, 'Đơn dịch vụ & Đồ thuê')),
      orderContent
    );

    // Cột 3: Hóa đơn & Thanh toán
    const payMethod = el(
      'select',
      { id: 'sv4-method' },
      el('option', { value: 'CASH' }, 'Tiền mặt (CASH)'),
      el('option', { value: 'BANK_TRANSFER' }, 'Chuyển khoản (BANK_TRANSFER)')
    );
    const payType = el(
      'select',
      { id: 'sv4-type' },
      el('option', { value: 'FINAL', selected: bk.status === 'CHECKED_IN' }, 'Tất toán (FINAL)'),
      el('option', { value: 'DEPOSIT', selected: bk.status !== 'CHECKED_IN' }, 'Đặt cọc (DEPOSIT)')
    );
    const payAmt = el('input', {
      id: 'sv4-amount',
      type: 'number',
      min: '1000',
      step: '1000',
      value: remaining > 0 ? String(remaining) : ''
    });
    const payErr = el('p', { id: 'sv4-pay-error', className: 'error-box', hidden: true });

    const payForm = remaining > 0
      ? el(
          'form',
          {
            style: 'margin-top:12px;padding-top:12px;border-top:1px solid var(--border);',
            onSubmit: e => {
              e.preventDefault();
              payErr.hidden = true;
              try {
                const inv = billingService.createInvoice(bk.booking_id);
                billingService.recordPayment(inv.invoice_id, {
                  amount: payAmt.value,
                  method: payMethod.value,
                  type: payType.value
                });
                ctx.toast(`Đã ghi nhận thanh toán cho phiên #${bk.booking_id}`);
                render();
              } catch (err) {
                payErr.textContent = err.message;
                payErr.hidden = false;
              }
            }
          },
          el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', { htmlFor: 'sv4-method' }, 'Phương thức'), payMethod), el('div', { className: 'form-group' }, el('label', { htmlFor: 'sv4-type' }, 'Đợt thu'), payType)),
          el('div', { className: 'form-group' }, el('label', { htmlFor: 'sv4-amount' }, 'Số tiền thu (đ)'), payAmt),
          payErr,
          el(
            'div',
            { className: 'actions' },
            el('button', { type: 'submit', id: 'sv4-submit-pay', className: 'btn btn-primary btn-full' }, 'Xác nhận thanh toán')
          )
        )
      : el('p', { className: 'badge badge-green', style: 'margin-top:10px;' }, 'Hóa đơn đã thanh toán đủ');

    const paymentHistory = payments.length > 0
      ? el(
          'div',
          { style: 'margin-top:12px;padding-top:10px;border-top:1px solid var(--border);' },
          el('div', { className: 'muted', style: 'font-weight:700;margin-bottom:4px;' }, 'Lịch sử giao dịch'),
          payments.map(p =>
            el('div', { className: 'summary-row' }, el('span', {}, `${p.payment_type === 'DEPOSIT' ? 'Cọc' : 'Tất toán'} (${p.payment_method})`), el('strong', {}, fmtMoney(p.amount)))
          )
        )
      : null;

    const col3 = el(
      'section',
      { className: 'card' },
      el('div', { className: 'card-head' }, el('h2', {}, 'Hóa đơn & Thu tiền'), invoice ? paymentBadge(invoice.payment_status) : el('span', { className: 'badge badge-gray' }, 'Tạm tính')),
      el('div', { className: 'summary-row' }, el('span', {}, 'Tiền sân gốc'), el('strong', {}, fmtMoney(grossCourt))),
      el('div', { className: 'summary-row' }, el('span', {}, 'Tiền dịch vụ'), el('strong', {}, fmtMoney(serviceTotal))),
      el('div', { className: 'summary-row' }, el('span', {}, 'Chiết khấu VIP (-10%)'), el('strong', { style: 'color:var(--primary);' }, discountTotal > 0 ? `-${fmtMoney(discountTotal)}` : '0 đ')),
      el('div', { className: 'summary-row' }, el('span', {}, 'Đã thu / Đặt cọc'), el('strong', { style: 'color:var(--primary);' }, fmtMoney(paidSum))),
      el('div', { className: 'summary-row total' }, el('span', {}, 'Còn phải thu'), el('span', { id: 'sv4-remaining', style: 'color:var(--red);' }, fmtMoney(remaining))),
      payForm,
      paymentHistory
    );

    root.append(el('div', { className: 'grid-3' }, col1, col2, col3));
  }

  render();
}
