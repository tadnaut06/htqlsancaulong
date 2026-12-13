// ============================================================================
// TẦNG DỮ LIỆU MẪU (TIẾNG ANH — KHỚP 100% SCHEMA POSTGRESQL Ở MỤC 4.3 & CHƯƠNG 7)
// ============================================================================

let courts = [
  { court_id: 1, court_code: "S01", court_name: "Sân 01 - Thảm PVC tiêu chuẩn", court_type: "STANDARD", status: "ACTIVE", description: "Sân trong nhà, ánh sáng chống chói" },
  { court_id: 2, court_code: "S02", court_name: "Sân 02 - Thảm Yonex VIP", court_type: "VIP", status: "ACTIVE", description: "Khoảng trống biên rộng, có quạt làm mát" },
  { court_id: 3, court_code: "S03", court_name: "Sân 03 - Thảm PVC tiêu chuẩn", court_type: "STANDARD", status: "ACTIVE", description: "Gần khu vực quầy dịch vụ và tủ đồ" },
  { court_id: 4, court_code: "S04", court_name: "Sân 04 - Thảm Yonex VIP", court_type: "VIP", status: "MAINTENANCE", description: "Đang bảo trì hệ thống đèn LED đến 21/12" }
];

let pricingRules = [
  { rule_id: 1, court_id: 1, day_type: "WEEKDAY", start_time: "05:00", end_time: "17:00", price_per_hour: 80000, is_active: true },
  { rule_id: 2, court_id: 1, day_type: "WEEKDAY", start_time: "17:00", end_time: "22:00", price_per_hour: 120000, is_active: true },
  { rule_id: 3, court_id: 1, day_type: "WEEKEND", start_time: "05:00", end_time: "17:00", price_per_hour: 100000, is_active: true },
  { rule_id: 4, court_id: 1, day_type: "WEEKEND", start_time: "17:00", end_time: "22:00", price_per_hour: 140000, is_active: true },
  { rule_id: 5, court_id: 2, day_type: "WEEKDAY", start_time: "05:00", end_time: "17:00", price_per_hour: 100000, is_active: true },
  { rule_id: 6, court_id: 2, day_type: "WEEKDAY", start_time: "17:00", end_time: "22:00", price_per_hour: 150000, is_active: true },
  { rule_id: 7, court_id: 2, day_type: "WEEKEND", start_time: "05:00", end_time: "22:00", price_per_hour: 170000, is_active: true },
  { rule_id: 8, court_id: 3, day_type: "WEEKEND", start_time: "05:00", end_time: "22:00", price_per_hour: 110000, is_active: true }
];

const bookings = [
  { booking_id: 101, court_id: 1, booking_date: "2026-12-20", start_time: "07:00", end_time: "09:00", customer_name: "Phạm Gia Huy", status: "CHECKED_IN", court_fee: 200000 },
  { booking_id: 102, court_id: 1, booking_date: "2026-12-20", start_time: "18:00", end_time: "19:30", customer_name: "Nguyễn Minh Anh (Khách VIP)", status: "CONFIRMED", court_fee: 180000 },
  { booking_id: 103, court_id: 2, booking_date: "2026-12-20", start_time: "08:00", end_time: "10:00", customer_name: "Đỗ Thu Trang", status: "CONFIRMED", court_fee: 340000 },
  { booking_id: 104, court_id: 2, booking_date: "2026-12-20", start_time: "19:00", end_time: "21:00", customer_name: "CLB Cầu lông Thanh Xuân", status: "PENDING", court_fee: 340000 },
  { booking_id: 105, court_id: 3, booking_date: "2026-12-20", start_time: "17:00", end_time: "19:00", customer_name: "Vũ Đức Mạnh", status: "CONFIRMED", court_fee: 220000 }
];

// ============================================================================
// TẦNG ÁNH XẠ HIỂN THỊ TIẾNG VIỆT (TÁCH BIỆT TẦNG KỸ THUẬT & NGƯỜI DÙNG)
// ============================================================================

const courtTypeLabels = {
  STANDARD: "Tiêu chuẩn",
  VIP: "VIP"
};

const courtStatusLabels = {
  ACTIVE: "Đang hoạt động",
  MAINTENANCE: "Đang bảo trì",
  INACTIVE: "Ngừng hoạt động"
};

