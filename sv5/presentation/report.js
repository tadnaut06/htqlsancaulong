import { authService, billingService } from '../application/container.js';

const $ = id => document.getElementById(id);
const number = n => new Intl.NumberFormat('vi-VN').format(n);
const money = n => `${number(n)} đ`;
const dayLabel = date => `${date.slice(8, 10)}/${date.slice(5, 7)}`;
const ROLE_LABEL = { CUSTOMER: 'Khách hàng', STAFF: 'Nhân viên', ADMIN: 'Quản trị viên' };

function cell(text, className) {
  const td = document.createElement('td');
  td.textContent = text;
  if (className) td.className = className;
  return td;
}

function renderChart(byDay) {
  const chart = $('chart');
  chart.replaceChildren();
  const max = Math.max(...byDay.map(d => d.total), 0);
  for (const day of byDay) {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.height = `${max > 0 ? Math.max((day.total / max) * 100, 4) : 4}%`;
    const value = document.createElement('em');
    value.textContent = number(day.total);
    const label = document.createElement('span');
    label.textContent = dayLabel(day.date);
    bar.append(value, label);
    chart.append(bar);
  }
}

function renderCourts(byCourt) {
  $('court-rows').replaceChildren(...byCourt.map(c => {
    const tr = document.createElement('tr');
    tr.append(cell(c.courtName), cell(number(c.count), 'num'), cell(money(c.total), 'num'));
    return tr;
  }));
}

function render(report) {
  $('stat-total').textContent = money(report.total);
  $('stat-court').textContent = money(report.courtTotal);
  $('stat-service').textContent = money(report.serviceTotal);
  $('stat-count').textContent = number(report.bookingCount);
  const empty = report.bookingCount === 0;
  $('empty').hidden = !empty;
  $('chart-card').hidden = empty;
  $('court-card').hidden = empty;
  if (!empty) {
    renderChart(report.byDay);
    renderCourts(report.byCourt);
  }
}

function load() {
  const error = $('error');
  error.hidden = true;
  try {
    render(billingService.getRevenueReport($('from').value, $('to').value));
    $('results').hidden = false;
  } catch (e) {
    error.textContent = e.message;
    error.hidden = false;
    $('results').hidden = true;
  }
}

function start(user) {
  $('user').textContent = `${user.full_name} (${ROLE_LABEL[user.role] ?? user.role})`;
  $('logout').addEventListener('click', () => {
    authService.logout();
    location.href = 'login.html';
  });
  if (user.role !== 'ADMIN') {
    $('denied').hidden = false;
    return;
  }
  $('content').hidden = false;
  $('filter').addEventListener('submit', event => {
    event.preventDefault();
    load();
  });
  load();
}

const user = authService.currentUser();
if (user) start(user);
else location.replace('login.html');
// EOF presentation/report.js
