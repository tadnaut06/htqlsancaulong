import { authService, resetDemoData } from '../application/container.js';
import { el, ROLE_LABEL } from './dom.js';
import { renderLoginView } from './views/loginView.js';
import { renderDashboardView } from './views/dashboardView.js';
import { renderCourtsPricingView } from './views/courtsPricingView.js';
import { renderBookingView } from './views/bookingView.js';
import { renderServiceBillingView } from './views/serviceBillingView.js';
import { renderReportView } from './views/reportView.js';
import { renderArchitectureDemoView } from './views/architectureDemoView.js';

const NAV_ITEMS = [
  { id: 'dashboard', group: 'TỔNG QUAN', label: 'Tổng quan & Tra cứu', roles: ['ADMIN', 'STAFF', 'CUSTOMER'] },
  { id: 'courts', group: 'DANH MỤC & GIÁ', label: 'Sân, Bảng giá & Kho', roles: ['ADMIN'] },
  { id: 'booking', group: 'VẬN HÀNH', label: 'Đặt sân & Phiên chơi', roles: ['ADMIN', 'STAFF', 'CUSTOMER'] },
  { id: 'billing', group: 'VẬN HÀNH', label: 'Dịch vụ & Thanh toán', roles: ['ADMIN', 'STAFF'] },
  { id: 'report', group: 'BÁO CÁO & KIỂM CHỨNG', label: 'Báo cáo doanh thu', roles: ['ADMIN'] },
  { id: 'demo', group: 'BÁO CÁO & KIỂM CHỨNG', label: 'Kiểm chứng kiến trúc', roles: ['ADMIN'] }
];

const VIEW_RENDERERS = {
  dashboard: renderDashboardView,
  courts: renderCourtsPricingView,
  booking: renderBookingView,
  billing: renderServiceBillingView,
  report: renderReportView,
  demo: renderArchitectureDemoView
};

const state = {
  activeView: 'dashboard',
  draftBooking: null,
  selectedBookingId: null,
  reportFilter: { from: '2026-12-07', to: '2026-12-12' },
  courtsTab: 'courts'
};

let toastTimer = null;
function showToast(message, isError = false) {
  const box = document.getElementById('toast');
  box.textContent = message;
  box.className = isError ? 'toast error' : 'toast';
  box.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    box.hidden = true;
  }, 3200);
}

const ctx = {
  state,
  toast: showToast,
  navigate(viewId, patch = {}) {
    Object.assign(state, patch);
    state.activeView = viewId;
    renderApp();
  },
  refresh() {
    renderApp();
  }
};

function renderSidebar(user) {
  const nav = document.getElementById('sidebar-nav');
  nav.replaceChildren();
  const allowed = NAV_ITEMS.filter(item => item.roles.includes(user.role));
  if (!allowed.some(item => item.id === state.activeView)) {
    state.activeView = user.role === 'CUSTOMER' ? 'booking' : 'dashboard';
  }

  let lastGroup = '';
  for (const item of allowed) {
    if (item.group !== lastGroup) {
      lastGroup = item.group;
      nav.append(el('div', { className: 'nav-group-label' }, item.group));
    }
    nav.append(
      el(
        'button',
        {
          type: 'button',
          className: `nav-item${state.activeView === item.id ? ' active' : ''}`,
          'data-view': item.id,
          onClick: () => ctx.navigate(item.id)
        },
        el('span', { className: 'nav-dot' }),
        item.label
      )
    );
  }

  const initials = user.full_name
    .split(/\s+/)
    .slice(0, 2)
    .map(w => w[0])
    .join('')
    .toUpperCase();
  document.getElementById('user-avatar').textContent = initials || 'U';
  document.getElementById('user-name').textContent = user.full_name;
  document.getElementById('user-role').textContent = ROLE_LABEL[user.role] ?? user.role;
}

function renderApp() {
  const user = authService.currentUser();
  const loginRoot = document.getElementById('login-root');
  const shell = document.getElementById('app-shell');

  if (!user) {
    shell.hidden = true;
    loginRoot.hidden = false;
    renderLoginView(loginRoot, ctx);
    return;
  }

  loginRoot.hidden = true;
  shell.hidden = false;
  renderSidebar(user);

  const root = document.getElementById('view-root');
  root.replaceChildren();
  const renderer = VIEW_RENDERERS[state.activeView] ?? renderDashboardView;
  renderer(root, ctx, user);
}

document.getElementById('btn-logout').addEventListener('click', () => {
  authService.logout();
  state.activeView = 'dashboard';
  renderApp();
});

document.getElementById('btn-reset-demo').addEventListener('click', () => {
  resetDemoData();
  state.draftBooking = null;
  state.selectedBookingId = null;
  showToast('Đã khôi phục toàn bộ dữ liệu mẫu ban đầu');
  renderApp();
});

renderApp();
