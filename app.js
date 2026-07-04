/* ==========================================================
   BayarKita — app.js
   Aplikasi frontend murni (tanpa backend). Semua transaksi
   adalah SIMULASI dan disimpan di localStorage browser.
   ========================================================== */

/* ---------------- Utility ---------------- */
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

function formatRupiah(n) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}
function pad(n) { return n < 10 ? "0" + n : "" + n; }
function nowClock() {
  const d = new Date();
  return pad(d.getHours()) + ":" + pad(d.getMinutes());
}
function randomDigits(len) {
  let s = "";
  for (let i = 0; i < len; i++) s += Math.floor(Math.random() * 10);
  return s;
}
function uid() { return "TX" + Date.now().toString().slice(-9) + randomDigits(3); }
function formatDate(iso) {
  const d = new Date(iso);
  const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}, ${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
function formatDueDate(isoDate) {
  const d = new Date(isoDate);
  const bulan = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
  return `${d.getDate()} ${bulan[d.getMonth()]} ${d.getFullYear()}`;
}

/* ---------------- Persistent state ---------------- */
const STORE_BALANCE = "bk_balance";
const STORE_HISTORY = "bk_history";
const STORE_THEME = "bk_theme";
const STORE_PAID_OVERRIDES = "bk_spp_paid";

function loadBalance() {
  const v = localStorage.getItem(STORE_BALANCE);
  if (v === null) { localStorage.setItem(STORE_BALANCE, "1850000"); return 1850000; }
  return parseInt(v, 10);
}
function saveBalance(v) { localStorage.setItem(STORE_BALANCE, String(v)); }
function loadHistory() {
  try { return JSON.parse(localStorage.getItem(STORE_HISTORY)) || []; } catch (e) { return []; }
}
function saveHistory(list) { localStorage.setItem(STORE_HISTORY, JSON.stringify(list)); }
function loadPaidOverrides() {
  try { return JSON.parse(localStorage.getItem(STORE_PAID_OVERRIDES)) || {}; } catch (e) { return {}; }
}
function savePaidOverrides(o) { localStorage.setItem(STORE_PAID_OVERRIDES, JSON.stringify(o)); }

/* ---------------- Global runtime state ---------------- */
const state = {
  view: "dashboard",
  balance: loadBalance(),
  history: loadHistory(),
  paidOverrides: loadPaidOverrides(),
  tagihan: { cat: "pln", result: null, id: null, method: null, bank: banks[0], vaNumber: null, qrInterval: null, qrSeconds: 300 },
  spp: { nim: null, data: null, selected: new Set(), method: null, bank: banks[0], vaNumber: null, qrInterval: null, qrSeconds: 300 },
  kode: { code: null, data: null, method: null, bank: banks[0], vaInterval: null },
  pulsa: { provider: null, mode: "pulsa", nominal: null, paketIdx: null, method: null, bank: banks[0], qrInterval: null, qrSeconds: 300 }
};

/* ---------------- Toast ---------------- */
function toast(msg, type = "info") {
  const stack = $("#toastStack");
  const el = document.createElement("div");
  const icon = type === "success" ? "fa-circle-check" : type === "error" ? "fa-circle-xmark" : "fa-circle-info";
  el.className = `toast ${type}`;
  el.innerHTML = `<i class="fa-solid ${icon}"></i><span>${msg}</span>`;
  stack.appendChild(el);
  requestAnimationFrame(() => el.classList.add("show"));
  setTimeout(() => {
    el.classList.remove("show");
    setTimeout(() => el.remove(), 300);
  }, 3200);
}

/* ---------------- Loading overlay ---------------- */
function showLoading(text = "Memproses...") {
  $("#loadingText").textContent = text;
  $("#loadingOverlay").classList.add("show");
}
function hideLoading() { $("#loadingOverlay").classList.remove("show"); }
function simulateProcess(text, cb, ms) {
  showLoading(text);
  setTimeout(() => { hideLoading(); cb(); }, ms || (800 + Math.random() * 700));
}

/* ---------------- Modal ---------------- */
function openModal(html) {
  $("#modalSheet").innerHTML = html;
  $("#modalOverlay").classList.add("show");
}
function closeModal() { $("#modalOverlay").classList.remove("show"); }
$("#modalOverlay").addEventListener("click", (e) => { if (e.target.id === "modalOverlay") closeModal(); });

/* ---------------- Navigation ---------------- */
function navigateTo(view) {
  state.view = view;
  $$(".view").forEach(v => v.classList.remove("active"));
  $(`#view-${view}`).classList.add("active");
  $$(".nav-item").forEach(n => n.classList.toggle("active", n.dataset.nav === view));
  $("#appBody").scrollTop = 0;
  if (view === "riwayat") renderHistory();
  if (view === "dashboard") renderDashboard();
}
document.addEventListener("click", (e) => {
  const navEl = e.target.closest("[data-nav]");
  if (navEl) {
    navigateTo(navEl.dataset.nav);
    if (navEl.dataset.cat) {
      selectCategory(navEl.dataset.cat);
    }
    if (navEl.dataset.mode === "paket") {
      setPulsaTab("paket");
    }
  }
});

/* ---------------- Theme toggle ---------------- */
function applyTheme(t) {
  document.documentElement.setAttribute("data-theme", t);
  $("#themeToggleBtn").innerHTML = t === "dark" ? '<i class="fa-solid fa-sun"></i>' : '<i class="fa-solid fa-moon"></i>';
}
let currentTheme = localStorage.getItem(STORE_THEME) || "light";
applyTheme(currentTheme);
$("#themeToggleBtn").addEventListener("click", () => {
  currentTheme = currentTheme === "light" ? "dark" : "light";
  localStorage.setItem(STORE_THEME, currentTheme);
  applyTheme(currentTheme);
});

/* ---------------- Clock ---------------- */
$("#clockLabel").textContent = nowClock();
setInterval(() => { $("#clockLabel").textContent = nowClock(); }, 30000);

/* ================================================================
   DASHBOARD
   ================================================================ */
function renderDashboard() {
  $("#balanceAmount").textContent = formatRupiah(state.balance);
  const wrap = $("#dashboardRecent");
  const recent = state.history.slice(0, 3);
  if (recent.length === 0) {
    wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-receipt"></i><p>Belum ada transaksi. Yuk mulai bayar tagihan pertamamu!</p></div>`;
    return;
  }
  wrap.innerHTML = recent.map(tx => historyRowHtml(tx)).join("");
  wrap.querySelectorAll("[data-txid]").forEach(el => el.addEventListener("click", () => showReceiptFor(el.dataset.txid)));
}
$("#topupBtn").addEventListener("click", () => {
  simulateProcess("Menambahkan saldo...", () => {
    state.balance += 100000;
    saveBalance(state.balance);
    renderDashboard();
    toast("Top up simulasi berhasil, saldo bertambah Rp100.000", "success");
  }, 900);
});

/* ================================================================
   BAYAR TAGIHAN
   ================================================================ */
function selectCategory(cat) {
  state.tagihan.cat = cat;
  $$("#catChipRow .cat-chip").forEach(c => c.classList.toggle("active", c.dataset.cat === cat));
  const meta = catMeta[cat];
  $("#tagihanIdLabel").textContent = meta.idLabel;
  $("#tagihanIdInput").placeholder = meta.placeholder;
  $("#tagihanIdInput").value = "";
  $("#tagihanIdField").classList.remove("error");
  $("#tagihanIdHint").textContent = cat === "seminar" ? "Kode referensi bisa berupa huruf & angka." : "Masukkan 8–12 digit angka.";
  $("#tagihanResultWrap").classList.add("hidden");
  $("#tagihanResultWrap").innerHTML = "";
}
$$("#catChipRow .cat-chip").forEach(chip => chip.addEventListener("click", () => selectCategory(chip.dataset.cat)));

function validateTagihanId(cat, val) {
  if (cat === "seminar") return /^[A-Za-z0-9\-]{6,20}$/.test(val);
  return /^[0-9]{8,12}$/.test(val);
}

$("#cekTagihanBtn").addEventListener("click", () => {
  const cat = state.tagihan.cat;
  const val = $("#tagihanIdInput").value.trim();
  const field = $("#tagihanIdField");
  if (!validateTagihanId(cat, val)) {
    field.classList.add("error");
    $("#tagihanIdErr").textContent = cat === "seminar"
      ? "Kode referensi 6–20 karakter (huruf/angka)."
      : "Nomor harus 8–12 digit angka.";
    return;
  }
  field.classList.remove("error");
  simulateProcess("Mengecek tagihan...", () => {
    const record = billData[cat][val];
    if (!record) {
      toast("Nomor pelanggan tidak ditemukan. Periksa kembali ID Anda.", "error");
      $("#tagihanResultWrap").classList.add("hidden");
      return;
    }
    state.tagihan.result = record;
    state.tagihan.id = val;
    state.tagihan.method = null;
    renderTagihanResult();
  });
});

function renderTagihanResult() {
  const cat = state.tagihan.cat;
  const meta = catMeta[cat];
  const r = state.tagihan.result;
  const total = r.amount + (r.fine || 0);
  const html = `
    <div class="bill-result">
      <div class="bill-result-row"><span class="lbl">${cat === "seminar" ? "Acara" : "Nama Pelanggan"}</span><span>${r.name}</span></div>
      <div class="bill-result-row"><span class="lbl">${cat === "seminar" ? "Peserta" : "Alamat / Info"}</span><span>${r.info}</span></div>
      <div class="bill-result-row"><span class="lbl">Periode</span><span>${r.period}</span></div>
      <div class="bill-result-row"><span class="lbl">Tagihan Pokok</span><span>${formatRupiah(r.amount)}</span></div>
      ${r.fine ? `<div class="bill-result-row"><span class="lbl">Denda Keterlambatan</span><span style="color:var(--red)">${formatRupiah(r.fine)}</span></div>` : ""}
      <div class="bill-result-row"><span class="lbl">Jatuh Tempo</span><span>${formatDueDate(r.due)}</span></div>
      <div class="bill-result-row total"><span>Total Bayar</span><span>${formatRupiah(total)}</span></div>
    </div>
    <div id="tagihanPaymentBlock"></div>
  `;
  $("#tagihanResultWrap").classList.remove("hidden");
  $("#tagihanResultWrap").innerHTML = html;
  $("#tagihanPaymentBlock").innerHTML = paymentBlockHtml("tag");
  wirePaymentBlock("tag", total, () => {
    return {
      type: cat,
      title: `${meta.label} — ${state.tagihan.id}`,
      detail: `${r.name} · ${r.period}`,
      amount: total,
      lines: [
        { label: cat === "seminar" ? "Acara" : "ID Pelanggan", value: cat === "seminar" ? r.name : state.tagihan.id },
        { label: "Nama", value: r.name },
        { label: "Periode", value: r.period }
      ]
    };
  }, "tagihan");
}

/* ================================================================
   PAYMENT BLOCK (dipakai ulang di Tagihan / SPP / Kode / Pulsa)
   ================================================================ */
function paymentBlockHtml(prefix) {
  return `
    <div class="section-title"><h3>Metode Pembayaran</h3></div>
    <div class="method-tabs" id="${prefix}-methodTabs">
      <div class="method-tab active" data-method="va"><i class="fa-solid fa-building-columns"></i>Virtual Account</div>
      <div class="method-tab" data-method="qris"><i class="fa-solid fa-qrcode"></i>QRIS</div>
      <div class="method-tab" data-method="teller"><i class="fa-solid fa-store"></i>Teller</div>
    </div>

    <div class="method-panel active" id="${prefix}-panel-va">
      <div class="bank-select-row" id="${prefix}-bankRow">
        ${banks.map((b, i) => `<div class="bank-pill ${i === 0 ? "active" : ""}" data-bank="${b}">${b}</div>`).join("")}
      </div>
      <div class="va-box">
        <div style="font-size:11px; color:var(--muted);">Nomor Virtual Account <span id="${prefix}-vaBankLabel">${banks[0]}</span></div>
        <div class="va-num" id="${prefix}-vaNum">••••••••••••</div>
        <div style="font-size:10.5px; color:var(--muted);">Klik "Bayar Sekarang" untuk generate &amp; simulasikan transfer</div>
      </div>
    </div>

    <div class="method-panel" id="${prefix}-panel-qris">
      <div class="qr-wrap">
        <div id="${prefix}-qrcodeBox"></div>
        <div class="qr-timer" id="${prefix}-qrTimer">05:00</div>
        <div style="font-size:11px; color:var(--muted); margin-top:4px;">Scan menggunakan aplikasi m-banking / e-wallet apa saja</div>
      </div>
    </div>

    <div class="method-panel" id="${prefix}-panel-teller">
      <div class="va-box" style="margin-bottom:10px;">
        <div style="font-size:11px; color:var(--muted);">Kode Pembayaran</div>
        <div class="va-num" id="${prefix}-tellerCode">${randomDigits(10)}</div>
      </div>
      <div class="card">
        ${tellerLocations.map(l => `<div class="teller-loc"><i class="fa-solid fa-location-dot"></i><div><strong style="font-size:12px;">${l.name}</strong><div style="color:var(--muted); font-size:11px;">${l.addr}</div></div></div>`).join("")}
      </div>
    </div>

    <button class="btn btn-primary mt-16" id="${prefix}-payBtn"><i class="fa-solid fa-lock"></i> Bayar Sekarang</button>
  `;
}

function wirePaymentBlock(prefix, amount, buildTxMeta, storeKey) {
  const st = state[storeKey];
  st.method = "va";
  st.bank = banks[0];

  const tabs = $$(`#${prefix}-methodTabs .method-tab`);
  tabs.forEach(tab => tab.addEventListener("click", () => {
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    const m = tab.dataset.method;
    st.method = m;
    ["va", "qris", "teller"].forEach(name => {
      $(`#${prefix}-panel-${name}`).classList.toggle("active", name === m);
    });
    if (m === "qris") startQrTimer(prefix, storeKey);
    else stopQrTimer(storeKey);
  }));

  $$(`#${prefix}-bankRow .bank-pill`).forEach(pill => pill.addEventListener("click", () => {
    $$(`#${prefix}-bankRow .bank-pill`).forEach(p => p.classList.remove("active"));
    pill.classList.add("active");
    st.bank = pill.dataset.bank;
    $(`#${prefix}-vaBankLabel`).textContent = st.bank;
  }));

  renderQr(prefix, amount);

  $(`#${prefix}-payBtn`).addEventListener("click", () => {
    if (!st.method) { toast("Silakan pilih metode pembayaran terlebih dahulu.", "error"); return; }
    stopQrTimer(storeKey);
    simulateProcess("Memproses pembayaran...", () => {
      const meta = buildTxMeta();
      const methodLabel = st.method === "va" ? `Virtual Account ${st.bank}` : st.method === "qris" ? "QRIS" : "Teller / Kasir";
      if (st.method === "va" && !st.vaNumber) {
        st.vaNumber = bankCode(st.bank) + randomDigits(10);
      }
      const tx = {
        id: uid(),
        type: meta.type,
        title: meta.title,
        detail: meta.detail,
        amount: meta.amount,
        method: methodLabel,
        refCode: st.method === "va" ? st.vaNumber : st.method === "qris" ? "QRIS-" + randomDigits(8) : $(`#${prefix}-tellerCode`) ? $(`#${prefix}-tellerCode`).textContent : randomDigits(8),
        status: "success",
        date: new Date().toISOString(),
        lines: meta.lines || []
      };
      state.history.unshift(tx);
      saveHistory(state.history);
      showReceipt(tx);
      toast("Pembayaran berhasil!", "success");
      if (meta.onSuccess) meta.onSuccess();
    }, 1100 + Math.random() * 600);
  });
}

function bankCode(bank) {
  const codes = { BCA: "014", BNI: "009", Mandiri: "008", BRI: "002", Permata: "013" };
  return codes[bank] || "999";
}

function renderQr(prefix, amount) {
  const box = $(`#${prefix}-qrcodeBox`);
  if (!box) return;
  box.innerHTML = "";
  try {
    new QRCode(box, { text: `BAYARKITA|${uid()}|${amount}`, width: 150, height: 150, colorDark: "#0B3B32", colorLight: "#ffffff" });
  } catch (e) { box.innerHTML = `<div style="width:150px;height:150px;display:flex;align-items:center;justify-content:center;background:#eee;border-radius:8px;">QR</div>`; }
}
function startQrTimer(prefix, storeKey) {
  const st = state[storeKey];
  stopQrTimer(storeKey);
  st.qrSeconds = 300;
  const timerEl = $(`#${prefix}-qrTimer`);
  if (!timerEl) return;
  st.qrInterval = setInterval(() => {
    st.qrSeconds--;
    if (st.qrSeconds <= 0) { stopQrTimer(storeKey); timerEl.textContent = "Kedaluwarsa"; return; }
    const m = Math.floor(st.qrSeconds / 60), s = st.qrSeconds % 60;
    timerEl.textContent = `${pad(m)}:${pad(s)}`;
  }, 1000);
}
function stopQrTimer(storeKey) {
  const st = state[storeKey];
  if (st.qrInterval) { clearInterval(st.qrInterval); st.qrInterval = null; }
}

/* ================================================================
   SPP
   ================================================================ */
$$("[data-spptab]").forEach(tab => tab.addEventListener("click", () => {
  $$("[data-spptab]").forEach(t => t.classList.remove("active"));
  tab.classList.add("active");
  const mode = tab.dataset.spptab;
  $("#sppPanelNim").classList.toggle("hidden", mode !== "nim");
  $("#sppPanelKode").classList.toggle("hidden", mode !== "kode");
}));

$("#cekNimBtn").addEventListener("click", () => {
  const val = $("#nimInput").value.trim();
  if (!/^[0-9]{9,12}$/.test(val)) {
    toast("Format NIM tidak valid. Gunakan 9–12 digit angka.", "error");
    return;
  }
  simulateProcess("Mengambil data akademik...", () => {
    const rec = billData.spp[val];
    if (!rec) {
      toast("NIM tidak terdaftar di sistem BayarKita.", "error");
      $("#sppListWrap").classList.add("hidden");
      return;
    }
    state.spp.nim = val;
    state.spp.data = rec;
    state.spp.selected = new Set();
    renderSppList();
  });
});

function renderSppList() {
  const rec = state.spp.data;
  const nim = state.spp.nim;
  const overrides = state.paidOverrides;
  const itemsHtml = rec.items.map(it => {
    const key = `${nim}-${it.no}`;
    const isPaid = it.status === "paid" || overrides[key];
    const checked = state.spp.selected.has(it.no);
    return `
      <div class="spp-item ${isPaid ? "paid" : ""}" data-no="${it.no}">
        <div class="spp-check ${checked ? "checked" : ""}" data-checkno="${it.no}" ${isPaid ? "data-disabled='1'" : ""}>
          ${isPaid ? '<i class="fa-solid fa-check"></i>' : (checked ? '<i class="fa-solid fa-check"></i>' : "")}
        </div>
        <div class="row-main">
          <div class="row-title" style="font-size:12.5px;">${it.desc}</div>
          <span class="status-pill ${isPaid ? "status-lunas" : "status-belum"}">${isPaid ? "Lunas" : "Belum Lunas"}</span>
        </div>
        <div class="row-amt">${formatRupiah(it.amount)}</div>
      </div>`;
  }).join("");

  $("#sppListWrap").classList.remove("hidden");
  $("#sppListWrap").innerHTML = `
    <div class="card" style="margin-bottom:14px;">
      <div class="row-title">${rec.name}</div>
      <div class="row-sub">${rec.prodi} · NIM ${nim} · ${rec.semester}</div>
    </div>
    <div class="section-title"><h3>Daftar Cicilan</h3><span>${rec.items.length} item</span></div>
    <div id="sppItemsList">${itemsHtml}</div>
    <div class="spp-summary-bar">
      <div class="bill-result-row total" style="border:none; padding:0 0 10px;"><span>Total Dipilih</span><span id="sppTotalLabel">Rp0</span></div>
      <button class="btn btn-primary" id="sppPayBtn" disabled><i class="fa-solid fa-lock"></i> Bayar Cicilan Terpilih</button>
    </div>
    <div id="sppPaymentBlock" class="mt-16"></div>
  `;

  $$("#sppItemsList .spp-check").forEach(chk => chk.addEventListener("click", () => {
    if (chk.dataset.disabled) { toast("Cicilan ini sudah lunas.", "info"); return; }
    const no = parseInt(chk.dataset.checkno, 10);
    if (state.spp.selected.has(no)) state.spp.selected.delete(no); else state.spp.selected.add(no);
    renderSppList();
    // re-focus payment block if it was open
  }));

  updateSppTotal();
}

function updateSppTotal() {
  const rec = state.spp.data;
  let total = 0;
  rec.items.forEach(it => { if (state.spp.selected.has(it.no)) total += it.amount; });
  const label = $("#sppTotalLabel");
  const btn = $("#sppPayBtn");
  if (label) label.textContent = formatRupiah(total);
  if (btn) {
    btn.disabled = total <= 0;
    btn.onclick = () => {
      $("#sppPaymentBlock").innerHTML = paymentBlockHtml("spp");
      wirePaymentBlock("spp", total, () => {
        const rec2 = state.spp.data;
        const selectedList = rec2.items.filter(it => state.spp.selected.has(it.no));
        return {
          type: "spp",
          title: `SPP — ${rec2.name}`,
          detail: `${selectedList.length} cicilan · ${rec2.semester}`,
          amount: total,
          lines: [
            { label: "NIM", value: state.spp.nim },
            { label: "Nama", value: rec2.name },
            { label: "Jumlah Cicilan", value: `${selectedList.length} item` }
          ],
          onSuccess: () => {
            selectedList.forEach(it => { state.paidOverrides[`${state.spp.nim}-${it.no}`] = true; });
            savePaidOverrides(state.paidOverrides);
            state.spp.selected = new Set();
            renderSppList();
          }
        };
      }, "spp");
      $("#sppPaymentBlock").scrollIntoView({ behavior: "smooth", block: "start" });
    };
  }
}

/* --- SPP: cari via kode tagihan --- */
$("#cekKodeBtn").addEventListener("click", () => {
  const val = $("#kodeInput").value.trim();
  if (!/^[0-9]{6,20}$/.test(val)) { toast("Format kode tagihan tidak valid.", "error"); return; }
  simulateProcess("Mencari kode tagihan...", () => {
    const rec = billData.billCodes[val];
    if (!rec) {
      toast("Kode tagihan tidak ditemukan.", "error");
      $("#kodeResultWrap").classList.add("hidden");
      return;
    }
    state.kode.code = val;
    state.kode.data = rec;
    renderKodeResult();
  });
});

function renderKodeResult() {
  const r = state.kode.data;
  const code = state.kode.code;
  const isLunas = r.status === "Lunas";
  let html = `
    <div class="bill-result">
      <div class="bill-result-row"><span class="lbl">No. Tagihan</span><span>${code}</span></div>
      <div class="bill-result-row"><span class="lbl">Deskripsi</span><span>${r.desc}</span></div>
      <div class="bill-result-row"><span class="lbl">Semester</span><span>${r.semester}</span></div>
      <div class="bill-result-row"><span class="lbl">Nama</span><span>${r.name}</span></div>
      <div class="bill-result-row total"><span>Status</span><span class="status-pill ${isLunas ? "status-lunas" : "status-belum"}">${r.status}</span></div>
    </div>
  `;
  if (isLunas) {
    html += `<div class="empty-state"><i class="fa-solid fa-circle-check" style="color:#1D8348;"></i><p>Tagihan ini sudah lunas. Tidak ada pembayaran yang perlu dilakukan.</p></div>`;
  } else {
    html += `<div class="bill-result-row" style="justify-content:flex-start; gap:8px; margin-bottom:12px;"><span class="lbl">Total Bayar</span><strong>${formatRupiah(r.amount)}</strong></div><div id="kodePaymentBlock"></div>`;
  }
  $("#kodeResultWrap").classList.remove("hidden");
  $("#kodeResultWrap").innerHTML = html;
  if (!isLunas) {
    $("#kodePaymentBlock").innerHTML = paymentBlockHtml("kode");
    wirePaymentBlock("kode", r.amount, () => ({
      type: "spp",
      title: `${r.desc} — ${code}`,
      detail: `${r.name} · Semester ${r.semester}`,
      amount: r.amount,
      lines: [{ label: "No. Tagihan", value: code }, { label: "Deskripsi", value: r.desc }, { label: "Nama", value: r.name }],
      onSuccess: () => { billData.billCodes[code].status = "Lunas"; }
    }), "kode");
  }
}

/* ================================================================
   PULSA & PAKET DATA
   ================================================================ */
function renderProviderGrid() {
  $("#providerGrid").innerHTML = providers.map(p => `
    <div class="provider-card" data-provider="${p.id}">
      <div class="provider-logo" style="background:${p.color}; ${p.dark ? "color:#3a2c00;" : ""}">${p.name.slice(0, 2).toUpperCase()}</div>
      <span>${p.name}</span>
    </div>`).join("");
  $$("#providerGrid .provider-card").forEach(card => card.addEventListener("click", () => {
    selectProvider(card.dataset.provider, true);
  }));
}
function selectProvider(id, manual) {
  state.pulsa.provider = id;
  $$("#providerGrid .provider-card").forEach(c => c.classList.toggle("active", c.dataset.provider === id));
  if (state.pulsa.mode === "paket") renderPaketList();
  if (manual) $("#providerDetect").textContent = "";
}
function renderNominalGrid() {
  $("#nominalGrid").innerHTML = pulsaNominals.map(n => `<div class="nominal-item" data-nominal="${n}">${formatRupiah(n)}</div>`).join("");
  $$("#nominalGrid .nominal-item").forEach(el => el.addEventListener("click", () => {
    $$("#nominalGrid .nominal-item").forEach(e => e.classList.remove("active"));
    el.classList.add("active");
    state.pulsa.nominal = parseInt(el.dataset.nominal, 10);
    $("#customNominal").value = "";
  }));
}
function renderPaketList() {
  const wrap = $("#pulsaPanelPaket");
  if (!state.pulsa.provider) { wrap.innerHTML = `<div class="hint">Pilih provider terlebih dahulu.</div>`; return; }
  const list = paketDataOptions[state.pulsa.provider];
  wrap.innerHTML = list.map((p, i) => `
    <div class="paket-item ${state.pulsa.paketIdx === i ? "active" : ""}" data-idx="${i}">
      <div><div style="font-weight:700; font-size:12.5px;">${p.desc}</div></div>
      <div style="font-family:var(--font-mono); font-weight:700; font-size:12.5px;">${formatRupiah(p.price)}</div>
    </div>`).join("");
  $$("#pulsaPanelPaket .paket-item").forEach(el => el.addEventListener("click", () => {
    state.pulsa.paketIdx = parseInt(el.dataset.idx, 10);
    renderPaketList();
  }));
}
function setPulsaTab(mode) {
  state.pulsa.mode = mode;
  $$("[data-pulsatab]").forEach(t => t.classList.toggle("active", t.dataset.pulsatab === mode));
  $("#pulsaPanelNominal").classList.toggle("hidden", mode !== "pulsa");
  $("#pulsaPanelPaket").classList.toggle("hidden", mode !== "paket");
  if (mode === "paket") renderPaketList();
}
$$("[data-pulsatab]").forEach(t => t.addEventListener("click", () => setPulsaTab(t.dataset.pulsatab)));

$("#phoneInput").addEventListener("input", (e) => {
  let v = e.target.value.replace(/[^0-9]/g, "");
  e.target.value = v;
  $("#phoneErr").parentElement.classList.remove("error");
  if (v.startsWith("0") && v.length >= 4) {
    const prefix = v.slice(1, 4);
    const detected = providerPrefixMap[prefix];
    if (detected) {
      selectProvider(detected, false);
      const name = providers.find(p => p.id === detected).name;
      $("#providerDetect").textContent = `Terdeteksi otomatis: ${name}`;
    } else {
      $("#providerDetect").textContent = "";
    }
  } else {
    $("#providerDetect").textContent = "";
  }
});
$("#customNominal").addEventListener("input", (e) => {
  const v = e.target.value.replace(/[^0-9]/g, "");
  e.target.value = v;
  if (v) {
    $$("#nominalGrid .nominal-item").forEach(el => el.classList.remove("active"));
    state.pulsa.nominal = parseInt(v, 10);
  }
});

$("#cekPulsaBtn").addEventListener("click", () => {
  const phone = $("#phoneInput").value.trim();
  const phoneField = $("#phoneInput").parentElement;
  if (!/^08[0-9]{8,11}$/.test(phone)) {
    phoneField.classList.add("error");
    return;
  }
  phoneField.classList.remove("error");
  if (!state.pulsa.provider) { toast("Pilih provider terlebih dahulu.", "error"); return; }

  let amount, desc;
  if (state.pulsa.mode === "pulsa") {
    if (!state.pulsa.nominal) { toast("Pilih nominal pulsa atau isi nominal custom.", "error"); return; }
    amount = state.pulsa.nominal;
    desc = `Pulsa ${formatRupiah(amount)}`;
  } else {
    if (state.pulsa.paketIdx === null) { toast("Pilih paket data terlebih dahulu.", "error"); return; }
    const paket = paketDataOptions[state.pulsa.provider][state.pulsa.paketIdx];
    amount = paket.price;
    desc = `Paket Data ${paket.desc}`;
  }
  const providerName = providers.find(p => p.id === state.pulsa.provider).name;
  state.pulsa.phone = phone;
  renderPulsaPreview(phone, providerName, desc, amount);
});

function renderPulsaPreview(phone, providerName, desc, amount) {
  $("#pulsaPreviewWrap").classList.remove("hidden");
  $("#pulsaPreviewWrap").innerHTML = `
    <div class="bill-result">
      <div class="bill-result-row"><span class="lbl">Nomor Tujuan</span><span>${phone}</span></div>
      <div class="bill-result-row"><span class="lbl">Provider</span><span>${providerName}</span></div>
      <div class="bill-result-row"><span class="lbl">Item</span><span>${desc}</span></div>
      <div class="bill-result-row total"><span>Total Bayar</span><span>${formatRupiah(amount)}</span></div>
    </div>
    <div id="pulsaPaymentBlock"></div>
  `;
  $("#pulsaPaymentBlock").innerHTML = paymentBlockHtml("pulsa");
  wirePaymentBlock("pulsa", amount, () => ({
    type: "pulsa",
    title: `${desc} — ${providerName}`,
    detail: phone,
    amount: amount,
    lines: [{ label: "Nomor Tujuan", value: phone }, { label: "Provider", value: providerName }, { label: "Item", value: desc }]
  }), "pulsa");
  $("#pulsaPreviewWrap").scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ================================================================
   RECEIPT (bukti pembayaran)
   ================================================================ */
function showReceipt(tx) { openModal(receiptHtml(tx)); wireReceiptActions(tx); }
function showReceiptFor(txId) {
  const tx = state.history.find(t => t.id === txId);
  if (tx) showReceipt(tx);
}
function receiptHtml(tx) {
  return `
    <div class="modal-handle"></div>
    <div class="print-area">
      <div class="receipt" id="receiptPrintable">
        <div class="receipt-brand"><h4>BayarKita</h4><span>Bukti Pembayaran Simulasi</span></div>
        <div class="receipt-status">
          <div class="check-circ"><i class="fa-solid fa-check"></i></div>
          <strong>Pembayaran Berhasil</strong>
        </div>
        <div class="receipt-amt">${formatRupiah(tx.amount)}</div>
        <div class="perforation"></div>
        <div class="receipt-line"><span>No. Transaksi</span><span>${tx.id}</span></div>
        <div class="receipt-line"><span>Layanan</span><span>${tx.title}</span></div>
        ${tx.lines.map(l => `<div class="receipt-line"><span>${l.label}</span><span>${l.value}</span></div>`).join("")}
        <div class="receipt-line"><span>Metode</span><span>${tx.method}</span></div>
        <div class="receipt-line"><span>Kode Referensi</span><span>${tx.refCode}</span></div>
        <div class="receipt-line"><span>Waktu</span><span>${formatDate(tx.date)}</span></div>
      </div>
    </div>
    <div class="receipt-actions">
      <button class="btn btn-outline btn-sm" style="flex:1;" id="btnPrintReceipt"><i class="fa-solid fa-print"></i> Cetak</button>
      <button class="btn btn-outline btn-sm" style="flex:1;" id="btnPdfReceipt"><i class="fa-solid fa-file-pdf"></i> PDF</button>
      <button class="btn btn-primary btn-sm" style="flex:1;" id="btnCloseReceipt">Selesai</button>
    </div>
  `;
}
function wireReceiptActions(tx) {
  $("#btnCloseReceipt").addEventListener("click", () => { closeModal(); renderHistory(); renderDashboard(); });
  $("#btnPrintReceipt").addEventListener("click", () => window.print());
  $("#btnPdfReceipt").addEventListener("click", () => {
    try {
      const { jsPDF } = window.jspdf;
      const doc = new jsPDF({ unit: "pt", format: [320, 500] });
      doc.setFontSize(14); doc.text("BayarKita - Bukti Pembayaran", 20, 30);
      doc.setFontSize(10);
      let y = 55;
      const rows = [["No. Transaksi", tx.id], ["Layanan", tx.title], ...tx.lines.map(l => [l.label, String(l.value)]), ["Metode", tx.method], ["Kode Referensi", tx.refCode], ["Total", formatRupiah(tx.amount)], ["Waktu", formatDate(tx.date)]];
      rows.forEach(r => { doc.text(`${r[0]}: ${r[1]}`, 20, y); y += 16; });
      doc.save(`${tx.id}.pdf`);
      toast("Struk PDF berhasil diunduh.", "success");
    } catch (e) { toast("Gagal membuat PDF.", "error"); }
  });
}

/* ================================================================
   RIWAYAT
   ================================================================ */
const typeIconMap = {
  pln: { ic: "fa-bolt", color: "#F2B84B" },
  pdam: { ic: "fa-droplet", color: "#4AA3D9" },
  internet: { ic: "fa-wifi", color: "#8B6FE3" },
  seminar: { ic: "fa-ticket", color: "#E36F9E" },
  spp: { ic: "fa-graduation-cap", color: "#189B82" },
  pulsa: { ic: "fa-mobile-screen", color: "#D9634A" }
};
function historyRowHtml(tx) {
  const meta = typeIconMap[tx.type] || { ic: "fa-receipt", color: "#7C8B87" };
  return `
    <div class="row-list-item" data-txid="${tx.id}" style="cursor:pointer;">
      <div class="row-ic" style="background:${meta.color};"><i class="fa-solid ${meta.ic}"></i></div>
      <div class="row-main">
        <div class="row-title">${tx.title}</div>
        <div class="row-sub">${formatDate(tx.date)} · ${tx.method}</div>
        <span class="status-pill status-${tx.status === "success" ? "success" : "pending"}">${tx.status === "success" ? "Berhasil" : "Diproses"}</span>
      </div>
      <div class="row-amt">${formatRupiah(tx.amount)}</div>
    </div>`;
}
function renderHistory() {
  const typeF = $("#filterType").value;
  const statusF = $("#filterStatus").value;
  let list = state.history.filter(tx => (typeF === "all" || tx.type === typeF) && (statusF === "all" || tx.status === statusF));
  $("#riwayatCount").textContent = `${state.history.length} transaksi`;
  const wrap = $("#historyList");
  if (list.length === 0) {
    wrap.innerHTML = `<div class="empty-state"><i class="fa-solid fa-inbox"></i><p>Tidak ada transaksi yang cocok dengan filter ini.</p></div>`;
    return;
  }
  wrap.innerHTML = list.map(tx => historyRowHtml(tx)).join("");
  wrap.querySelectorAll("[data-txid]").forEach(el => el.addEventListener("click", () => showReceiptFor(el.dataset.txid)));
}
$("#filterType").addEventListener("change", renderHistory);
$("#filterStatus").addEventListener("change", renderHistory);
$("#clearHistoryBtn").addEventListener("click", () => {
  if (state.history.length === 0) { toast("Riwayat sudah kosong.", "info"); return; }
  openModal(`
    <div class="modal-handle"></div>
    <div class="modal-title">Hapus semua riwayat?</div>
    <div class="modal-sub">Tindakan ini tidak dapat dibatalkan. Semua data transaksi simulasi akan dihapus dari perangkat ini.</div>
    <div class="receipt-actions">
      <button class="btn btn-outline btn-sm" style="flex:1;" id="cancelClear">Batal</button>
      <button class="btn btn-danger-outline btn-sm" style="flex:1;" id="confirmClear"><i class="fa-solid fa-trash"></i> Hapus</button>
    </div>
  `);
  $("#cancelClear").addEventListener("click", closeModal);
  $("#confirmClear").addEventListener("click", () => {
    state.history = [];
    saveHistory(state.history);
    closeModal();
    renderHistory();
    renderDashboard();
    toast("Riwayat transaksi berhasil dihapus.", "success");
  });
});

/* ================================================================
   INIT
   ================================================================ */
function init() {
  selectCategory("pln");
  renderProviderGrid();
  renderNominalGrid();
  renderDashboard();
  renderHistory();
}
init();
