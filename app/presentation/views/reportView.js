import { billingService } from '../../application/container.js';
import { el, fmtMoney, fmtNum, pageHeader } from '../dom.js';

const dayLabel = date => `${date.slice(8, 10)}/${date.slice(5, 7)}`;

export function renderReportView(root, ctx, user) {
  if (user.role !== 'ADMIN') {
    root.append(el('p', { id: 'report-denied', className: 'error-box', role: 'alert' }, 'Bạn không có quyền xem báo cáo doanh thu'));
    return;
  }

  let { from, to } = ctx.state.reportFilter;

  function render() {
    root.replaceChildren();
    root.append(
      pageHeader(
        'Báo cáo doanh thu & Hiệu suất sân',
        'Phân hệ SV5 — Tổng hợp hóa đơn Đã thanh toán (PAID) theo ngày giao dịch thành công muộn nhất'
      )
    );

    const fromIn = el('input', { id: 'rep-from', type: 'date', value: from, required: true });
    const toIn = el('input', { id: 'rep-to', type: 'date', value: to, required: true });
    const errBox = el('p', { id: 'rep-error', className: 'error-box', hidden: true, role: 'alert' });
    const resultBox = el('div', { id: 'rep-results' });

    function loadReport() {
      errBox.hidden = true;
      resultBox.replaceChildren();
      try {
        from = fromIn.value;
        to = toIn.value;
        ctx.state.reportFilter = { from, to };
        const r = billingService.getRevenueReport(from, to);

        resultBox.append(
          el(
            'div',
            { className: 'kpi-grid' },
            el('div', { className: 'kpi-card' }, el('div', { className: 'kpi-label' }, 'Thực thu (sau giảm giá)'), el('div', { id: 'rep-total', className: 'kpi-value' }, fmtMoney(r.total)), el('div', { className: 'kpi-sub' }, `${fmtNum(r.bookingCount)} hóa đơn đã tất toán`)),
            el('div', { className: 'kpi-card navy' }, el('div', { className: 'kpi-label' }, 'Tiền sân gốc'), el('div', { id: 'rep-court', className: 'kpi-value' }, fmtMoney(r.courtTotal)), el('div', { className: 'kpi-sub' }, 'Trước ưu đãi VIP')),
            el('div', { className: 'kpi-card blue' }, el('div', { className: 'kpi-label' }, 'Tiền dịch vụ'), el('div', { id: 'rep-service', className: 'kpi-value' }, fmtMoney(r.serviceTotal)), el('div', { className: 'kpi-sub' }, 'Nước, cầu & thuê đồ')),
            el('div', { className: 'kpi-card amber' }, el('div', { className: 'kpi-label' }, 'Chiết khấu VIP (-10%)'), el('div', { id: 'rep-discount', className: 'kpi-value' }, fmtMoney(r.discountTotal)), el('div', { className: 'kpi-sub' }, 'Ghi nhận trên Invoices'))
          )
        );

        if (r.bookingCount === 0) {
          resultBox.append(el('p', { id: 'rep-empty', className: 'empty-box' }, 'Không có doanh thu trong khoảng ngày này.'));
          return;
        }

        const maxDay = Math.max(...r.byDay.map(d => d.total), 0);
        const chart = el(
          'div',
          { id: 'rep-chart', className: 'chart' },
          r.byDay.map(d =>
            el(
              'div',
              { className: 'bar', style: `height:${maxDay > 0 ? Math.max((d.total / maxDay) * 100, 4) : 4}%` },
              el('em', {}, fmtNum(d.total)),
              el('span', {}, dayLabel(d.date))
            )
          )
        );

        const courtTable = el(
          'table',
          { className: 'table' },
          el('thead', {}, el('tr', {}, el('th', {}, 'Sân'), el('th', { className: 'num' }, 'Số lượt'), el('th', { className: 'num' }, 'Doanh thu'))),
          el(
            'tbody',
            { id: 'rep-court-rows' },
            r.byCourt.map(c => el('tr', {}, el('td', {}, c.courtName), el('td', { className: 'num' }, fmtNum(c.count)), el('td', { className: 'num' }, fmtMoney(c.total))))
          )
        );

        resultBox.append(
          el(
            'div',
            { className: 'grid-2' },
            el('section', { className: 'card' }, el('div', { className: 'card-head' }, el('h2', {}, 'Doanh thu theo ngày')), chart),
            el('section', { className: 'card' }, el('div', { className: 'card-head' }, el('h2', {}, 'Doanh thu theo sân')), courtTable)
          )
        );
      } catch (err) {
        errBox.textContent = err.message;
        errBox.hidden = false;
      }
    }

    root.append(
      el(
        'section',
        { className: 'card' },
        el('div', { className: 'card-head' }, el('h2', {}, 'Lọc khoảng thời gian')),
        el(
          'form',
          {
            id: 'rep-filter-form',
            className: 'filter-bar',
            onSubmit: e => {
              e.preventDefault();
              loadReport();
            }
          },
          el('div', {}, el('label', { className: 'muted', htmlFor: 'rep-from' }, 'Từ ngày'), fromIn),
          el('div', {}, el('label', { className: 'muted', htmlFor: 'rep-to' }, 'Đến ngày'), toIn),
          el('button', { type: 'submit', className: 'btn btn-primary' }, 'Xem báo cáo')
        ),
        errBox
      ),
      resultBox
    );

    loadReport();
  }

  render();
}
