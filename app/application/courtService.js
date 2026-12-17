import { isOverlap } from '../domain/bookingStatus.js';
import { ICourtService } from './interfaces.js';

const COURT_TYPES = ['STANDARD', 'VIP'];
const COURT_STATUSES = ['ACTIVE', 'MAINTENANCE'];
const DAY_TYPES = ['WEEKDAY', 'WEEKEND'];
const isValidTime = s => /^([01]\d|2[0-3]):[0-5]\d$/.test(s ?? '');

export class CourtService extends ICourtService {
  #repos;

  constructor({ repos }) {
    super();
    this.#repos = repos;
  }

  listCourts({ type = 'ALL', status = 'ALL', query = '' } = {}) {
    const q = String(query).trim().toLowerCase();
    return this.#repos.courtRepo
      .getAll()
      .filter(c => (type === 'ALL' || c.court_type === type))
      .filter(c => (status === 'ALL' || c.status === status))
      .filter(c => !q || c.court_code.toLowerCase().includes(q) || c.court_name.toLowerCase().includes(q))
      .sort((a, b) => a.court_id - b.court_id);
  }

  saveCourt({ courtId = null, court_code, court_name, court_type = 'STANDARD', status = 'ACTIVE', description = '' }) {
    const code = String(court_code ?? '').trim().toUpperCase();
    const name = String(court_name ?? '').trim();
    if (!code || !name) throw new Error('Vui lòng nhập đầy đủ mã sân và tên sân');
    if (!COURT_TYPES.includes(court_type)) throw new Error('Loại sân không hợp lệ');
    if (!COURT_STATUSES.includes(status)) throw new Error('Trạng thái sân không hợp lệ');

    const id = courtId ? Number(courtId) : null;
    const dup = this.#repos.courtRepo
      .getAll()
      .find(c => c.court_code.toUpperCase() === code && c.court_id !== id);
    if (dup) throw new Error(`Mã sân ${code} đã tồn tại`);

    if (id) {
      const updated = this.#repos.courtRepo.update(id, {
        court_code: code,
        court_name: name,
        court_type,
        status,
        description: String(description ?? '').trim()
      });
      if (!updated) throw new Error('Không tìm thấy sân');
      return updated;
    }

    const created = this.#repos.courtRepo.add({
      court_code: code,
      court_name: name,
      court_type,
      status,
      description: String(description ?? '').trim()
    });

    // Tự động khởi tạo bảng giá mặc định nếu tạo sân mới
    const defaultPrices = court_type === 'VIP'
      ? [
          ['WEEKDAY', '05:00', '17:00', 90000],
          ['WEEKDAY', '17:00', '22:00', 150000],
          ['WEEKEND', '05:00', '22:00', 160000]
        ]
      : [
          ['WEEKDAY', '05:00', '17:00', 60000],
          ['WEEKDAY', '17:00', '22:00', 100000],
          ['WEEKEND', '05:00', '22:00', 120000]
        ];
    for (const [day_type, start_time, end_time, price_per_hour] of defaultPrices) {
      this.#repos.pricingRuleRepo.add({
        court_id: created.court_id,
        day_type,
        start_time,
        end_time,
        price_per_hour,
        is_active: true
      });
    }
    return created;
  }

  toggleMaintenance(courtId) {
    const court = this.#repos.courtRepo.getById(Number(courtId));
    if (!court) throw new Error('Không tìm thấy sân');
    const nextStatus = court.status === 'ACTIVE' ? 'MAINTENANCE' : 'ACTIVE';
    return this.#repos.courtRepo.update(court.court_id, { status: nextStatus });
  }

  listPricingRules({ courtId = 'ALL', dayType = 'ALL', active = 'ALL' } = {}) {
    return this.#repos.pricingRuleRepo
      .getAll()
      .filter(r => courtId === 'ALL' || r.court_id === Number(courtId))
      .filter(r => dayType === 'ALL' || r.day_type === dayType)
      .filter(r => active === 'ALL' || String(r.is_active) === String(active))
      .sort((a, b) => a.court_id - b.court_id || a.day_type.localeCompare(b.day_type) || a.start_time.localeCompare(b.start_time));
  }

  savePricingRule({ ruleId = null, court_id, day_type, start_time, end_time, price_per_hour, is_active = true }) {
    const cid = Number(court_id);
    const court = this.#repos.courtRepo.getById(cid);
    if (!court) throw new Error('Không tìm thấy sân');
    if (!DAY_TYPES.includes(day_type)) throw new Error('Loại ngày không hợp lệ');
    if (!isValidTime(start_time) || !isValidTime(end_time) || end_time <= start_time) {
      throw new Error('Giờ kết thúc phải lớn hơn giờ bắt đầu');
    }
    const price = Number(price_per_hour);
    if (!Number.isFinite(price) || price < 0) {
      throw new Error('Đơn giá theo giờ phải không âm');
    }

    const id = ruleId ? Number(ruleId) : null;
    if (is_active) {
      const conflict = this.#repos.pricingRuleRepo
        .getAll()
        .find(r =>
          r.rule_id !== id &&
          r.court_id === cid &&
          r.day_type === day_type &&
          r.is_active &&
          isOverlap({ start_time, end_time }, r)
        );
      if (conflict) {
        throw new Error(
          `Trùng khung giờ với quy tắc #${conflict.rule_id} (${conflict.start_time}–${conflict.end_time})`
        );
      }
    }

    const payload = {
      court_id: cid,
      day_type,
      start_time,
      end_time,
      price_per_hour: price,
      is_active: Boolean(is_active)
    };

    if (id) {
      const updated = this.#repos.pricingRuleRepo.update(id, payload);
      if (!updated) throw new Error('Không tìm thấy quy tắc giá');
      return updated;
    }
    return this.#repos.pricingRuleRepo.add(payload);
  }

  togglePricingRule(ruleId) {
    const rule = this.#repos.pricingRuleRepo.getById(Number(ruleId));
    if (!rule) throw new Error('Không tìm thấy quy tắc giá');
    return this.savePricingRule({
      ...rule,
      ruleId: rule.rule_id,
      is_active: !rule.is_active
    });
  }
}