const dayTypeLabels = {
  WEEKDAY: "Thứ 2 – Thứ 6",
  WEEKEND: "Cuối tuần",
  HOLIDAY: "Ngày lễ"
};

const bookingStatusLabels = {
  PENDING: "Chờ xác nhận",
  CONFIRMED: "Đã xác nhận",
  CHECKED_IN: "Đang chơi (đã nhận sân)",
  COMPLETED: "Hoàn thành",
  CANCELLED: "Đã hủy",
  NO_SHOW: "Vắng mặt"
};

// Phiên đã hủy / vắng mặt không còn giữ sân
const holdsCourt = (b) => b.status !== "CANCELLED" && b.status !== "NO_SHOW";

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

// ============================================================================
// HÀM TIỆN ÍCH
// ============================================================================

const toMinutes = (timeStr) => {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
};

const formatVND = (amount) => Number(amount).toLocaleString("vi-VN") + " đ";

const formatDateVN = (isoDate) => {
  if (!isoDate) return "";
  const [y, m, d] = isoDate.split("-");
  return `${d}/${m}/${y}`;
};

const formatRuleCode = (ruleId) => `#BG${String(ruleId).padStart(2, "0")}`;

function showToast(message) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.classList.remove("hidden");
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => toast.classList.add("hidden"), 2800);
}

// ============================================================================
// CHUYỂN MÀN HÌNH & ĐỔI TÔNG MÀU ĐỒNG BỘ NHÓM
// ============================================================================

document.querySelectorAll(".nav-item[data-view]").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-item[data-view]").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`view-${btn.dataset.view}`).classList.add("active");
  });
});

document.querySelectorAll(".theme-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".theme-btn").forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    if (btn.dataset.theme === "blue") {
      document.body.setAttribute("data-theme", "blue");
    } else {
      document.body.removeAttribute("data-theme");
    }
  });
});

// ============================================================================
// MÀN HÌNH 1: THỐNG KÊ KPI, DANH MỤC SÂN & LƯỚI LỊCH SÂN
// ============================================================================

function renderCourtKpis() {
  const date = document.getElementById("scheduleDate").value;
  const activeCount = courts.filter((c) => c.status === "ACTIVE").length;
  const maintCount = courts.filter((c) => c.status === "MAINTENANCE").length;
  const dayBookings = bookings.filter((b) => b.booking_date === date && holdsCourt(b)).length;

  document.getElementById("courtKpis").innerHTML = `
    <div class="kpi-card"><div class="kpi-label">Tổng số sân</div><div class="kpi-value">${courts.length}</div></div>
    <div class="kpi-card"><div class="kpi-label">Sân đang hoạt động</div><div class="kpi-value accent">${activeCount}</div></div>
    <div class="kpi-card"><div class="kpi-label">Sân đang bảo trì</div><div class="kpi-value">${maintCount}</div></div>
    <div class="kpi-card"><div class="kpi-label">Lượt đặt ngày ${formatDateVN(date)}</div><div class="kpi-value accent">${dayBookings}</div></div>
  `;
}

function renderCourtsTable() {
  const q = document.getElementById("searchCourt").value.trim().toLowerCase();
  const typeFilter = document.getElementById("filterCourtType").value;
  const statusFilter = document.getElementById("filterCourtStatus").value;

  const filtered = courts.filter((c) => {
    const matchText = c.court_code.toLowerCase().includes(q) || c.court_name.toLowerCase().includes(q);
    const matchType = typeFilter === "ALL" || c.court_type === typeFilter;
    const matchStatus = statusFilter === "ALL" || c.status === statusFilter;
    return matchText && matchType && matchStatus;
  });

  const tbody = document.getElementById("courtsTableBody");
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:#64748b">Không tìm thấy sân phù hợp với bộ lọc.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((c) => {
    const typeBadge = c.court_type === "VIP"
      ? `<span class="badge badge-vip">${courtTypeLabels[c.court_type]}</span>`
      : `<span class="badge badge-std">${courtTypeLabels[c.court_type]}</span>`;

    const statusBadge = c.status === "ACTIVE"
      ? `<span class="badge badge-active">${courtStatusLabels[c.status]}</span>`
      : c.status === "MAINTENANCE"
      ? `<span class="badge badge-maint">${courtStatusLabels[c.status]}</span>`
      : `<span class="badge badge-inactive">${courtStatusLabels[c.status]}</span>`;

    const toggleLabel = c.status === "ACTIVE" ? "Khóa bảo trì" : "Mở hoạt động";

    return `
      <tr>
        <td><b>${c.court_code}</b></td>
        <td>${c.court_name}</td>
        <td>${typeBadge}</td>
        <td>${statusBadge}</td>
        <td style="color:#64748b">${c.description || "—"}</td>
        <td class="text-right">
          <button class="btn-sm" onclick="openEditCourt(${c.court_id})">Sửa</button>
          <button class="btn-sm btn-warn" onclick="toggleCourtMaintenance(${c.court_id})">${toggleLabel}</button>
        </td>
      </tr>
    `;
  }).join("");
}

