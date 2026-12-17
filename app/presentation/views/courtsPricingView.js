import { courtService, inventoryService } from '../../application/container.js';
import { el, fmtMoney, pageHeader } from '../dom.js';

export function renderCourtsPricingView(root, ctx, user) {
  if (user.role !== 'ADMIN') {
    root.append(el('p', { className: 'error-box' }, 'Chỉ Quản trị viên mới được phép truy cập mục này.'));
    return;
  }

  let activeTab = ctx.state.courtsTab ?? 'courts';
  let ruleCourtFilter = 'ALL';
  let ruleDayFilter = 'ALL';
  let editingRuleId = null;

  function render() {
    root.replaceChildren();
    root.append(
      pageHeader(
        'Quản lý Sân, Bảng giá & Sản phẩm',
        'Phân hệ SV2 — Kiểm tra trùng mã sân, bảo trì và chặn chồng lấn khung giờ giá [start_time, end_time)'
      )
    );

    root.append(
      el(
        'div',
        { className: 'tabs' },
        [
          ['courts', 'Danh mục sân'],
          ['pricing', 'Bảng giá theo khung giờ'],
          ['products', 'Sản phẩm & Nhập kho']
        ].map(([id, label]) =>
          el(
            'button',
            {
              type: 'button',
              className: `tab-btn${activeTab === id ? ' active' : ''}`,
              onClick: () => {
                activeTab = id;
                ctx.state.courtsTab = id;
                render();
              }
            },
            label
          )
        )
      )
    );

    if (activeTab === 'courts') renderCourtsTab();
    else if (activeTab === 'pricing') renderPricingTab();
    else renderProductsTab();
  }

  function renderCourtsTab() {
    const courts = courtService.listCourts();
    const codeIn = el('input', { placeholder: 'VD: S07' });
    const nameIn = el('input', { placeholder: 'VD: Sân 07 - Thảm mới' });
    const typeIn = el('select', {}, el('option', { value: 'STANDARD' }, 'Tiêu chuẩn'), el('option', { value: 'VIP' }, 'VIP'));
    const descIn = el('input', { placeholder: 'Mô tả mặt thảm, ánh sáng...' });
    const errBox = el('p', { className: 'error-box', hidden: true });

    root.append(
      el(
        'div',
        { className: 'grid-2' },
        el(
          'section',
          { className: 'card' },
          el('div', { className: 'card-head' }, el('h2', {}, `Danh mục sân (${courts.length} sân)`)),
          el(
            'table',
            { className: 'table' },
            el('thead', {}, el('tr', {}, el('th', {}, 'Mã'), el('th', {}, 'Tên sân'), el('th', {}, 'Loại'), el('th', {}, 'Trạng thái'), el('th', {}, 'Thao tác'))),
            el(
              'tbody',
              {},
              courts.map(c =>
                el(
                  'tr',
                  {},
                  el('td', {}, el('strong', {}, c.court_code)),
                  el('td', {}, c.court_name),
                  el('td', {}, c.court_type),
                  el('td', {}, el('span', { className: `badge ${c.status === 'ACTIVE' ? 'badge-green' : 'badge-gray'}` }, c.status === 'ACTIVE' ? 'Hoạt động' : 'Bảo trì')),
                  el(
                    'td',
                    {},
                    el(
                      'button',
                      {
                        type: 'button',
                        className: `btn btn-sm ${c.status === 'ACTIVE' ? 'btn-amber' : 'btn-primary'}`,
                        onClick: () => {
                          courtService.toggleMaintenance(c.court_id);
                          ctx.toast(`Đã đổi trạng thái ${c.court_code}`);
                          render();
                        }
                      },
                      c.status === 'ACTIVE' ? 'Khóa bảo trì' : 'Mở lại'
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
          el('div', { className: 'card-head' }, el('h2', {}, 'Thêm sân mới')),
          el(
            'form',
            {
              onSubmit: e => {
                e.preventDefault();
                errBox.hidden = true;
                try {
                  courtService.saveCourt({
                    court_code: codeIn.value,
                    court_name: nameIn.value,
                    court_type: typeIn.value,
                    description: descIn.value
                  });
                  ctx.toast('Đã thêm sân mới kèm bảng giá mặc định');
                  render();
                } catch (err) {
                  errBox.textContent = err.message;
                  errBox.hidden = false;
                }
              }
            },
            el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', {}, 'Mã sân'), codeIn), el('div', { className: 'form-group' }, el('label', {}, 'Loại sân'), typeIn)),
            el('div', { className: 'form-group' }, el('label', {}, 'Tên sân'), nameIn),
            el('div', { className: 'form-group' }, el('label', {}, 'Mô tả'), descIn),
            errBox,
            el('button', { type: 'submit', className: 'btn btn-primary' }, 'Lưu sân mới')
          )
        )
      )
    );
  }

  function renderPricingTab() {
    const courts = courtService.listCourts();
    const courtMap = new Map(courts.map(c => [c.court_id, c]));
    const rules = courtService.listPricingRules({ courtId: ruleCourtFilter, dayType: ruleDayFilter });

    const editRule = editingRuleId ? rules.find(r => r.rule_id === editingRuleId) : null;
    const fCourt = el('select', {}, courts.map(c => el('option', { value: c.court_id, selected: editRule?.court_id === c.court_id }, `${c.court_code} – ${c.court_name}`)));
    const fDay = el('select', {}, el('option', { value: 'WEEKDAY', selected: editRule?.day_type === 'WEEKDAY' }, 'Ngày thường (T2–T6)'), el('option', { value: 'WEEKEND', selected: editRule?.day_type === 'WEEKEND' }, 'Cuối tuần (T7–CN)'));
    const fStart = el('input', { type: 'time', value: editRule?.start_time ?? '17:00' });
    const fEnd = el('input', { type: 'time', value: editRule?.end_time ?? '22:00' });
    const fPrice = el('input', { type: 'number', min: '0', step: '5000', value: editRule?.price_per_hour ?? 100000 });
    const errBox = el('p', { className: 'error-box', hidden: true });

    const filterCourtSel = el(
      'select',
      { value: ruleCourtFilter, onChange: e => { ruleCourtFilter = e.target.value; render(); } },
      el('option', { value: 'ALL' }, 'Tất cả sân'),
      courts.map(c => el('option', { value: String(c.court_id) }, c.court_code))
    );
    const filterDaySel = el(
      'select',
      { value: ruleDayFilter, onChange: e => { ruleDayFilter = e.target.value; render(); } },
      el('option', { value: 'ALL' }, 'Tất cả loại ngày'),
      el('option', { value: 'WEEKDAY' }, 'Ngày thường'),
      el('option', { value: 'WEEKEND' }, 'Cuối tuần')
    );

    root.append(
      el(
        'div',
        { className: 'grid-2' },
        el(
          'section',
          { className: 'card' },
          el('div', { className: 'card-head' }, el('h2', {}, 'Danh sách quy tắc giá'), el('div', { className: 'actions' }, filterCourtSel, filterDaySel)),
          el(
            'table',
            { className: 'table' },
            el('thead', {}, el('tr', {}, el('th', {}, 'Sân'), el('th', {}, 'Ngày'), el('th', {}, 'Khung giờ'), el('th', { className: 'num' }, 'Đơn giá/h'), el('th', {}, 'Hiệu lực'), el('th', {}, ''))),
            el(
              'tbody',
              {},
              rules.map(r =>
                el(
                  'tr',
                  {},
                  el('td', {}, courtMap.get(r.court_id)?.court_code ?? `#${r.court_id}`),
                  el('td', {}, r.day_type === 'WEEKDAY' ? 'Thường' : 'Cuối tuần'),
                  el('td', {}, `${r.start_time} – ${r.end_time}`),
                  el('td', { className: 'num' }, fmtMoney(r.price_per_hour)),
                  el('td', {}, el('span', { className: `badge ${r.is_active ? 'badge-green' : 'badge-gray'}` }, r.is_active ? 'Áp dụng' : 'Ngưng')),
                  el(
                    'td',
                    { className: 'actions' },
                    el('button', { type: 'button', className: 'btn btn-secondary btn-sm', onClick: () => { editingRuleId = r.rule_id; render(); } }, 'Sửa'),
                    el('button', {
                      type: 'button',
                      className: 'btn btn-amber btn-sm',
                      onClick: () => {
                        try {
                          courtService.togglePricingRule(r.rule_id);
                          ctx.toast('Đã cập nhật trạng thái quy tắc giá');
                          render();
                        } catch (err) {
                          ctx.toast(err.message, true);
                        }
                      }
                    }, r.is_active ? 'Tắt' : 'Bật')
                  )
                )
              )
            )
          )
        ),
        el(
          'section',
          { className: 'card' },
          el('div', { className: 'card-head' }, el('h2', {}, editRule ? `Sửa quy tắc #${editRule.rule_id}` : 'Thêm quy tắc giá (kiểm tra chống trùng)')),
          el(
            'form',
            {
              onSubmit: e => {
                e.preventDefault();
                errBox.hidden = true;
                try {
                  courtService.savePricingRule({
                    ruleId: editingRuleId,
                    court_id: fCourt.value,
                    day_type: fDay.value,
                    start_time: fStart.value,
                    end_time: fEnd.value,
                    price_per_hour: fPrice.value,
                    is_active: true
                  });
                  editingRuleId = null;
                  ctx.toast('Đã lưu quy tắc giá');
                  render();
                } catch (err) {
                  errBox.textContent = err.message;
                  errBox.hidden = false;
                }
              }
            },
            el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', {}, 'Sân'), fCourt), el('div', { className: 'form-group' }, el('label', {}, 'Loại ngày'), fDay)),
            el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', {}, 'Từ giờ'), fStart), el('div', { className: 'form-group' }, el('label', {}, 'Đến giờ'), fEnd)),
            el('div', { className: 'form-group' }, el('label', {}, 'Đơn giá / giờ (đ)'), fPrice),
            errBox,
            el(
              'div',
              { className: 'actions' },
              el('button', { type: 'submit', className: 'btn btn-primary' }, 'Lưu quy tắc giá'),
              editRule ? el('button', { type: 'button', className: 'btn btn-secondary', onClick: () => { editingRuleId = null; render(); } }, 'Hủy sửa') : null
            )
          )
        )
      )
    );
  }

  function renderProductsTab() {
    const products = inventoryService.listProducts({ includeInactive: true });
    const pName = el('input', { placeholder: 'VD: Băng cuốn cán vợt' });
    const pType = el('select', {}, el('option', { value: 'CONSUMABLE' }, 'Hàng tiêu hao (CONSUMABLE)'), el('option', { value: 'RENTAL' }, 'Đồ cho thuê (RENTAL)'));
    const pUnit = el('input', { placeholder: 'Chai / Ống / Cây / Cái' });
    const pPrice = el('input', { type: 'number', min: '0', step: '1000', value: '25000' });
    const pStock = el('input', { type: 'number', min: '0', step: '1', value: '20' });
    const errBox = el('p', { className: 'error-box', hidden: true });

    root.append(
      el(
        'div',
        { className: 'grid-2' },
        el(
          'section',
          { className: 'card' },
          el('div', { className: 'card-head' }, el('h2', {}, 'Danh mục sản phẩm & Tồn kho')),
          el(
            'table',
            { className: 'table' },
            el('thead', {}, el('tr', {}, el('th', {}, 'Tên sản phẩm'), el('th', {}, 'Loại'), el('th', { className: 'num' }, 'Đơn giá'), el('th', { className: 'num' }, 'Tồn kho'), el('th', {}, 'Nhập kho'))),
            el(
              'tbody',
              {},
              products.map(p =>
                el(
                  'tr',
                  {},
                  el('td', {}, p.product_name),
                  el('td', {}, el('span', { className: `badge ${p.product_type === 'RENTAL' ? 'badge-blue' : 'badge-green'}` }, p.product_type)),
                  el('td', { className: 'num' }, fmtMoney(p.unit_price)),
                  el('td', { className: 'num' }, `${p.stock_quantity} ${p.unit}`),
                  el(
                    'td',
                    {},
                    el(
                      'button',
                      {
                        type: 'button',
                        className: 'btn btn-secondary btn-sm',
                        onClick: () => {
                          inventoryService.restock(p.product_id, 10);
                          ctx.toast(`Đã nhập thêm 10 ${p.unit} ${p.product_name}`);
                          render();
                        }
                      },
                      '+10'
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
          el('div', { className: 'card-head' }, el('h2', {}, 'Thêm sản phẩm mới')),
          el(
            'form',
            {
              onSubmit: e => {
                e.preventDefault();
                errBox.hidden = true;
                try {
                  inventoryService.addProduct({
                    product_name: pName.value,
                    product_type: pType.value,
                    unit: pUnit.value,
                    unit_price: pPrice.value,
                    stock_quantity: pStock.value
                  });
                  ctx.toast('Đã thêm sản phẩm mới');
                  render();
                } catch (err) {
                  errBox.textContent = err.message;
                  errBox.hidden = false;
                }
              }
            },
            el('div', { className: 'form-group' }, el('label', {}, 'Tên sản phẩm'), pName),
            el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', {}, 'Loại'), pType), el('div', { className: 'form-group' }, el('label', {}, 'Đơn vị tính'), pUnit)),
            el('div', { className: 'form-row' }, el('div', { className: 'form-group' }, el('label', {}, 'Đơn giá (đ)'), pPrice), el('div', { className: 'form-group' }, el('label', {}, 'Tồn kho ban đầu'), pStock)),
            errBox,
            el('button', { type: 'submit', className: 'btn btn-primary' }, 'Thêm sản phẩm')
          )
        )
      )
    );
  }

  render();
}
