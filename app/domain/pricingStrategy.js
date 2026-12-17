const toMin = t => {
  const [h, m] = t.split(':').map(Number);
  return h * 60 + m;
};

export class StandardPricing {
  calculate(booking, rules) {
    const s = toMin(booking.start_time);
    const e = toMin(booking.end_time);
    if (e <= s) throw new Error('Khung giờ không hợp lệ');

    let grossFee = 0;
    let covered = 0;
    const segments = [];

    for (const r of [...rules].sort((a, b) => a.start_time.localeCompare(b.start_time))) {
      const m = Math.min(e, toMin(r.end_time)) - Math.max(s, toMin(r.start_time));
      if (m > 0) {
        const fee = Math.round((m / 60) * r.price_per_hour);
        grossFee += fee;
        covered += m;
        segments.push({
          ruleId: r.rule_id,
          minutes: m,
          pricePerHour: r.price_per_hour,
          amount: fee
        });
      }
    }

    if (covered !== e - s) {
      throw new Error('Khung giờ không hợp lệ hoặc chưa được cấu hình bảng giá');
    }

    return { grossFee, discountAmount: 0, netFee: grossFee, segments };
  }

  discountFor() {
    return 0;
  }
}

export class VipPricing extends StandardPricing {
  calculate(booking, rules) {
    const base = super.calculate(booking, rules);
    const discountAmount = this.discountFor(base.grossFee);
    return {
      grossFee: base.grossFee,
      discountAmount,
      netFee: base.grossFee - discountAmount,
      segments: base.segments
    };
  }

  discountFor(grossFee) {
    return Math.round(grossFee * 0.1);
  }
}

export const selectPricingStrategy = customer =>
  customer?.customer_tier === 'VIP' ? new VipPricing() : new StandardPricing();
