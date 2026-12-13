import { BookingStatus } from '../domain/bookingStatus.js';
import { IInventoryService } from './interfaces.js';

const pad = n => String(n).padStart(2, '0');
const nowStamp = () => {
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
};
// Nhận số hoặc chuỗi số (giá trị lấy từ ô nhập HTML là chuỗi).
const toQty = value => {
  const n = Number(value);
  if (!Number.isInteger(n) || n <= 0) throw new Error('Số lượng phải là số nguyên dương');
  return n;
};

export class InventoryService extends IInventoryService {
  #repos;
  #bookingService;

  constructor({ repos, bookingService }) {
    super();
    this.#repos = repos;
    this.#bookingService = bookingService;
  }

  // Thêm một dòng dịch vụ vào đặt sân và trừ kho. Không đủ hàng thì không ghi gì.
  addService(bookingId, productId, quantity) {
    const qty = toQty(quantity);
    const booking = this.#bookingService.getBooking(bookingId);
    if (booking.status === BookingStatus.COMPLETED) throw new Error('Không thể gọi dịch vụ khi đặt sân đã hoàn thành');
    if (booking.status === BookingStatus.CANCELLED) throw new Error('Không thể gọi dịch vụ khi đặt sân đã hủy');
    const product = this.#product(productId);
    if (!product.is_active) throw new Error('Sản phẩm đã ngừng bán');

    this.reserveStock(product.product_id, qty);
    try {
      return this.#repos.bookingServiceRepo.add({
        booking_id: booking.booking_id,
        product_id: product.product_id,
        quantity: qty,
        unit_price: product.unit_price,
        returned_quantity: 0,
        created_at: nowStamp()
      });
    } catch (error) {
      this.releaseStock(product.product_id, qty); // ghi dòng thất bại thì hoàn kho
      throw error;
    }
  }

  // Trừ kho. Trả về tồn kho mới.
  reserveStock(productId, qty) {
    const n = toQty(qty);
    const product = this.#product(productId);
    if (product.stock_quantity < n) {
      throw new Error(`Không đủ hàng trong kho (còn ${product.stock_quantity})`);
    }
    return this.#repos.productRepo.update(product.product_id, { stock_quantity: product.stock_quantity - n }).stock_quantity;
  }

  // Cộng lại kho. Trả về tồn kho mới.
  releaseStock(productId, qty) {
    const n = toQty(qty);
    const product = this.#product(productId);
    return this.#repos.productRepo.update(product.product_id, { stock_quantity: product.stock_quantity + n }).stock_quantity;
  }

  getServiceLines(bookingId) {
    const booking = this.#bookingService.getBooking(bookingId);
    return this.#linesOf(booking.booking_id);
  }

  getStock(productId) {
    return this.#product(productId).stock_quantity;
  }

  // Chỉ sản phẩm RENTAL, không trả quá số chưa trả. Tăng returned_quantity và trả kho.
  returnRental(bookingServiceId, quantity) {
    const qty = toQty(quantity);
    const line = this.#repos.bookingServiceRepo.getById(Number(bookingServiceId));
    if (!line) throw new Error('Không tìm thấy dòng dịch vụ');
    const product = this.#product(line.product_id);
    if (product.product_type !== 'RENTAL') throw new Error('Chỉ trả được sản phẩm thuê');
    // Hủy đặt sân đã trả kho phần chưa trả; trả thêm lúc này sẽ cộng kho hai lần.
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

  // Nơi nhận sự kiện statusChanged: đặt sân chuyển sang CANCELLED thì trả kho
  // phần quantity - returned_quantity của mọi dòng dịch vụ. Sự kiện khác bỏ qua.
  onStatusChanged({ booking, from, to } = {}) {
    if (to !== BookingStatus.CANCELLED || from === BookingStatus.CANCELLED || !booking) return;
    for (const line of this.#linesOf(booking.booking_id)) {
      const remaining = line.quantity - line.returned_quantity;
      if (remaining > 0) this.releaseStock(line.product_id, remaining);
    }
  }

  // ---- nội bộ ----

  #product(productId) {
    const product = this.#repos.productRepo.getById(Number(productId));
    if (!product) throw new Error('Không tìm thấy sản phẩm');
    return product;
  }

  #linesOf(bookingId) {
    return this.#repos.bookingServiceRepo.getAll().filter(line => line.booking_id === bookingId);
  }
}
// EOF application/inventoryService.js
