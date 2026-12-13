// ============================================================================
// ĐẶT SÂN & CHI TIẾT PHIÊN ĐẶT SÂN
// Dùng chung courts, pricingRules, bookings và các hàm tiện ích của script.js
// ============================================================================

window.SV3 = (() => {
  const TODAY = "2026-12-20";                 // ngày "hôm nay" của dữ liệu mẫu
  const STAFF = "Lê Quốc Bảo";
  const OPEN_MIN = 5 * 60, CLOSE_MIN = 22 * 60;
  const DEPOSIT_PER_HOUR = 50000;             // giả định: cọc 50.000 đ / giờ
  const CHANGE_BEFORE_MIN = 120;              // hủy / đổi trước giờ chơi tối thiểu 2 giờ
  const CHECKIN_WINDOW = 15;                  // check-in sớm / muộn tối đa 15 phút
  const HOLD_MS = 15 * 60 * 1000;             // giữ chỗ chờ cọc 15 phút
  const HOLIDAYS = ["01-01", "04-30", "05-01", "09-02"]; // lễ dương lịch cố định
  const TIER_DISCOUNT = { "Thường": 0, "Thân thiết": 0, "VIP": 0.1 };
  const SERVICES = {
    nuoc: { name: "Nước khoáng Revive Chanh Muối", unit: "chai", price: 15000 },
    vot: { name: "Thuê vợt Yonex (theo lượt)", unit: "cái", price: 40000 }
  };
  const STATUS_BADGE = {
    PENDING: "badge-maint", CONFIRMED: "badge-active", CHECKED_IN: "badge-active",
    COMPLETED: "badge-std", CANCELLED: "badge-inactive", NO_SHOW: "badge-inactive"
  };

  // ---------------- Khách hàng & bổ sung thông tin cho phiên mẫu ----------------
  const customers = {
    "0912345678": { name: "Phạm Gia Huy", tier: "Thân thiết" },
    "0987654321": { name: "Nguyễn Minh Anh (Khách VIP)", tier: "VIP" },
    "0905111222": { name: "Đỗ Thu Trang", tier: "Thường" },
    "0909000111": { name: "CLB Cầu lông Thanh Xuân", tier: "Thường" },
    "0933444555": { name: "Vũ Đức Mạnh", tier: "Thường" }
  };

  const toTime = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const depositFor = (start, end) => Math.round((DEPOSIT_PER_HOUR * (end - start)) / 60 / 1000) * 1000;

  bookings.forEach((b) => {
    b.customer_phone = Object.keys(customers).find((p) => customers[p].name === b.customer_name);
    b.deposit_required = depositFor(toMinutes(b.start_time), toMinutes(b.end_time));
    b.deposit_paid = b.status === "PENDING" ? 0 : b.deposit_required;
    b.services = b.booking_id === 101 ? [{ k: "nuoc", q: 2 }, { k: "vot", q: 1 }] : [];
    b.note = "";
    b.staff = b.status === "PENDING" ? "" : STAFF;
    b.checkin = b.status === "CHECKED_IN" ? "06:55" : "";
    b.created_by = "Nhân viên " + STAFF;
    b.log = [{ t: "Mẫu", text: "Tạo phiên đặt sân" }];
  });

  const el = (id) => document.getElementById(id);
  let nowStr = "16:50";
  let selectedId = 105;
  let phone = "0912345678";
  let raceArmed = false;
  let flow = { step: "form", booking: null, notice: "" };
  let nextId = Math.max(...bookings.map((b) => b.booking_id)) + 1;

  const now = () => toMinutes(nowStr);
  const courtById = (id) => courts.find((c) => c.court_id === id);
  const getB = (id) => bookings.find((b) => b.booking_id === id);
  const badge = (s) => `<span class="badge ${STATUS_BADGE[s]}">${bookingStatusLabels[s]}</span>`;
  const log = (b, text) => b.log.push({ t: nowStr, text });

  // ---------------- Bảng giá & kiểm tra sân trống ----------------
  function dayTypeOf(date) {
    if (HOLIDAYS.includes(date.slice(5))) return "HOLIDAY";
    const d = new Date(date + "T00:00:00").getDay();
    return d === 0 || d === 6 ? "WEEKEND" : "WEEKDAY";
  }

  // Tính tiền theo từng đoạn 30 phút từ pricingRules (màn hình Quản lý bảng giá)
  function priceFor(courtId, date, start, end) {
    const day = dayTypeOf(date);
    const segs = [];
    for (let t = start; t < end; t += 30) {
      const r = pricingRules.find((x) => x.court_id === courtId && x.day_type === day && x.is_active &&
        t >= toMinutes(x.start_time) && t + 30 <= toMinutes(x.end_time));
      if (!r) return null;
      const last = segs[segs.length - 1];
      if (last && last.rule.rule_id === r.rule_id) last.to = t + 30;
      else segs.push({ from: t, to: t + 30, rule: r });
    }
    segs.forEach((s) => (s.amount = (s.rule.price_per_hour * (s.to - s.from)) / 60));
    return { segs, fee: segs.reduce((sum, s) => sum + s.amount, 0) };
  }

  const overlapping = (courtId, date, start, end, excludeId) => bookings.filter((b) =>
    b.booking_id !== excludeId && b.court_id === courtId && b.booking_date === date && holdsCourt(b) &&
    toMinutes(b.start_time) < end && toMinutes(b.end_time) > start);

  function suggestions(q) {
    const dur = q.end - q.start;
    const free = (c, s) => c.status === "ACTIVE" && s >= OPEN_MIN && s + dur <= CLOSE_MIN &&
      !(q.date === TODAY && s < now()) && !overlapping(c.court_id, q.date, s, s + dur, q.excludeId).length &&
      priceFor(c.court_id, q.date, s, s + dur);
    const current = courtById(q.court);
    const out = [-60, -30, 30, 60, 90].filter((d) => free(current, q.start + d)).slice(0, 2)
      .map((d) => ({ court: current, start: q.start + d }));
    courts.filter((c) => c.court_id !== q.court && c.court_type === current.court_type && free(c, q.start))
      .forEach((c) => out.push({ court: c, start: q.start }));
    return out.slice(0, 4).map((s) => ({ ...s, end: s.start + dur }));
  }

  function evaluate(q) {
    const invalid = (msg) => ({ state: "invalid", msg });
    if (!q.date) return invalid("Chưa chọn ngày chơi.");
    if (q.date < TODAY) return invalid("Ngày chơi đã nằm trong quá khứ.");
    if (q.end <= q.start) return invalid("Giờ kết thúc phải sau giờ bắt đầu.");
    if (q.date === TODAY && q.start < now()) return invalid(`Giờ bắt đầu ${toTime(q.start)} đã qua so với giờ mô phỏng ${nowStr}.`);
    const c = courtById(q.court);
    if (c.status !== "ACTIVE") return { state: "maint", msg: `Sân ${escapeHtml(c.court_code)} ${courtStatusLabels[c.status].toLowerCase()}, tạm ngừng nhận lịch.`, sugg: suggestions(q) };
    const conflicts = overlapping(q.court, q.date, q.start, q.end, q.excludeId);
    if (conflicts.length) {
      return { state: "conflict", sugg: suggestions(q), msg: "Trùng với " + conflicts.map((b) => `#${b.booking_id} (${b.start_time} – ${b.end_time})`).join(", ") + "." };
    }
    const price = priceFor(q.court, q.date, q.start, q.end);
    if (!price) return { state: "noprice", msg: `Chưa có quy tắc giá đang áp dụng cho ${toTime(q.start)} – ${toTime(q.end)} (${dayTypeLabels[dayTypeOf(q.date)]}). Hãy bổ sung ở màn hình Quản lý bảng giá.` };
    return { state: "ok", price, deposit: depositFor(q.start, q.end) };
  }

  // ---------------- Màn hình Đặt sân ----------------
  const formQ = () => ({ court: Number(el("bk-court").value), date: el("bk-date").value, start: Number(el("bk-start").value), end: Number(el("bk-end").value) });

  function currentCustomer() {
    if (!el("bk-proxy").checked) return { phone: "0912345678", ...customers["0912345678"], self: true };
    return customers[phone] ? { phone, ...customers[phone] } : null;
  }

  const courtOptions = (selected) => courts.map((c) =>
    `<option value="${c.court_id}" ${c.court_id === selected ? "selected" : ""}>${escapeHtml(c.court_code)} — ${escapeHtml(c.court_name)}${c.status === "ACTIVE" ? "" : " (khóa)"}</option>`).join("");

  function timeOptions(from, to, selected) {
    let html = "";
    for (let m = from; m <= to; m += 30) html += `<option value="${m}" ${m === selected ? "selected" : ""}>${toTime(m)}</option>`;
    return html;
  }

  function renderCustomer() {
    const box = el("bk-customer");
    if (!el("bk-proxy").checked) {
      box.innerHTML = `<div class="hint">Chế độ khách tự đặt, mô phỏng tài khoản ${escapeHtml(customers["0912345678"].name)}. Sau khi đặt cọc, phiên chờ nhân viên xác nhận.</div>`;
      return;
    }
    const c = customers[phone];
    let result = `<span class="hint">Thử: 0912345678 (Thân thiết), 0987654321 (VIP −10%). Số khác là khách mới.</span>`;
    if (c) result = `<span class="badge badge-active">✓ ${escapeHtml(c.name)} • ${c.tier}</span>`;
    else if (phone.length >= 9) result = `<div class="cust-row"><div class="form-group"><label for="bk-newName">Chưa có tài khoản. Họ tên khách mới</label><input type="text" id="bk-newName" /></div>
      <button type="button" class="btn btn-secondary" onclick="SV3.createCustomer()">Tạo tài khoản</button></div>`;
    box.innerHTML = `<div class="cust-row"><div class="form-group"><label for="bk-phone">Số điện thoại khách</label>
      <input type="text" id="bk-phone" value="${escapeHtml(phone)}" onkeydown="if(event.key==='Enter')SV3.lookup()" /></div>
      <button type="button" class="btn btn-secondary" onclick="SV3.lookup()">Tra cứu</button></div>${result}`;
  }

  function renderStrip() {
    const q = formQ(), c = courtById(q.court);
    el("bk-stripTitle").textContent = `Lịch sân ${c.court_code} — ${formatDateVN(q.date)}`;
    let html = "";
    for (let h = OPEN_MIN / 60; h < CLOSE_MIN / 60; h++) {
      const s = h * 60, e = s + 60;
      const b = overlapping(q.court, q.date, s, e)[0];
      let cls = "slot-free", label = "Trống", click = `onclick="SV3.pickHour(${h})"`;
      if (c.status !== "ACTIVE") { cls = "slot-maint"; label = "Khóa"; click = ""; }
      else if (b) { cls = b.status === "PENDING" ? "slot-pending" : "slot-booked"; label = "#" + b.booking_id; click = ""; }
      const sel = q.start < e && q.end > s ? " sel" : "";
      html += `<div class="slot-cell ${cls}${sel}" ${click}><span>${h}h</span><span>${label}</span></div>`;
    }
    el("bk-strip").innerHTML = html;
  }

  function renderPanel() {
    const p = el("bk-panel");
    const b = flow.booking;
    if (flow.step === "deposit") {
      p.innerHTML = `<div class="card"><div class="card-header"><h2>Yêu cầu đặt cọc</h2>${badge(b.status)}</div>
        <div class="msg msg-warn"><strong>Phiên #${b.booking_id} đã được giữ chỗ</strong>Quá 15 phút chưa đặt cọc, phiên tự hủy.</div>
        <div class="big-count" id="bk-countdown">${countdown(b)}</div>
        <div class="money-row total"><span>Tiền cọc cần thu</span><span>${formatVND(b.deposit_required)}</span></div>
        <div class="actions"><button class="btn btn-primary" onclick="SV3.payDeposit(${b.booking_id})">Khách đã thanh toán cọc (mô phỏng)</button>
        <button class="btn btn-secondary" onclick="SV3.expire(${b.booking_id})">Mô phỏng quá 15 phút</button></div></div>`;
      return;
    }
    if (flow.step === "done") {
      const ok = b.status !== "CANCELLED";
      p.innerHTML = `<div class="card"><div class="card-header"><h2>${ok ? "Đặt sân thành công" : "Phiên đã bị hủy"}</h2>${badge(b.status)}</div>
        <div class="msg ${ok ? "msg-ok" : "msg-err"}"><strong>Phiên #${b.booking_id}</strong>${ok ? "Đã ghi nhận tiền cọc." : "Khung giờ đã được trả lại."}</div>
        <div class="actions"><button class="btn btn-primary" onclick="SV3.goDetail(${b.booking_id})">Xem chi tiết phiên</button>
        <button class="btn btn-secondary" onclick="SV3.newBooking()">Đặt sân khác</button></div></div>`;
      return;
    }

    const q = formQ(), ev = evaluate(q), c = courtById(q.court), cu = currentCustomer();
    const notice = flow.notice ? `<div class="msg msg-err"><strong>Không tạo được phiên</strong>${flow.notice}</div>` : "";
    if (ev.state !== "ok") {
      const chips = (ev.sugg || []).map((s) => `<button type="button" class="chip" onclick="SV3.apply(${s.court.court_id},${s.start},${s.end})">${escapeHtml(s.court.court_code)} • ${toTime(s.start)}–${toTime(s.end)}</button>`).join(" ");
      p.innerHTML = `${notice}<div class="card"><div class="card-header"><h2>Tóm tắt &amp; báo giá</h2></div>
        <div class="msg msg-err">${ev.msg}</div>${chips ? `<p class="hint">Gợi ý còn trống:</p>${chips}` : ""}</div>`;
      return;
    }
    const disc = cu ? Math.round(ev.price.fee * TIER_DISCOUNT[cu.tier]) : 0;
    p.innerHTML = `${notice}<div class="card"><div class="card-header"><h2>Tóm tắt &amp; báo giá</h2><span class="badge badge-active">Sân còn trống</span></div>
      <dl class="kv"><dt>Sân</dt><dd>${escapeHtml(c.court_code)} (${courtTypeLabels[c.court_type]})</dd>
        <dt>Thời gian</dt><dd>${formatDateVN(q.date)}, ${toTime(q.start)} – ${toTime(q.end)}</dd>
        <dt>Khách hàng</dt><dd>${cu ? escapeHtml(cu.name) : "Chưa xác định khách"}</dd></dl>
      ${ev.price.segs.map((s) => `<div class="money-row"><span>${toTime(s.from)}–${toTime(s.to)} • ${formatVND(s.rule.price_per_hour)}/giờ (${formatRuleCode(s.rule.rule_id)})</span><span>${formatVND(s.amount)}</span></div>`).join("")}
      ${disc ? `<div class="money-row"><span>Giảm giá hạng ${cu.tier}</span><span>−${formatVND(disc)}</span></div>` : ""}
      <div class="money-row total"><span>Tiền sân</span><span>${formatVND(ev.price.fee - disc)}</span></div>
      <div class="money-row"><span>Tiền cọc yêu cầu</span><span>${formatVND(ev.deposit)}</span></div>
      <div class="actions"><button class="btn btn-primary" ${cu ? "" : "disabled"} onclick="SV3.askConfirm()">Đặt sân</button></div></div>`;
  }

  function renderBook() {
    const selected = Number(el("bk-court").value) || courts[0].court_id;
    el("bk-court").innerHTML = courtOptions(selected);
    el("bk-dayType").textContent = "Giá áp dụng: " + dayTypeLabels[dayTypeOf(el("bk-date").value || TODAY)];
    renderStrip();
    renderPanel();
  }

  function resetFlow() { flow = { step: "form", booking: null, notice: "" }; }

  function askConfirm() {
    const q = formQ(), ev = evaluate(q), cu = currentCustomer();
    if (ev.state !== "ok" || !cu) return renderBook();
    showModal(`<div class="modal-header"><h3>Xác nhận đặt sân?</h3></div>
      <dl class="kv"><dt>Khách hàng</dt><dd>${escapeHtml(cu.name)}</dd><dt>Sân</dt><dd>${escapeHtml(courtById(q.court).court_name)}</dd>
      <dt>Thời gian</dt><dd>${formatDateVN(q.date)}, ${toTime(q.start)} – ${toTime(q.end)}</dd><dt>Tiền cọc</dt><dd>${formatVND(ev.deposit)}</dd></dl>
      <div class="modal-actions"><button class="btn btn-secondary" onclick="SV3.close()">Quay lại</button><button class="btn btn-primary" onclick="SV3.createBooking()">Xác nhận đặt</button></div>`);
  }

  function newRecord(q, cu, fee, deposit) {
    return {
      booking_id: nextId++, court_id: q.court, booking_date: q.date, start_time: toTime(q.start), end_time: toTime(q.end),
      customer_name: cu.name, customer_phone: cu.phone, status: "PENDING", court_fee: fee,
      deposit_required: deposit, deposit_paid: 0, services: [], note: "", staff: "", checkin: "", created_by: "Khách hàng", log: []
    };
  }

  function createBooking() {
    close();
    const q = formQ(), cu = currentCustomer();
    if (raceArmed) {                       // mô phỏng người khác lưu trước
      raceArmed = false;
      el("bk-race").textContent = "Mô phỏng: có người đặt trùng khi bấm xác nhận";
      const other = newRecord(q, { name: "Vũ Đức Mạnh", phone: "0933444555" }, 0, 0);
      other.status = "CONFIRMED";
      other.court_fee = (priceFor(q.court, q.date, q.start, q.end) || { fee: 0 }).fee;
      bookings.push(other);
    }
    const ev = evaluate(q);                // kiểm tra lại ngay trước khi lưu
    if (ev.state !== "ok") {
      flow.notice = "Khung giờ vừa thay đổi (có người khác đặt trước). Không có phiên nào được tạo.";
      sync();
      return;
    }
    const b = newRecord(q, cu, ev.price.fee, ev.deposit);
    b.note = el("bk-note").value.trim();
    b.by_staff = !cu.self;
    b.created_by = cu.self ? "Khách hàng" : "Nhân viên " + STAFF;
    b.hold_until = Date.now() + HOLD_MS;
    log(b, "Tạo phiên đặt sân, chờ đặt cọc " + formatVND(ev.deposit));
    bookings.push(b);
    selectedId = b.booking_id;
    flow = { step: "deposit", booking: b, notice: "" };
    el("bk-note").value = "";
    sync();
  }

  const countdown = (b) => {
    const s = Math.max(0, Math.ceil((b.hold_until - Date.now()) / 1000));
    return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  };

  function payDeposit(id) {
    const b = getB(id);
    if (b.status !== "PENDING") return sync();
    b.deposit_paid = b.deposit_required;
    b.hold_until = null;
    log(b, "Nhận tiền cọc " + formatVND(b.deposit_paid));
    if (b.by_staff) { b.status = "CONFIRMED"; b.staff = STAFF; log(b, "Tự xác nhận vì nhân viên đặt hộ"); }
    if (flow.booking === b) flow.step = "done";
    sync();
  }

  function expire(id) {
    const b = getB(id);
    if (b.status !== "PENDING") return;
    b.status = "CANCELLED";
    b.hold_until = null;
    log(b, "Hủy tự động: quá 15 phút chưa đặt cọc");
    if (flow.booking === b) flow.step = "done";
    sync();
  }

  setInterval(() => {
    bookings.filter((b) => b.hold_until && b.status === "PENDING" && b.hold_until <= Date.now()).forEach((b) => expire(b.booking_id));
    const c = el("bk-countdown");
    if (c && flow.booking) c.textContent = countdown(flow.booking);
  }, 1000);

  // ---------------- Màn hình Chi tiết phiên ----------------
  const leadMin = (b) => toMinutes(b.start_time) - now();
  const enoughNotice = (b) => b.booking_date > TODAY || (b.booking_date === TODAY && leadMin(b) >= CHANGE_BEFORE_MIN);

  function renderDetail() {
    const sorted = bookings.slice().sort((a, b) => a.booking_id - b.booking_id);
    const b = getB(selectedId) || sorted[0];
    selectedId = b.booking_id;
    const c = courtById(b.court_id), cu = customers[b.customer_phone];

    el("bk-pick").innerHTML = sorted.map((x) => `<option value="${x.booking_id}" ${x === b ? "selected" : ""}>#${x.booking_id} — ${escapeHtml(x.customer_name)} • ${x.start_time}–${x.end_time} • ${bookingStatusLabels[x.status]}</option>`).join("");

    const order = ["PENDING", "CONFIRMED", "CHECKED_IN", "COMPLETED"];
    const bad = b.status === "CANCELLED" || b.status === "NO_SHOW";
    const idx = order.indexOf(b.status);
    const timeline = bad
      ? `<div class="tl-step done">Tạo phiên</div><div class="tl-step bad">${bookingStatusLabels[b.status]}</div>`
      : ["Tạo phiên", "Đã xác nhận", "Check-in", "Hoàn tất"].map((l, i) => `<div class="tl-step ${i <= idx ? "done" : ""}">${l}</div>`).join("");

    const change = `<button class="btn btn-secondary" onclick="SV3.openReschedule()">Đổi lịch</button><button class="btn btn-danger-solid" onclick="SV3.openCancel()">Hủy lịch</button>`;
    let actions = "";
    if (b.status === "PENDING") {
      actions = `${b.deposit_paid < b.deposit_required ? `<button class="btn btn-primary" onclick="SV3.payDeposit(${b.booking_id})">Thu cọc ${formatVND(b.deposit_required)}</button>` : ""}
        <button class="btn btn-primary" onclick="SV3.openConfirm()">Xác nhận phiên</button>${change}`;
    } else if (b.status === "CONFIRMED") {
      actions = `<button class="btn btn-primary" onclick="SV3.openCheckin()">Check-in</button>${change}`;
    } else if (b.status === "CHECKED_IN") {
      actions = `<button class="btn btn-secondary" onclick="showToast('Gọi dịch vụ và thanh toán thuộc màn hình Dịch vụ &amp; thanh toán.')">Gọi dịch vụ / Thanh toán</button>`;
    }

    const disc = Math.round(b.court_fee * TIER_DISCOUNT[cu.tier]);
    const svc = b.services.reduce((sum, x) => sum + SERVICES[x.k].price * x.q, 0);
    const total = b.court_fee - disc + svc;

    el("bk-detail").innerHTML = `
      <div class="card">
        <div class="card-header"><div><h2>Phiên #${b.booking_id}</h2><p class="hint">Tạo bởi ${escapeHtml(b.created_by)}</p></div>${badge(b.status)}</div>
        <div class="timeline">${timeline}</div>
        <div class="actions">${actions}</div>
      </div>
      <div class="split-even">
        <div class="card"><div class="card-header"><h2>Thông tin phiên</h2></div>
          <dl class="kv">
            <dt>Khách hàng</dt><dd>${escapeHtml(cu.name)} • ${cu.tier}</dd>
            <dt>Số điện thoại</dt><dd>${escapeHtml(b.customer_phone)}</dd>
            <dt>Sân</dt><dd>${escapeHtml(c.court_code)} — ${escapeHtml(c.court_name)}</dd>
            <dt>Ngày chơi</dt><dd>${formatDateVN(b.booking_date)}</dd>
            <dt>Khung giờ</dt><dd>${b.start_time} – ${b.end_time}</dd>
            <dt>Nhân viên xử lý</dt><dd>${b.staff || "Chưa có"}</dd>
            <dt>Giờ check-in</dt><dd>${b.checkin || "Chưa check-in"}</dd>
            <dt>Ghi chú</dt><dd>${escapeHtml(b.note || "Không có")}</dd>
          </dl>
        </div>
        <div class="card"><div class="card-header"><h2>Tiền sân, cọc &amp; tạm tính</h2></div>
          <div class="money-row"><span>Tiền sân</span><span>${formatVND(b.court_fee)}</span></div>
          ${disc ? `<div class="money-row"><span>Giảm giá hạng ${cu.tier}</span><span>−${formatVND(disc)}</span></div>` : ""}
          ${b.services.map((x) => `<div class="money-row"><span>${SERVICES[x.k].name} × ${x.q} ${SERVICES[x.k].unit}</span><span>${formatVND(SERVICES[x.k].price * x.q)}</span></div>`).join("")}
          <div class="money-row total"><span>Tổng tạm tính</span><span>${formatVND(total)}</span></div>
          <div class="money-row"><span>Tiền cọc đã nhận</span><span>${formatVND(b.deposit_paid)}</span></div>
          <div class="money-row total"><span>Còn phải trả</span><span>${formatVND(bad ? 0 : Math.max(0, total - b.deposit_paid))}</span></div>
        </div>
      </div>
      <div class="card"><div class="card-header"><h2>Lịch sử thao tác</h2></div>
        <ul class="log">${b.log.slice().reverse().map((l) => `<li><b>${l.t}</b>${escapeHtml(l.text)}</li>`).join("")}</ul></div>`;

    el("bk-count").textContent = `${bookings.length} phiên`;
    el("bk-list").innerHTML = sorted.map((x) => `<tr class="row-click ${x === b ? "row-sel" : ""}" onclick="SV3.goDetail(${x.booking_id})">
      <td><b>#${x.booking_id}</b></td><td>${escapeHtml(x.customer_name)}</td><td>${escapeHtml(courtById(x.court_id).court_code)}</td>
      <td>${formatDateVN(x.booking_date)} ${x.start_time}–${x.end_time}</td><td>${formatVND(x.court_fee)}</td><td>${badge(x.status)}</td><td>${formatVND(x.deposit_paid)}</td></tr>`).join("");
  }

  function showModal(html) { el("bk-modal").innerHTML = html; openModal("bookingModal"); }
  function close() { closeModal("bookingModal"); }
  const backBtn = `<button class="btn btn-secondary" onclick="SV3.close()">Đóng</button>`;

  function openConfirm() {
    const b = getB(selectedId);
    const warn = b.deposit_paid < b.deposit_required ? `<div class="msg msg-warn">Khách chưa đặt cọc đủ (${formatVND(b.deposit_paid)} / ${formatVND(b.deposit_required)}). Vẫn có thể xác nhận nếu đồng ý giữ chỗ.</div>` : "";
    showModal(`<div class="modal-header"><h3>Xác nhận phiên #${b.booking_id}?</h3></div>${warn}
      <div class="modal-actions">${backBtn}<button class="btn btn-primary" onclick="SV3.doConfirm()">Xác nhận</button></div>`);
  }
  function doConfirm() {
    const b = getB(selectedId);
    close();
    if (b.status !== "PENDING") return sync();
    b.status = "CONFIRMED"; b.staff = STAFF; b.hold_until = null;
    log(b, "Xác nhận phiên");
    sync(); showToast(`Đã xác nhận phiên #${b.booking_id}.`);
  }

  function openCheckin() {
    const b = getB(selectedId), start = toMinutes(b.start_time);
    const from = toTime(start - CHECKIN_WINDOW), to = toTime(start + CHECKIN_WINDOW);
    let body, button = "";
    if (courtById(b.court_id).status !== "ACTIVE") body = `<div class="msg msg-err">Sân đang khóa. Hãy đổi lịch sang sân khác.</div>`;
    else if (b.booking_date > TODAY || (b.booking_date === TODAY && now() < start - CHECKIN_WINDOW)) {
      body = `<div class="msg msg-warn">Chưa đến giờ check-in. Được check-in từ ${from} ngày ${formatDateVN(b.booking_date)}.</div>`;
    } else if (b.booking_date < TODAY || now() > start + CHECKIN_WINDOW) {
      body = `<div class="msg msg-err">Quá thời gian giữ chỗ (đến ${to}). Có thể chuyển phiên sang Vắng mặt.</div>`;
      button = `<button class="btn btn-danger-solid" onclick="SV3.doNoShow()">Chuyển Vắng mặt</button>`;
    } else {
      body = `<label class="switch-row"><input type="checkbox" onchange="document.getElementById('bk-ci').disabled=!this.checked" /> Đã đối chiếu tên, số điện thoại khách</label>`;
      button = `<button class="btn btn-primary" id="bk-ci" disabled onclick="SV3.doCheckin()">Xác nhận check-in</button>`;
    }
    showModal(`<div class="modal-header"><h3>Check-in phiên #${b.booking_id}</h3></div>${body}<div class="modal-actions">${backBtn}${button}</div>`);
  }
  function doCheckin() {
    const b = getB(selectedId);
    b.status = "CHECKED_IN"; b.checkin = nowStr; b.staff = STAFF;
    log(b, "Check-in");
    close(); sync(); showToast("Check-in thành công.");
  }
  function doNoShow() {
    const b = getB(selectedId);
    b.status = "NO_SHOW";
    log(b, "Khách vắng mặt, trả lại khung giờ");
    close(); sync(); showToast("Đã chuyển phiên sang Vắng mặt.");
  }

  function openCancel() {
    const b = getB(selectedId), ok = enoughNotice(b);
    const info = ok
      ? `<div class="msg msg-ok">Còn đủ thời hạn hủy. Hoàn cọc ${formatVND(b.deposit_paid)}.</div>`
      : `<div class="msg msg-warn">Quá thời hạn hủy (cần trước 2 giờ). Nhân viên có thể duyệt ngoại lệ, không hoàn cọc.</div>
         <label class="switch-row"><input type="checkbox" onchange="document.getElementById('bk-cx').disabled=!this.checked" /> Duyệt ngoại lệ</label>`;
    showModal(`<div class="modal-header"><h3>Hủy phiên #${b.booking_id}</h3></div>${info}
      <div class="form-group"><label for="bk-reason">Lý do hủy</label><select id="bk-reason"><option>Khách đổi kế hoạch</option><option>Thời tiết / việc đột xuất</option><option>Đặt nhầm khung giờ</option><option>Khác</option></select></div>
      <div class="modal-actions">${backBtn}<button class="btn btn-danger-solid" id="bk-cx" ${ok ? "" : "disabled"} onclick="SV3.doCancel()">Xác nhận hủy</button></div>`);
  }
  function doCancel() {
    const b = getB(selectedId);
    const refund = enoughNotice(b) ? b.deposit_paid : 0;
    log(b, `Hủy lịch (${el("bk-reason").value}). ${refund ? "Hoàn cọc " + formatVND(refund) : b.deposit_paid ? "Không hoàn cọc" : "Không có cọc"}`);
    b.status = "CANCELLED"; b.hold_until = null; b.deposit_paid -= refund;
    close(); sync(); showToast(`Đã hủy phiên #${b.booking_id}.`);
  }

  function openReschedule() {
    const b = getB(selectedId);
    const exc = enoughNotice(b) ? "" : `<div class="msg msg-warn">Quá thời hạn đổi lịch (cần trước 2 giờ).</div>
      <label class="switch-row"><input type="checkbox" id="bk-rexc" onchange="SV3.checkReschedule()" /> Duyệt ngoại lệ</label>`;
    showModal(`<div class="modal-header"><h3>Đổi lịch phiên #${b.booking_id}</h3></div>${exc}
      <div class="form-row"><div class="form-group"><label>Ngày mới</label><input type="date" id="bk-rdate" value="${b.booking_date}" oninput="SV3.checkReschedule()" /></div>
        <div class="form-group"><label>Sân mới</label><select id="bk-rcourt" onchange="SV3.checkReschedule()">${courtOptions(b.court_id)}</select></div></div>
      <div class="form-row"><div class="form-group"><label>Giờ bắt đầu</label><select id="bk-rstart" onchange="SV3.checkReschedule()">${timeOptions(OPEN_MIN, CLOSE_MIN - 30, toMinutes(b.start_time))}</select></div>
        <div class="form-group"><label>Giờ kết thúc</label><select id="bk-rend" onchange="SV3.checkReschedule()">${timeOptions(OPEN_MIN + 30, CLOSE_MIN, toMinutes(b.end_time))}</select></div></div>
      <div id="bk-rout"></div>
      <div class="modal-actions">${backBtn}<button class="btn btn-primary" id="bk-rs" disabled onclick="SV3.doReschedule()">Xác nhận đổi</button></div>`);
    checkReschedule();
  }
  const rsQ = () => ({ court: Number(el("bk-rcourt").value), date: el("bk-rdate").value, start: Number(el("bk-rstart").value), end: Number(el("bk-rend").value), excludeId: selectedId });
  function checkReschedule() {
    const b = getB(selectedId), q = rsQ(), ev = evaluate(q);
    const same = q.court === b.court_id && q.date === b.booking_date && toTime(q.start) === b.start_time && toTime(q.end) === b.end_time;
    let out;
    if (same) out = `<div class="msg msg-warn">Hãy chọn sân, ngày hoặc giờ khác.</div>`;
    else if (ev.state !== "ok") out = `<div class="msg msg-err">${ev.msg}</div>`;
    else out = `<div class="msg msg-ok">Còn trống. Tiền sân mới ${formatVND(ev.price.fee)} (cũ ${formatVND(b.court_fee)}), cọc yêu cầu ${formatVND(ev.deposit)}.</div>`;
    el("bk-rout").innerHTML = out;
    el("bk-rs").disabled = same || ev.state !== "ok" || !(enoughNotice(b) || (el("bk-rexc") && el("bk-rexc").checked));
  }
  function doReschedule() {
    const b = getB(selectedId), q = rsQ(), ev = evaluate(q);
    if (ev.state !== "ok") return checkReschedule();
    const old = `${courtById(b.court_id).court_code} ${b.start_time}–${b.end_time} ${formatDateVN(b.booking_date)}`;
    Object.assign(b, { court_id: q.court, booking_date: q.date, start_time: toTime(q.start), end_time: toTime(q.end), court_fee: ev.price.fee, deposit_required: ev.deposit });
    log(b, "Đổi lịch từ " + old);
    close(); sync(); showToast(`Đã đổi lịch phiên #${b.booking_id}.`);
  }

  // ---------------- Điều hướng & đồng bộ giữa các màn hình ----------------
  function sync() {
    document.getElementById("slotDetailBanner").classList.add("hidden");
    renderAll();      // lịch sân, KPI (script.js)
    renderBook();
    renderDetail();
  }
  const showView = (name) => document.querySelector(`.nav-item[data-view="${name}"]`).click();
  function goDetail(id) { selectedId = id; showView("detail"); }
  function newBooking() { resetFlow(); showView("book"); renderBook(); }
  function apply(court, start, end) {
    el("bk-court").value = court; el("bk-start").value = start; el("bk-end").value = end;
    resetFlow(); renderBook();
  }
  function bookSlot(courtId, start, end) {
    el("bk-date").value = el("scheduleDate").value;
    showView("book");
    apply(courtId, start, end);
  }

  el("bk-court").innerHTML = courtOptions(courts[0].court_id);
  el("bk-start").innerHTML = timeOptions(OPEN_MIN, CLOSE_MIN - 30, 20 * 60);
  el("bk-end").innerHTML = timeOptions(OPEN_MIN + 30, CLOSE_MIN, 22 * 60);
  document.querySelectorAll(".bk-clock").forEach((sel) => {
    sel.innerHTML = ["06:50", "14:00", "16:50", "17:50", "18:50", "19:20"].map((t) => `<option ${t === nowStr ? "selected" : ""}>${t}</option>`).join("");
    sel.addEventListener("change", () => {
      nowStr = sel.value;
      document.querySelectorAll(".bk-clock").forEach((s) => (s.value = nowStr));
      renderBook(); renderDetail();
    });
  });
  ["bk-court", "bk-date", "bk-start", "bk-end"].forEach((id) => el(id).addEventListener("change", () => { resetFlow(); renderBook(); }));
  el("bk-proxy").addEventListener("change", () => { resetFlow(); renderCustomer(); renderBook(); });
  el("bk-pick").addEventListener("change", (e) => goDetail(Number(e.target.value)));
  el("bk-race").addEventListener("click", () => { raceArmed = true; el("bk-race").textContent = "Đã bật: lần xác nhận kế tiếp sẽ bị trùng"; });
  document.querySelector('.nav-item[data-view="book"]').addEventListener("click", renderBook);
  document.querySelector('.nav-item[data-view="detail"]').addEventListener("click", renderDetail);
  renderCustomer();
  renderBook();
  renderDetail();

  return {
    goDetail, newBooking, bookSlot, apply, askConfirm, createBooking, payDeposit, expire, close,
    openConfirm, doConfirm, openCheckin, doCheckin, doNoShow, openCancel, doCancel, openReschedule, checkReschedule, doReschedule,
    lookup() { phone = el("bk-phone").value.replace(/\s/g, ""); resetFlow(); renderCustomer(); renderBook(); },
    createCustomer() {
      const name = el("bk-newName").value.trim();
      if (!name) return showToast("Vui lòng nhập họ tên khách mới.");
      customers[phone] = { name, tier: "Thường" };
      renderCustomer(); renderBook();
    },
    pickHour(h) { apply(Number(el("bk-court").value), h * 60, h * 60 + 60); }
  };
})();
