import { createSeedData } from './mockData.js';

const DB_KEY = 'htql_san_cau_long_db_v1';
const SESSION_KEY = 'htql_san_cau_long_user_v1';

const copy = value => structuredClone(value);

function getStorage() {
  return typeof globalThis.localStorage !== 'undefined' ? globalThis.localStorage : null;
}

function getSessionStorage() {
  return typeof globalThis.sessionStorage !== 'undefined' ? globalThis.sessionStorage : null;
}

function loadDb() {
  const storage = getStorage();
  if (storage) {
    try {
      const raw = storage.getItem(DB_KEY);
      if (raw) return JSON.parse(raw);
    } catch {
      storage.removeItem(DB_KEY);
    }
  }
  const seed = createSeedData();
  saveDb(seed);
  return seed;
}

function saveDb(state) {
  const storage = getStorage();
  if (storage) {
    storage.setItem(DB_KEY, JSON.stringify(state));
  }
}

export const db = loadDb();

export function resetDb() {
  const fresh = createSeedData();
  for (const key of Object.keys(fresh)) {
    db[key] = fresh[key];
  }
  saveDb(db);
  return copy(db);
}

function makeRepo(table, idField) {
  return {
    getAll: () => db[table].map(copy),
    getById: id => {
      const row = db[table].find(item => item[idField] === id);
      return row ? copy(row) : undefined;
    },
    add: obj => {
      const nextId = db[table].reduce((max, item) => Math.max(max, item[idField] ?? 0), 0) + 1;
      const created = { ...copy(obj), [idField]: nextId };
      db[table].push(created);
      saveDb(db);
      return copy(created);
    },
    update: (id, patch) => {
      const idx = db[table].findIndex(item => item[idField] === id);
      if (idx < 0) return undefined;
      db[table][idx] = { ...db[table][idx], ...copy(patch), [idField]: id };
      saveDb(db);
      return copy(db[table][idx]);
    },
    remove: id => {
      const idx = db[table].findIndex(item => item[idField] === id);
      if (idx < 0) return false;
      db[table].splice(idx, 1);
      saveDb(db);
      return true;
    }
  };
}

export const userRepo = makeRepo('users', 'user_id');
export const courtRepo = makeRepo('courts', 'court_id');
export const pricingRuleRepo = makeRepo('pricingRules', 'rule_id');
export const bookingRepo = makeRepo('bookings', 'booking_id');
export const productRepo = makeRepo('products', 'product_id');
export const bookingServiceRepo = makeRepo('bookingServices', 'booking_service_id');
export const invoiceRepo = makeRepo('invoices', 'invoice_id');
export const paymentRepo = makeRepo('payments', 'payment_id');

let memoryUser = null;

export const sessionRepo = {
  get() {
    const s = getSessionStorage();
    if (!s) return copy(memoryUser);
    const raw = s.getItem(SESSION_KEY);
    return raw ? JSON.parse(raw) : null;
  },
  set(user) {
    memoryUser = copy(user);
    const s = getSessionStorage();
    if (s) s.setItem(SESSION_KEY, JSON.stringify(user));
  },
  clear() {
    memoryUser = null;
    const s = getSessionStorage();
    if (s) s.removeItem(SESSION_KEY);
  }
};