function renderScheduleGrid() {
  const date = document.getElementById("scheduleDate").value;
  const dayType = document.getElementById("scheduleDayType").value;
  const hours = Array.from({ length: 17 }, (_, i) => i + 5); // 05:00 đến 22:00

  let html = `<thead><tr><th>Sân / Giờ</th>`;
  hours.forEach((h) => {
    html += `<th>${String(h).padStart(2, "0")}:00</th>`;
  });
  html += `</tr></thead><tbody>`;

  courts.forEach((c) => {
    html += `<tr><td>${c.court_code} (${courtTypeLabels[c.court_type]})</td>`;
    hours.forEach((h) => {
      const slotStart = h * 60;
      const slotEnd = (h + 1) * 60;
      const labelTime = `${String(h).padStart(2, "0")}:00 – ${String(h + 1).padStart(2, "0")}:00`;

      if (c.status !== "ACTIVE") {
        html += `<td class="slot-cell slot-maint" title="Sân đang ở trạng thái ${courtStatusLabels[c.status]}">Khóa</td>`;
        return;
      }

      // Kiểm tra giao khoảng thời gian nửa mở [start_time, end_time)
      const found = bookings.find(
        (b) =>
          b.court_id === c.court_id &&
          b.booking_date === date &&
          holdsCourt(b) &&
          slotStart < toMinutes(b.end_time) &&
          slotEnd > toMinutes(b.start_time)
      );

      if (found) {
        const cls = found.status === "PENDING" ? "slot-pending" : "slot-booked";
        const shortText = found.status === "PENDING" ? "Chờ" : "Đã đặt";
        html += `<td class="slot-cell ${cls}" onclick="showBookingSlot(${found.booking_id})" title="${escapeHtml(found.customer_name)} (${found.start_time} – ${found.end_time})">${shortText}</td>`;
      } else {
        html += `<td class="slot-cell slot-free" onclick="showFreeSlot(${c.court_id}, '${dayType}', '${labelTime}', ${slotStart}, ${slotEnd})">Trống</td>`;
      }
    });
    html += `</tr>`;
  });

  html += `</tbody>`;
  document.getElementById("scheduleGrid").innerHTML = html;
}

window.showBookingSlot = function (bookingId) {
  const b = bookings.find((x) => x.booking_id === bookingId);
  const c = courts.find((x) => x.court_id === b.court_id);
  const banner = document.getElementById("slotDetailBanner");
  banner.innerHTML = `<b>Chi tiết phiên đặt #${b.booking_id}</b> — ${c.court_code} (${c.court_name}) | Ngày <b>${formatDateVN(b.booking_date)}</b> (${b.start_time} – ${b.end_time}) | Khách hàng: <b>${escapeHtml(b.customer_name)}</b> | Tiền sân: <b>${formatVND(b.court_fee)}</b> | Trạng thái: <b>${bookingStatusLabels[b.status]}</b> <button class="btn-sm" onclick="SV3.goDetail(${b.booking_id})">Xem chi tiết phiên</button>`;
  banner.classList.remove("hidden");
};

