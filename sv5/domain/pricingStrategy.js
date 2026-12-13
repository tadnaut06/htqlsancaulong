const toMin = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

export class StandardPricing {
  calculate(booking, rules) {
    const s = toMin(booking.start_time), e = toMin(booking.end_time);
    let total = 0, covered = 0;
    for (const r of rules) {
      const m = Math.min(e, toMin(r.end_time)) - Math.max(s, toMin(r.start_time));
      if (m > 0) { total += (m / 60) * r.price_per_hour; covered += m; }
    }
    if (e <= s || covered !== e - s) throw new Error('Khung giờ không hợp lệ');
    return total;
  }
}
export class LoyalPricing extends StandardPricing {
  calculate(booking, rules) {
    return Math.round(super.calculate(booking, rules) * 0.9);
  }
}
export const selectPricingStrategy = customer =>
  customer.customer_tier === 'LOYAL' ? new LoyalPricing() : new StandardPricing();
// EOF domain/pricingStrategy.js
