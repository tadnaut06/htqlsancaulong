export function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [key, val] of Object.entries(attrs ?? {})) {
    if (val == null || val === false) continue;
    if (key === 'className') node.className = val;
    else if (key === 'hidden') node.hidden = Boolean(val);
    else if (key.startsWith('on') && typeof val === 'function') {
      node.addEventListener(key.slice(2).toLowerCase(), val);
    } else if (key in node && key !== 'list') {
      node[key] = val;
    } else {
      node.setAttribute(key, String(val));
    }
  }
  for (const child of children.flat()) {
    if (child == null || child === false) continue;
    node.append(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
  }
  return node;
}

export const fmtMoney = n => `${new Intl.NumberFormat('vi-VN').format(Math.round(Number(n) || 0))} đ`;

export const fmtNum = n => new Intl.NumberFormat('vi-VN').format(Number(n) || 0);

export const ROLE_LABEL = {
  ADMIN: 'Quản trị viên',
  STAFF: 'Nhân viên quầy',
  CUSTOMER: 'Khách hàng'
};

export const STATUS_BADGE = {
  PENDING: { label: 'Chờ xác nhận', cls: 'badge-amber' },
  CONFIRMED: { label: 'Đã xác nhận', cls: 'badge-green' },
  CHECKED_IN: { label: 'Đang chơi', cls: 'badge-blue' },
  COMPLETED: { label: 'Đã hoàn thành', cls: 'badge-gray' },
  CANCELLED: { label: 'Đã hủy', cls: 'badge-red' }
};

export const PAYMENT_STATUS_BADGE = {
  UNPAID: { label: 'Chưa thanh toán', cls: 'badge-red' },
  PARTIAL: { label: 'Thanh toán một phần', cls: 'badge-amber' },
  PAID: { label: 'Đã thanh toán', cls: 'badge-green' }
};

export function statusBadge(status) {
  const info = STATUS_BADGE[status] ?? { label: status, cls: 'badge-gray' };
  return el('span', { className: `badge ${info.cls}` }, info.label);
}

export function paymentBadge(status) {
  const info = PAYMENT_STATUS_BADGE[status] ?? { label: status, cls: 'badge-gray' };
  return el('span', { className: `badge ${info.cls}` }, info.label);
}

export function pageHeader(title, subtitle, ...actions) {
  return el(
    'header',
    { className: 'page-header' },
    el('div', {}, el('h1', {}, title), subtitle ? el('p', { className: 'subtitle' }, subtitle) : null),
    actions.length ? el('div', { className: 'actions' }, actions) : null
  );
}