window.showFreeSlot = function (courtId, dayType, labelTime, slotStart, slotEnd) {
  const c = courts.find((x) => x.court_id === courtId);
  const rule = pricingRules.find(
    (r) =>
      r.court_id === courtId &&
      r.day_type === dayType &&
      r.is_active &&
      slotStart >= toMinutes(r.start_time) &&
      slotEnd <= toMinutes(r.end_time)
  );
  const banner = document.getElementById("slotDetailBanner");
  const priceText = rule
    ? `Đơn giá áp dụng: <b>${formatVND(rule.price_per_hour)}/giờ</b> (theo quy tắc ${formatRuleCode(rule.rule_id)}: ${rule.start_time} – ${rule.end_time})`
    : `<i>Chưa có quy tắc giá đang áp dụng cho khung giờ này (${dayTypeLabels[dayType]}).</i>`;
  banner.innerHTML = `<b>Khung giờ trống:</b> ${c.court_code} (${c.court_name}) | Khung <b>${labelTime}</b> (${dayTypeLabels[dayType]}) — ${priceText} <button class="btn-sm" onclick="SV3.bookSlot(${courtId}, ${slotStart}, ${slotEnd})">Đặt sân khung này</button>`;
  banner.classList.remove("hidden");
};

// ============================================================================
// CRUD SÂN (Bảng Courts)
// ============================================================================

function openModal(id) {
  document.getElementById(id).classList.remove("hidden");
}

function closeModal(id) {
  document.getElementById(id).classList.add("hidden");
}

document.querySelectorAll("[data-close]").forEach((el) => {
  el.addEventListener("click", () => closeModal(el.dataset.close));
});

document.getElementById("btnAddCourt").addEventListener("click", () => {
  document.getElementById("courtModalTitle").textContent = "Thêm sân cầu lông mới";
  document.getElementById("courtForm").reset();
  document.getElementById("courtId").value = "";
  document.getElementById("courtError").classList.add("hidden");
  openModal("courtModal");
});

window.openEditCourt = function (courtId) {
  const c = courts.find((x) => x.court_id === courtId);
  document.getElementById("courtModalTitle").textContent = `Cập nhật thông tin sân ${c.court_code}`;
  document.getElementById("courtId").value = c.court_id;
  document.getElementById("courtCode").value = c.court_code;
  document.getElementById("courtName").value = c.court_name;
  document.getElementById("courtType").value = c.court_type;
  document.getElementById("courtStatus").value = c.status;
  document.getElementById("courtDesc").value = c.description || "";
  document.getElementById("courtError").classList.add("hidden");
  openModal("courtModal");
};

window.toggleCourtMaintenance = function (courtId) {
  const c = courts.find((x) => x.court_id === courtId);
  c.status = c.status === "ACTIVE" ? "MAINTENANCE" : "ACTIVE";
  document.getElementById("slotDetailBanner").classList.add("hidden");
  renderAll();
  showToast(`Đã chuyển sân ${c.court_code} sang trạng thái "${courtStatusLabels[c.status]}".`);
};

document.getElementById("courtForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("courtId").value;
  const code = document.getElementById("courtCode").value.trim().toUpperCase();
  const name = document.getElementById("courtName").value.trim();
  const type = document.getElementById("courtType").value;
  const status = document.getElementById("courtStatus").value;
  const desc = document.getElementById("courtDesc").value.trim();
  const errBox = document.getElementById("courtError");

  // Kiểm tra trùng mã sân (ánh xạ ràng buộc UNIQUE(court_code))
  const dup = courts.find((c) => c.court_code.toUpperCase() === code && String(c.court_id) !== id);
  if (dup) {
    errBox.textContent = `Mã sân "${code}" đã tồn tại trong hệ thống. Vui lòng nhập mã sân khác.`;
    errBox.classList.remove("hidden");
    return;
  }

  if (id) {
    const c = courts.find((x) => String(x.court_id) === id);
    Object.assign(c, { court_code: code, court_name: name, court_type: type, status, description: desc });
    showToast(`Đã cập nhật thông tin sân ${code}.`);
  } else {
    const newId = Math.max(0, ...courts.map((c) => c.court_id)) + 1;
    courts.push({ court_id: newId, court_code: code, court_name: name, court_type: type, status, description: desc });
    showToast(`Đã thêm mới sân ${code}.`);
  }

  document.getElementById("slotDetailBanner").classList.add("hidden");
  closeModal("courtModal");
  renderAll();
});

