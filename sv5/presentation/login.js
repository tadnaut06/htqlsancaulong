import { authService } from '../application/container.js';

const HOME = { CUSTOMER: 'booking.html', STAFF: 'dashboard.html', ADMIN: 'dashboard.html' };

const form = document.getElementById('login-form');
const errorBox = document.getElementById('error');

form.addEventListener('submit', event => {
  event.preventDefault();
  errorBox.textContent = '';
  try {
    const user = authService.login(form.identifier.value, form.password.value);
    const page = HOME[user.role];
    if (!page) {
      authService.logout();
      throw new Error('Tài khoản không có quyền truy cập');
    }
    location.assign(page);
  } catch (error) {
    errorBox.textContent = error.message;
  }
});
// EOF presentation/login.js
