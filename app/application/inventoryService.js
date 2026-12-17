import { BookingStatus } from '../domain/bookingStatus.js';
import { IInventoryService } from './interfaces.js';

const toQty = value => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new Error('Số lượng phải là số nguyên dương');
  return n;
};

const pad = n => String(n).padStart(2, '0');
const nowStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};

export class InventoryService extends IInventoryService {
  #repos;
  #bookingService;

  constructor({ repos, bookingService }) {
    super();
    this.#repos = repos;
    this.#bookingService = bookingService;
  }

  listProducts({ includeInactive = false } = {}) {
    return this.#repos.productRepo
      .getAll()
      .filter(p => includeInactive || p.is_active)
      .sort((a, b) => a.product_id - b.product_id);
  }

  addProduct({ product_name, product_type, unit, unit_price, stock_quantity }) {
    const name = String(product_name ?? '').trim();
    const u = String(unit ?? '').trim();
    if (!name || !u) throw new Error('Vui lòng nhập tên sản phẩm và đơn vị tính');
    if (!['CONSUMABLE', 'RENTAL'].includes(product_type)) throw new Error('Loại sản phẩm không hợp lệ');
    const price = Number(unit_price);
    const stock = Number(stock_quantity);
    if (!Number.isFinite(price) || price < 0) throw new Error('Đơn giá phải không âm');
    if (!Number.isInteger(stock) || stock < 0) throw new Error('Tồn kho ban đầu phải là số nguyên không âm');

    const dup = this.#repos.productRepo.getAll().find(p => p.product_name.toLowerCase() === name.toLowerCase());
    if (dup) throw new Error('Tên sản phẩm đã tồn tại');

    return this.#repos.productRepo.add({
      product_name: name,
      product_type,
      unit: u,
      unit_price: price,
      stock_quantity: stock,
      is_active: true
    });
  }

  restock(productId, qty) {
    const amount = toQty(qty);
    return this.releaseStock(productId, amount);
  }

  // Cho phép gọi/giữ trước dịch vụ ở CONFIRMED và CHECKED_IN
  addService(bookingId, productId, quantity) {
    const qty = toQty(quantity);
    const booking = this.#bookingService.getBooking(bookingId);
    if (![BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN].includes(booking.status)) {
      throw new Error('Chỉ gọi dịch vụ được khi đặt sân đã xác nhận hoặc đang chơi');
    }

    const product = this.#product(productId);
    if (!product.is_active) throw new Error('Sản phẩm đã ngừng bán');

    this.reserveStock(product.product_id, qty);
    try {
      return this.#repos.bookingServiceRepo.add({
        booking_id: booking.booking_id,
        product_id: product.product_id,
        quantity: qty,
        returned_quantity: 0,
        unit_price: product.unit_price,
        created_at: nowStamp()
      });
    } catch (error) {
      this.releaseStock(product.product_id, qty);
      throw error;
    }
  }

  updateServiceQty(bookingServiceId, delta) {
    const line = this.#repos.bookingServiceRepo.getById(Number(bookingServiceId));
    if (!line) throw new Error('Không tìm thấy dòng dịch vụ');
    const booking = this.#bookingService.getBooking(line.booking_id);
    if (![BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN].includes(booking.status)) {
      throw new Error('Không thể sửa dịch vụ ở trạng thái hiện tại');
    }
    const nextQty = line.quantity + Number(delta);
    if (nextQty <= 0) return this.removeService(line.booking_service_id);
    if (nextQty < line.returned_quantity) {
      throw new Error('Không thể giảm xuống thấp hơn số đồ thuê đã trả');
    }

    if (delta > 0) this.reserveStock(line.product_id, delta);
    else if (delta < 0) this.releaseStock(line.product_id, Math.abs(delta));

    return this.#repos.bookingServiceRepo.update(line.booking_service_id, { quantity: nextQty });
  }

  removeService(bookingServiceId) {
    const line = this.#repos.bookingServiceRepo.getById(Number(bookingServiceId));
    if (!line) throw new Error('Không tìm thấy dòng dịch vụ');
    const booking = this.#bookingService.getBooking(line.booking_id);
    if (![BookingStatus.CONFIRMED, BookingStatus.CHECKED_IN].includes(booking.status)) {
      throw new Error('Không thể xóa dịch vụ ở trạng thái hiện tại');
    }
    if (line.returned_quantity > 0) {
      throw new Error('Món đã ghi nhận trả đồ thuê, không thể xóa dòng');
    }
    this.releaseStock(line.product_id, line.quantity);
    this.#repos.bookingServiceRepo.remove(line.booking_service_id);
    return true;
  }

  reserveStock(productId, qty) {
    const amount = toQty(qty);
    const product = this.#product(productId);
    if (product.stock_quantity < amount) {
      throw new Error(`Không đủ hàng trong kho (còn ${product.stock_quantity})`);
    }
    return this.#repos.productRepo.update(product.product_id, {
      stock_quantity: product.stock_quantity - amount
    }).stock_quantity;
  }

  releaseStock(productId, qty) {
    const amount = toQty(qty);
    const product = this.#product(productId);
    return this.#repos.productRepo.update(product.product_id, {
      stock_quantity: product.stock_quantity + amount
    }).stock_quantity;
  }

  getServiceLines(bookingId) {
    const booking = this.#bookingService.getBooking(bookingId);
    return this.#linesOf(booking.booking_id);
  }

  getUnreturnedRentals(bookingId) {
    return this.getServiceLines(bookingId).filter(line => {
      const product = this.#product(line.product_id);
      return product.product_type === 'RENTAL' && line.quantity - line.returned_quantity > 0;
    });
  }

  getStock(productId) {
    return this.#product(productId).stock_quantity;
  }

  returnRental(bookingServiceId, quantity) {
    const qty = toQty(quantity);
    const line = this.#repos.bookingServiceRepo.getById(Number(bookingServiceId));
    if (!line) throw new Error('Không tìm thấy dòng dịch vụ');
    const product = this.#product(line.product_id);
    if (product.product_type !== 'RENTAL') throw new Error('Chỉ trả được sản phẩm thuê');
    if (this.#bookingService.getBooking(line.booking_id).status === BookingStatus.CANCELLED) {
      throw new Error('Đặt sân đã hủy, hàng đã được trả kho');
    }
    const remaining = line.quantity - line.returned_quantity;
    if (qty > remaining) throw new Error(`Số lượng trả vượt quá số chưa trả (còn ${remaining})`);

    const updated = this.#repos.bookingServiceRepo.update(line.booking_service_id, {
      returned_quantity: line.returned_quantity + qty
    });
    this.releaseStock(line.product_id, qty);
    return updated;
  }

  // Observer: khi booking chuyển sang CANCELLED thì tự động hoàn kho phần chưa trả
  onStatusChanged({ booking, from, to } = {}) {
    if (to !== BookingStatus.CANCELLED || from === BookingStatus.CANCELLED || !booking) return;
    for (const line of this.#linesOf(booking.booking_id)) {
      const remaining = line.quantity - line.returned_quantity;
      if (remaining > 0) this.releaseStock(line.product_id, remaining);
    }
  }

  #product(productId) {
    const product = this.#repos.productRepo.getById(Number(productId));
    if (!product) throw new Error('Không tìm thấy sản phẩm');
    return product;
  }

  #linesOf(bookingId) {
    return this.#repos.bookingServiceRepo
      .getAll()
      .filter(line => line.booking_id === bookingId)
      .sort((a, b) => a.booking_service_id - b.booking_service_id);
  }
}
