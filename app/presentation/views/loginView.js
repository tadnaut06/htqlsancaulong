import { authService } from '../../application/container.js';
import { el } from '../dom.js';

const DEMO_ACCOUNTS = [
  { label: 'Quản trị (ADMIN)', identifier: 'admin@demo.vn' },
  { label: 'Nhân viên (STAFF)', identifier: 'staff@demo.vn' },
  { label: 'Khách thường', identifier: 'khach@demo.vn' },
  { label: 'Khách VIP (-10%)', identifier: 'vip@demo.vn' }
];

export function renderLoginView(root, ctx) {
  root.replaceChildren();

  const idInput = el('input', {
    id: 'login-identifier',
    type: 'text',
    autocomplete: 'username',
    value: 'admin@demo.vn'
  });
  const passInput = el('input', {
    id: 'login-password',
    type: 'password',
    autocomplete: 'current-password',
    value: '123456'
  });
  const errorBox = el('p', { id: 'login-error', className: 'error-box', hidden: true, role: 'alert' });

  const form = el(
    'form',
    {
      onSubmit: event => {
        event.preventDefault();
        errorBox.hidden = true;
        try {
          const user = authService.login(idInput.value, passInput.value);
          ctx.navigate(user.role === 'CUSTOMER' ? 'booking' : 'dashboard');
        } catch (err) {
          errorBox.textContent = err.message;
          errorBox.hidden = false;
        }
      }
    },
    el('div', { className: 'form-group' }, el('label', { htmlFor: 'login-identifier' }, 'Email hoặc số điện thoại'), idInput),
    el('div', { className: 'form-group' }, el('label', { htmlFor: 'login-password' }, 'Mật khẩu'), passInput),
    errorBox,
    el('button', { type: 'submit', className: 'btn btn-primary btn-full' }, 'Đăng nhập')
  );

  const pills = el(
    'div',
    { className: 'demo-pills' },
    DEMO_ACCOUNTS.map(acc =>
      el(
        'button',
        {
          type: 'button',
          className: 'demo-pill',
          onClick: () => {
            idInput.value = acc.identifier;
            passInput.value = '123456';
            errorBox.hidden = true;
          }
        },
        acc.label
      )
    )
  );

  root.append(
    el(
      'main',
      { className: 'login-box' },
      el('h1', {}, 'Đăng nhập Cầu Lông Pro'),
      el('p', { className: 'subtitle', style: 'margin-bottom:16px;' }, 'Hệ thống quản lý đặt sân & dịch vụ hợp nhất'),
      form,
      el(
        'div',
        { style: 'margin-top:16px;padding-top:12px;border-top:1px solid var(--border);' },
        el('p', { className: 'muted' }, 'Tài khoản demo (mật khẩu chung: 123456 — bấm để điền nhanh):'),
        pills
      )
    )
  );
}