// ============================================================================
// MÀN HÌNH 2: BẢNG GIÁ (Bảng PricingRules) + CHẶN CHỒNG LẤN KHUNG GIỜ [)
// ============================================================================

function syncCourtDropdowns() {
  const filterSel = document.getElementById("filterRuleCourt");
  const currentFilter = filterSel.value;
  filterSel.innerHTML = `<option value="ALL">Tất cả các sân</option>` +
    courts.map((c) => `<option value="${c.court_id}">${c.court_code} — ${c.court_name}</option>`).join("");
  filterSel.value = currentFilter || "ALL";

  const modalSel = document.getElementById("ruleCourtId");
  modalSel.innerHTML = courts.map((c) => `<option value="${c.court_id}">${c.court_code} — ${c.court_name}</option>`).join("");
}

function renderPricingTable() {
  const courtFilter = document.getElementById("filterRuleCourt").value;
  const dayFilter = document.getElementById("filterRuleDay").value;
  const activeFilter = document.getElementById("filterRuleActive").value;

  const filtered = pricingRules.filter((r) => {
    const matchCourt = courtFilter === "ALL" || String(r.court_id) === courtFilter;
    const matchDay = dayFilter === "ALL" || r.day_type === dayFilter;
    const matchActive = activeFilter === "ALL" || String(r.is_active) === activeFilter;
    return matchCourt && matchDay && matchActive;
  });

  const tbody = document.getElementById("pricingTableBody");
  if (!filtered.length) {
    tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;color:#64748b">Chưa có quy tắc giá phù hợp với bộ lọc.</td></tr>`;
    return;
  }

  tbody.innerHTML = filtered.map((r) => {
    const c = courts.find((x) => x.court_id === r.court_id);
    const statusBadge = r.is_active
      ? `<span class="badge badge-active">Đang áp dụng</span>`
      : `<span class="badge badge-inactive">Tạm ngưng</span>`;

    return `
      <tr>
        <td><b>${formatRuleCode(r.rule_id)}</b></td>
        <td><b>${c ? c.court_code : "?"}</b> — ${c ? c.court_name : ""}</td>
        <td>${dayTypeLabels[r.day_type]}</td>
        <td><span class="time-pill">${r.start_time} – ${r.end_time}</span></td>
        <td><b>${formatVND(r.price_per_hour)}</b></td>
        <td>${statusBadge}</td>
        <td class="text-right">
          <button class="btn-sm" onclick="openEditRule(${r.rule_id})">Sửa</button>
          <button class="btn-sm btn-danger" onclick="deleteRule(${r.rule_id})">Xóa</button>
        </td>
      </tr>
    `;
  }).join("");
}

document.getElementById("btnAddRule").addEventListener("click", () => {
  document.getElementById("pricingModalTitle").textContent = "Thêm quy tắc bảng giá mới";
  document.getElementById("pricingForm").reset();
  document.getElementById("ruleId").value = "";
  document.getElementById("ruleActive").checked = true;
  document.getElementById("pricingError").classList.add("hidden");
  openModal("pricingModal");
});

window.openEditRule = function (ruleId) {
  const r = pricingRules.find((x) => x.rule_id === ruleId);
  document.getElementById("pricingModalTitle").textContent = `Cập nhật quy tắc giá ${formatRuleCode(r.rule_id)}`;
  document.getElementById("ruleId").value = r.rule_id;
  document.getElementById("ruleCourtId").value = r.court_id;
  document.getElementById("ruleDayType").value = r.day_type;
  document.getElementById("ruleStartTime").value = r.start_time;
  document.getElementById("ruleEndTime").value = r.end_time;
  document.getElementById("rulePrice").value = r.price_per_hour;
  document.getElementById("ruleActive").checked = r.is_active;
  document.getElementById("pricingError").classList.add("hidden");
  openModal("pricingModal");
};

window.deleteRule = function (ruleId) {
  pricingRules = pricingRules.filter((r) => r.rule_id !== ruleId);
  renderAll();
  showToast(`Đã xóa quy tắc giá ${formatRuleCode(ruleId)}.`);
};

