export class AuthService {
  #repos;

  constructor({ repos }) {
    this.#repos = repos;
  }

  login(identifier, password) {
    const id = String(identifier ?? '').trim();
    const pass = String(password ?? '');
    if (!id || !pass) {
      throw new Error('Vui lòng nhập email hoặc số điện thoại và mật khẩu');
    }

    const email = id.toLowerCase();
    const phone = id.replace(/\s+/g, '');
    const user = this.#repos.userRepo
      .getAll()
      .find(u => (u.email && u.email.toLowerCase() === email) || u.phone === phone);

    if (!user || user.password_hash !== `demo$${pass}`) {
      throw new Error('Email, số điện thoại hoặc mật khẩu không đúng');
    }
    if (!user.is_active) {
      throw new Error('Tài khoản đã bị khóa');
    }

    const { password_hash, ...safeUser } = user;
    this.#repos.sessionRepo.set(safeUser);
    return safeUser;
  }

  logout() {
    this.#repos.sessionRepo.clear();
  }

  currentUser() {
    return this.#repos.sessionRepo.get() ?? null;
  }

  listCustomers() {
    return this.#repos.userRepo
      .getAll()
      .filter(u => u.role === 'CUSTOMER' && u.is_active)
      .map(({ password_hash, ...safe }) => safe);
  }

  findOrCreateCustomer({ fullName, phone }) {
    const cleanPhone = String(phone ?? '').replace(/\s+/g, '');
    const cleanName = String(fullName ?? '').trim();
    if (!cleanPhone) throw new Error('Vui lòng nhập số điện thoại khách hàng');

    const existing = this.#repos.userRepo.getAll().find(u => u.phone === cleanPhone);
    if (existing) {
      if (existing.role !== 'CUSTOMER') {
        throw new Error('Số điện thoại này thuộc tài khoản nhân sự');
      }
      const { password_hash, ...safe } = existing;
      return safe;
    }

    if (!cleanName) throw new Error('Khách mới chưa có hồ sơ, vui lòng nhập họ tên');
    const created = this.#repos.userRepo.add({
      full_name: cleanName,
      phone: cleanPhone,
      email: null,
      password_hash: 'demo$123456',
      role: 'CUSTOMER',
      customer_tier: 'STANDARD',
      is_active: true,
      created_at: new Date().toISOString().slice(0, 16)
    });
    const { password_hash, ...safe } = created;
    return safe;
  }
}
