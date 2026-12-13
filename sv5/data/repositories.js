import { db } from './mockData.js';

// Mọi hàm trả bản sao: muốn đổi dữ liệu phải gọi add hoặc update.
function makeRepo(rows, idField) {
  const copy = row => row && { ...row };
  const find = id => rows.find(row => row[idField] === id);
  return {
    getAll: () => rows.map(copy),
    getById: id => copy(find(id)),
    add(obj) {
      const id = rows.reduce((max, row) => Math.max(max, row[idField]), 0) + 1;
      const row = { ...obj, [idField]: id };
      rows.push(row);
      return copy(row);
    },
    update(id, patch) {
      const row = find(id);
      if (!row) throw new Error('Không tìm thấy dữ liệu');
      Object.assign(row, patch);
      return copy(row);
    }
  };
}

export const userRepo = makeRepo(db.users, 'user_id');
export const courtRepo = makeRepo(db.courts, 'court_id');
export const pricingRuleRepo = makeRepo(db.pricingRules, 'rule_id');
export const bookingRepo = makeRepo(db.bookings, 'booking_id');
export const productRepo = makeRepo(db.products, 'product_id');
export const bookingServiceRepo = makeRepo(db.bookingServices, 'booking_service_id');
export const invoiceRepo = makeRepo(db.invoices, 'invoice_id');
export const paymentRepo = makeRepo(db.payments, 'payment_id');

const SESSION_KEY = 'sv5.user';
export const sessionRepo = {
  get: () => JSON.parse(sessionStorage.getItem(SESSION_KEY)),
  set: user => sessionStorage.setItem(SESSION_KEY, JSON.stringify(user)),
  clear: () => sessionStorage.removeItem(SESSION_KEY)
};
// EOF data/repositories.js