document.getElementById("pricingForm").addEventListener("submit", (e) => {
  e.preventDefault();
  const id = document.getElementById("ruleId").value;
  const court_id = Number(document.getElementById("ruleCourtId").value);
  const day_type = document.getElementById("ruleDayType").value;
  const start_time = document.getElementById("ruleStartTime").value;
  const end_time = document.getElementById("ruleEndTime").value;
  const price_per_hour = Number(document.getElementById("rulePrice").value);
  const is_active = document.getElementById("ruleActive").checked;
  const errBox = document.getElementById("pricingError");

  // 1. Kiểm tra giờ kết thúc > giờ bắt đầu (ánh xạ chk_pricing_time_order)
  if (toMinutes(end_time) <= toMinutes(start_time)) {
    errBox.textContent = "Giờ kết thúc phải lớn hơn giờ bắt đầu. Vui lòng kiểm tra lại.";
    errBox.classList.remove("hidden");
    return;
  }

  // 2. Kiểm tra đơn giá >= 0 (ánh xạ chk_pricing_price)
  if (isNaN(price_per_hour) || price_per_hour < 0) {
    errBox.textContent = "Đơn giá thuê sân phải lớn hơn hoặc bằng 0.";
    errBox.classList.remove("hidden");
    return;
  }

  // 3. Kiểm tra chồng lấn khung giờ trên khoảng nửa mở [start_time, end_time) (ánh xạ ex_pricing_no_overlap)
  if (is_active) {
    const sNew = toMinutes(start_time);
    const eNew = toMinutes(end_time);
    const conflict = pricingRules.find(
      (r) =>
        String(r.rule_id) !== id &&
        r.is_active &&
        r.court_id === court_id &&
        r.day_type === day_type &&
        sNew < toMinutes(r.end_time) &&
        eNew > toMinutes(r.start_time)
    );
    if (conflict) {
      errBox.textContent = `Khung giờ ${start_time} – ${end_time} bị chồng lấn với quy tắc ${formatRuleCode(conflict.rule_id)} (${conflict.start_time} – ${conflict.end_time}) đang áp dụng. Vui lòng chọn khung giờ khác.`;
      errBox.classList.remove("hidden");
      return;
    }
  }

  if (id) {
    const r = pricingRules.find((x) => String(x.rule_id) === id);
    Object.assign(r, { court_id, day_type, start_time, end_time, price_per_hour, is_active });
    showToast(`Đã cập nhật quy tắc giá ${formatRuleCode(r.rule_id)}.`);
  } else {
    const newId = Math.max(0, ...pricingRules.map((r) => r.rule_id)) + 1;
    pricingRules.push({ rule_id: newId, court_id, day_type, start_time, end_time, price_per_hour, is_active });
    showToast(`Đã thêm mới quy tắc giá ${formatRuleCode(newId)}.`);
  }

  closeModal("pricingModal");
  renderAll();
});

// ============================================================================
// GẮN SỰ KIỆN LỌC & TỰ ĐỒNG BỘ LOẠI NGÀY KHI ĐỔI NGÀY XEM LỊCH
// ============================================================================

["searchCourt", "filterCourtType", "filterCourtStatus"].forEach((id) => {
  document.getElementById(id).addEventListener("input", renderCourtsTable);
});

document.getElementById("scheduleDate").addEventListener("change", (e) => {
  const picked = new Date(e.target.value + "T00:00:00");
  if (!isNaN(picked.getTime())) {
    const dayOfWeek = picked.getDay(); // 0 = Chủ nhật, 6 = Thứ 7
    document.getElementById("scheduleDayType").value = (dayOfWeek === 0 || dayOfWeek === 6) ? "WEEKEND" : "WEEKDAY";
  }
  document.getElementById("slotDetailBanner").classList.add("hidden");
  renderCourtKpis();
  renderScheduleGrid();
});

document.getElementById("scheduleDayType").addEventListener("change", () => {
  document.getElementById("slotDetailBanner").classList.add("hidden");
  renderScheduleGrid();
});

["filterRuleCourt", "filterRuleDay", "filterRuleActive"].forEach((id) => {
  document.getElementById(id).addEventListener("change", renderPricingTable);
});

function renderAll() {
  renderCourtKpis();
  renderCourtsTable();
  syncCourtDropdowns();
  renderScheduleGrid();
  renderPricingTable();
}

renderAll();