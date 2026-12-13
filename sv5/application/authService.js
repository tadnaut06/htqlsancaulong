export class AuthService {
  #repos;

  constructor({ repos }) {
    this.#repos = repos;
  }

  // identifier: email hoặc số điện thoại (email được phép rỗng nên không đăng nhập chỉ bằng email)
  login(identifier, password) {
    const id = String(identifier ?? '').trim();
    const pass = String(password ?? '');
    if (!id || !pass) throw new Error('Vui lòng nhập email hoặc số điện thoại và mật khẩu');

    const email = id.toLowerCase();
    const phone = id.replace(/\s+/g, '');
    const user = this.#repos.userRepo.getAll().find(u =>
      (u.email && u.email.toLowerCase() === email) || u.phone === phone);

    // Bản demo: mật khẩu giả dạng 'demo$<mật khẩu>'. Bản thật băm và kiểm tra ở máy chủ.
    if (!user || user.password_hash !== `demo$${pass}`) {
      throw new Error('Email, số điện thoại hoặc mật khẩu không đúng');
    }
    if (!user.is_active) throw new Error('Tài khoản đã bị khóa');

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
}
// EOF application/authService.js
