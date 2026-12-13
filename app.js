/* SumbaSuite engine v1 — CRUD generik + dashboard + POS + integrasi + backup.
   Konfigurasi domain per aplikasi ada di config.js (window.APP_CONFIG). */
(function () {
  "use strict";
  var cfg = window.APP_CONFIG;
  if (!cfg) { document.body.innerHTML = "<p style='padding:24px'>config.js tidak ditemukan.</p>"; return; }

  var DB_KEY = cfg.storageKey || ("sumbasuite-" + cfg.slug + "-v1");
  var COLLECTIONS = cfg.collections || [];
  var colByKey = {};
  COLLECTIONS.forEach(function (c) { colByKey[c.key] = c; });
  var DEFAULT_TIPS = [
    "Utamakan aplikasi yang punya mode offline / hemat data — sinyal di pedalaman Sumba tidak stabil.",
    "Pilih pembayaran via QRIS / virtual account / transfer lokal, bukan kartu kredit USD.",
    "Pastikan ada dukungan bahasa Indonesia (chat WhatsApp) agar cepat dibantu saat ada kendala.",
    "Uji dulu sinyal provider di lokasi usaha — Telkomsel umumnya paling kuat di pedalaman Sumba."
  ];

  /* ---------- helpers ---------- */
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (m) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m];
    });
  }
  function uid(p) { return (p || "id") + Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4); }
  function num(v) { var n = parseFloat(String(v || "").replace(/[^\d.-]/g, "")); return isNaN(n) ? 0 : n; }
  var rp = new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 });
  function fmtMoney(v) { return rp.format(num(v)); }
  function today() { var d = new Date(); return toISO(d); }
  function toISO(d) {
    var m = String(d.getMonth() + 1).padStart(2, "0"), day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }
  function addDays(iso, n) { var d = new Date(iso + "T00:00:00"); if (isNaN(d)) return iso; d.setDate(d.getDate() + n); return toISO(d); }
  function fmtDate(iso) {
    if (!iso || !/^\d{4}-\d{2}-\d{2}/.test(String(iso))) return esc(iso);
    var d = new Date(String(iso).slice(0, 10) + "T00:00:00");
    return d.toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });
  }
  function sumRows(rows, field) { return rows.reduce(function (a, r) { return a + num(r[field]); }, 0); }
  var H = { esc: esc, uid: uid, num: num, fmtMoney: fmtMoney, fmtDate: fmtDate, today: today, addDays: addDays, sum: sumRows };

  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function seedState() {
    var cols = {};
    COLLECTIONS.forEach(function (c) { cols[c.key] = clone(c.seed || []); });
    return { collections: cols, settings: clone(cfg.profile || {}), integrations: {} };
  }
  function load() {
    try {
      var raw = localStorage.getItem(DB_KEY); if (!raw) return null;
      var s = JSON.parse(raw);
      if (!s || typeof s !== "object" || !s.collections) return null;
      COLLECTIONS.forEach(function (c) { if (!Array.isArray(s.collections[c.key])) s.collections[c.key] = clone(c.seed || []); });
      s.settings = Object.assign({}, cfg.profile || {}, s.settings || {});
      s.integrations = s.integrations || {};
      return s;
    } catch (e) { return null; }
  }
  var state = load() || seedState();
  function save() {
    try {
      localStorage.setItem(DB_KEY, JSON.stringify(state));
      var t = new Date();
      document.getElementById("saveStatus").textContent = "Tersimpan lokal • " + String(t.getHours()).padStart(2, "0") + ":" + String(t.getMinutes()).padStart(2, "0");
    } catch (e) { toast("Penyimpanan lokal penuh/gagal. Segera Backup JSON.", true); }
  }
  function rows(key) { return state.collections[key] || []; }

  /* ---------- toast & modal ---------- */
  function toast(msg, isErr) {
    var box = document.getElementById("toastRoot");
    var el = document.createElement("div"); el.className = "toast" + (isErr ? " err" : ""); el.textContent = msg;
    box.appendChild(el); setTimeout(function () { el.remove(); }, 3400);
  }
  var confirmResolver = null;
  function openModal(html) { document.getElementById("modalRoot").innerHTML = '<div class="modal-back"><div class="modal" role="dialog">' + html + "</div></div>"; }
  function closeModal() { document.getElementById("modalRoot").innerHTML = ""; if (confirmResolver) { var r = confirmResolver; confirmResolver = null; r(false); } }
  function confirmDlg(title, msg, okLabel) {
    return new Promise(function (resolve) {
      confirmResolver = resolve;
      openModal("<h3>" + esc(title) + "</h3><p class='desc'>" + esc(msg) + "</p>" +
        "<div class='modal-actions'><button type='button' class='btn ghost' data-action='confirm-no'>" + "Batal" + "</button>" +
        "<button type='button' class='btn' data-action='confirm-yes'>" + esc(okLabel || "Ya, lanjutkan") + "</button></div>");
    });
  }

  /* ---------- branding & nav ---------- */
  function applyBrand() {
    document.title = cfg.name + " — SumbaSuite";
    document.getElementById("brandName").textContent = cfg.name;
    document.getElementById("brandTagline").textContent = cfg.tagline || "SumbaSuite";
    document.getElementById("brandMark").textContent = (cfg.name || "S").charAt(0).toUpperCase();
    if (cfg.accent) document.documentElement.style.setProperty("--accent", cfg.accent);
    if (cfg.accentDark) document.documentElement.style.setProperty("--accent-dark", cfg.accentDark);
  }
  function route() { return (location.hash || "#/dashboard").replace("#/", ""); }
  function renderNav() {
    var r = route(), html = "";
    html += '<button data-action="go" data-arg="dashboard" class="' + (r === "dashboard" ? "active" : "") + '"><span class="nicon">D</span>Dashboard</button>';
    if (cfg.pos) html += '<button data-action="go" data-arg="pos" class="' + (r === "pos" ? "active" : "") + '"><span class="nicon">K</span>Kasir / POS</button>';
    COLLECTIONS.forEach(function (c) {
      html += '<button data-action="go" data-arg="' + esc(c.key) + '" class="' + (r === c.key ? "active" : "") + '"><span class="nicon">' + esc((c.icon || c.title || "?").charAt(0)) + "</span>" + esc(c.title) + "</button>";
    });
    html += '<button data-action="go" data-arg="integrations" class="' + (r === "integrations" ? "active" : "") + '"><span class="nicon">I</span>Integrasi SaaS</button>';
    html += '<button data-action="go" data-arg="settings" class="' + (r === "settings" ? "active" : "") + '"><span class="nicon">P</span>Pengaturan & Backup</button>';
    document.getElementById("nav").innerHTML = html;
  }
  function setHeader(title, sub) {
    document.getElementById("pageTitle").textContent = title;
    document.getElementById("pageSub").textContent = sub || "";
  }

  /* ---------- formatting sel ---------- */
  function toneFor(v) {
    var s = String(v || "").toLowerCase();
    if (/(lunas|selesai|aktif|berhasil|hadir|sehat|dibayar|terkirim)/.test(s)) return "ok";
    if (/(menunggu|pending|proses|jadwal|belum)/.test(s)) return "warn";
    if (/(batal|tidak|rusak|meninggal|sakit|macet)/.test(s)) return "bad";
    return "";
  }
  function cellVal(field, row) {
    var v = row[field.name];
    if (v === undefined || v === null || v === "") return '<span class="muted">—</span>';
    if (field.type === "money") return esc(fmtMoney(v));
    if (field.type === "date") return esc(fmtDate(v));
    if (field.type === "select") return '<span class="badge" data-tone="' + toneFor(v) + '">' + esc(v) + "</span>";
    return esc(v);
  }
  function firstField(c) { return c.fields[0]; }
  function phoneOf(c, row) {
    for (var i = 0; i < c.fields.length; i++) {
      if (c.fields[i].type === "tel") { var d = String(row[c.fields[i].name] || "").replace(/[^\d]/g, ""); if (d) return d.charAt(0) === "0" ? "62" + d.slice(1) : d; }
    }
    return "";
  }
  function waLink(c, row) {
    var p = phoneOf(c, row); if (!p) return "";
    var titleField = firstField(c);
    var msg = cfg.whatsappMessage ? cfg.whatsappMessage(row, c, H) :
      "Halo, terkait " + (row[titleField.name] || "data kami") + " — " + cfg.name + ".";
    return "https://wa.me/" + p + "?text=" + encodeURIComponent(msg);
  }

  /* ---------- Dashboard ---------- */
  function safeCall(fn, arg) { try { return fn ? fn(state, H, arg) : null; } catch (e) { console.error(e); return null; } }
  function defaultChart() {
    for (var i = 0; i < COLLECTIONS.length; i++) {
      var c = COLLECTIONS[i];
      var moneyF = c.fields.filter(function (f) { return f.type === "money"; })[0];
      var groupF = c.fields.filter(function (f) { return f.type === "select"; })[0];
      if (moneyF && groupF) {
        var map = {};
        rows(c.key).forEach(function (r) { var k = String(r[groupF.name] || "(kosong)"); map[k] = (map[k] || 0) + num(r[moneyF.name]); });
        var out = Object.keys(map).map(function (k) { return { label: k, value: map[k] }; });
        if (out.length) return out;
      }
    }
    return COLLECTIONS.map(function (c) { return { label: c.title, value: rows(c.key).length }; });
  }
  function renderDashboard() {
    setHeader("Dashboard", cfg.description || "");
    var cards = safeCall(cfg.dashboardCards) || COLLECTIONS.map(function (c) {
      return { label: c.title, value: rows(c.key).length, sub: c.desc || "" };
    });
    var alerts = safeCall(cfg.getAlerts) || [];
    var chart = safeCall(cfg.chartData) || defaultChart();
    var max = chart.reduce(function (a, b) { return Math.max(a, num(b.value)); }, 0) || 1;
    var isMoney = max > 10000;
    var html = "";
    if (cfg.intro) html += '<div class="panel"><h3>' + esc(cfg.name) + "</h3><p class='desc'>" + esc(cfg.intro) + "</p></div>";
    html += '<div class="grid">' + cards.map(function (c) {
      return '<div class="card stat"><p class="label">' + esc(c.label) + '</p><p class="value">' + esc(c.value) + '</p>' + (c.sub ? '<p class="sub">' + esc(c.sub) + "</p>" : "") + "</div>";
    }).join("") + "</div>";
    html += '<div class="two-col">';
    html += '<div class="panel"><h3>Grafik</h3><p class="desc">' + esc(cfg.chartTitle || "Ringkasan data") + '</p><div class="bars">' +
      chart.map(function (b) {
        var v = num(b.value), pct = Math.max(2, Math.round((v / max) * 100));
        return '<div class="bar-row"><span>' + esc(b.label) + '</span><span class="bar-track"><span class="bar-fill" style="display:block;width:' + pct + '%"></span></span><span class="bar-val">' + esc(isMoney ? fmtMoney(v) : v) + "</span></div>";
      }).join("") + "</div></div>";
    html += '<div class="panel"><h3>Perhatian</h3><p class="desc">Hal yang perlu ditindaklanjuti.</p>' +
      (alerts.length ? '<ul class="alert-list">' + alerts.map(function (a) { return "<li>" + esc(a) + "</li>"; }).join("") + "</ul>"
        : '<p class="muted">Tidak ada peringatan. Semua terpantau baik.</p>');
    html += '<h3 style="margin-top:14px">Aktifitas terakhir</h3>';
    COLLECTIONS.slice(0, 3).forEach(function (c) {
      var last = rows(c.key).slice(-2).reverse();
      last.forEach(function (r) {
        var tf = firstField(c);
        html += '<div class="kv"><span><strong>' + esc(r[tf.name] || "-") + '</strong> <span class="muted">· ' + esc(c.title) + "</span></span></div>";
      });
    });
    html += "</div></div>";
    html += '<div class="panel no-print"><h3>Aksi cepat</h3><p class="desc">Mulai dari sini.</p><div style="display:flex;gap:10px;flex-wrap:wrap">' +
      '<button class="btn" data-action="go" data-arg="' + esc(COLLECTIONS[0].key) + '">Lihat data utama</button>' +
      (cfg.pos ? '<button class="btn ghost" data-action="go" data-arg="pos">Buka Kasir / POS</button>' : "") +
      '<button class="btn ghost" data-action="backup">Backup JSON</button>' +
      '<button class="btn ghost" data-action="go" data-arg="integrations">Integrasi SaaS</button></div></div>';
    document.getElementById("view").innerHTML = html;
  }

  /* ---------- Koleksi (CRUD) ---------- */
  var curSearch = "", curFilter = "";
  function filterFieldOf(c) {
    return c.fields.filter(function (f) { return f.type === "select"; })[0] || null;
  }
  function filteredRows(c) {
    var ff = filterFieldOf(c);
    return rows(c.key).filter(function (r) {
      var okF = !curFilter || !ff || String(r[ff.name]) === curFilter;
      var hay = c.fields.map(function (f) { return String(r[f.name] || ""); }).join(" ").toLowerCase();
      return okF && hay.indexOf(curSearch.toLowerCase()) >= 0;
    });
  }
  function renderCollection(key) {
    var c = colByKey[key]; if (!c) return renderDashboard();
    setHeader(c.title, c.desc || "");
    var ff = filterFieldOf(c);
    var list = filteredRows(c);
    var html = '<div class="panel"><div class="head-row"><div class="grow"><h3>' + esc(c.title) + '</h3><p>' + esc(c.desc || "") + " Menampilkan <strong>" + list.length + "</strong> dari " + rows(key).length + " data.</p></div>" +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn ghost" data-action="export-csv" data-key="' + esc(key) + '">Export CSV</button>' +
      '<button class="btn ghost" data-action="print">Cetak</button>' +
      '<button class="btn" data-action="add" data-key="' + esc(key) + '">+ Tambah</button></div></div>' +
      '<div class="toolbar"><input class="grow" id="searchInput" type="search" placeholder="Cari di semua kolom..." value="' + esc(curSearch) + '">';
    if (ff) {
      var opts = Array.from(new Set(rows(key).map(function (r) { return String(r[ff.name] || ""); }).filter(Boolean)));
      html += '<select id="filterSelect" style="width:auto"><option value="">Semua ' + esc(ff.label) + "</option>" +
        opts.map(function (o) { return '<option value="' + esc(o) + '"' + (curFilter === o ? " selected" : "") + ">" + esc(o) + "</option>"; }).join("") + "</select>";
    }
    html += "</div>";
    if (!list.length) {
      html += '<div class="empty"><div class="big">Belum ada data</div><p>Klik "+ Tambah" untuk membuat data pertama, atau ubah kata kunci pencarian.</p></div>';
    } else {
      html += '<div class="table-wrap"><table><thead><tr>' + c.fields.map(function (f) { return "<th>" + esc(f.label) + "</th>"; }).join("") + "<th>Aksi</th></tr></thead><tbody>";
      list.forEach(function (r) {
        var wa = waLink(c, r);
        html += "<tr>" + c.fields.map(function (f) { return "<td>" + cellVal(f, r) + "</td>"; }).join("") +
          '<td><div class="row-actions">' +
          (wa ? '<a class="btn ghost small" target="_blank" rel="noopener" href="' + esc(wa) + '">WA</a>' : "") +
          '<button class="btn ghost small" data-action="edit" data-key="' + esc(key) + '" data-id="' + esc(r.id) + '">Ubah</button>' +
          '<button class="btn danger small" data-action="delete" data-key="' + esc(key) + '" data-id="' + esc(r.id) + '">Hapus</button>' +
          "</div></td></tr>";
      });
      html += "</tbody></table></div>";
    }
    html += "</div>";
    document.getElementById("view").innerHTML = html;
    var si = document.getElementById("searchInput");
    if (si) { si.addEventListener("input", function () { curSearch = si.value; renderCollection(key); var n = document.getElementById("searchInput"); n.focus(); n.setSelectionRange(n.value.length, n.value.length); }); }
    var fs = document.getElementById("filterSelect");
    if (fs) fs.addEventListener("change", function () { curFilter = fs.value; renderCollection(key); });
  }

  function fieldInput(f, val) {
    var v = val == null ? "" : val;
    if (f.type === "select") {
      return '<select name="' + esc(f.name) + '">' + (f.options || []).map(function (o) {
        return '<option value="' + esc(o) + '"' + (String(v) === String(o) ? " selected" : "") + ">" + esc(o) + "</option>";
      }).join("") + "</select>";
    }
    if (f.type === "textarea") return '<textarea name="' + esc(f.name) + '" rows="3">' + esc(v) + "</textarea>";
    var type = f.type === "money" || f.type === "number" ? "number" : (f.type === "date" ? "date" : (f.type === "tel" ? "tel" : (f.type === "email" ? "email" : "text")));
    var step = (f.type === "money" || f.type === "number") ? ' min="0" step="any"' : "";
    return '<input type="' + type + '" name="' + esc(f.name) + '" value="' + esc(v) + '"' + step + ">";
  }
  function openForm(key, item) {
    var c = colByKey[key], isNew = !item;
    item = item || {};
    var fieldsHtml = c.fields.filter(function (f) { return !f.computed; }).map(function (f) {
      var full = f.type === "textarea" ? " full" : "";
      return '<label class="f' + full + '"><span>' + esc(f.label) + (f.required ? ' <span class="req">*</span>' : "") + "</span>" + fieldInput(f, item[f.name]) + "</label>";
    }).join("");
    openModal("<h3>" + (isNew ? "Tambah " : "Ubah ") + esc(c.title) + "</h3><p class='desc'>" + esc(c.desc || "") + "</p>" +
      '<form id="crudForm" novalidate><div class="form-grid">' + fieldsHtml + "</div>" +
      '<div class="modal-actions"><button type="button" class="btn ghost" data-action="close-modal">Batal</button><button type="submit" class="btn">' + (isNew ? "Simpan" : "Simpan perubahan") + "</button></div></form>");
    document.getElementById("crudForm").addEventListener("submit", function (ev) {
      ev.preventDefault();
      var fd = new FormData(ev.target), row = isNew ? { id: uid(key) } : Object.assign({}, item);
      var missing = [];
      c.fields.forEach(function (f) {
        if (f.computed) return;
        var raw = fd.get(f.name);
        var val = raw == null ? "" : String(raw).trim();
        if (f.required && !val) missing.push(f.label);
        row[f.name] = (f.type === "money" || f.type === "number") ? (val === "" ? "" : num(val)) : val;
      });
      if (missing.length) { toast("Lengkapi kolom wajib: " + missing.join(", "), true); return; }
      c.fields.forEach(function (f) { if (f.computed) { try { row[f.name] = f.computed(row, H, state); } catch (e) { console.error(e); } } });
      if (cfg.onBeforeSave) { try { cfg.onBeforeSave(key, row, { isNew: isNew, state: state, helpers: H }); } catch (e) { toast(e.message || "Data tidak valid.", true); return; } }
      if (isNew) rows(key).push(row);
      else { var idx = rows(key).findIndex(function (r) { return r.id === row.id; }); if (idx >= 0) rows(key)[idx] = row; }
      save(); closeModal(); render();
      toast(isNew ? c.title + " ditambahkan." : c.title + " diperbarui.");
    });
  }

  /* ---------- CSV & JSON ---------- */
  function download(name, content, type) {
    var a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([content], { type: type || "text/plain" }));
    a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 1500);
  }
  function csvEscape(v) { var s = String(v == null ? "" : v); return /[",\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; }
  function exportCSV(key) {
    var c = colByKey[key];
    var lines = [c.fields.map(function (f) { return csvEscape(f.label); }).join(",")];
    rows(key).forEach(function (r) { lines.push(c.fields.map(function (f) { return csvEscape(r[f.name]); }).join(",")); });
    download(key + "-" + today() + ".csv", "\ufeff" + lines.join("\n"), "text/csv;charset=utf-8");
    toast("CSV " + c.title + " diunduh.");
  }
  function backupJSON() {
    download(cfg.slug + "-backup-" + today() + ".json", JSON.stringify(state, null, 2), "application/json");
    toast("Backup JSON diunduh.");
  }

  /* ---------- POS (opsional, untuk tenun) ---------- */
  var cart = {}; var posState = { customer: "", payment: "QRIS", ship: -1 };
  function posProducts() {
    var c = colByKey[cfg.pos.productCollection];
    return rows(cfg.pos.productCollection).filter(function (r) { return String(r.status || "") !== "Nonaktif"; });
  }
  function cartLines() {
    return Object.keys(cart).filter(function (id) { return cart[id] > 0; }).map(function (id) {
      var p = rows(cfg.pos.productCollection).filter(function (r) { return r.id === id; })[0];
      return p ? { product: p, qty: cart[id] } : null;
    }).filter(Boolean);
  }
  function renderPOS() {
    setHeader("Kasir / POS", "Jual dari stok produk, catat pembayaran, lalu cetak struk.");
    document.getElementById("pageSub").textContent = "Kasir / POS — tanpa internet pun tetap bisa transaksi (tersimpan lokal).";
    var prods = posProducts(), lines = cartLines();
    var subtotal = lines.reduce(function (a, l) { return a + num(l.product.harga) * l.qty; }, 0);
    var shipCost = posState.ship >= 0 && cfg.pos.shipping && cfg.pos.shipping[posState.ship] ? num(cfg.pos.shipping[posState.ship].cost) : 0;
    var html = '<div class="pos-layout"><div class="panel"><h3>Produk</h3><p class="desc">Klik produk untuk menambah ke keranjang.</p><div class="product-grid">';
    if (!prods.length) html += '<p class="muted">Belum ada produk. Tambahkan dulu di menu Produk.</p>';
    prods.forEach(function (p) {
      var stok = p.stok === "" || p.stok == null ? null : num(p.stok);
      var habis = stok !== null && stok <= 0;
      html += '<button type="button" class="product-card" data-action="pos-add" data-id="' + esc(p.id) + '"' + (habis ? " disabled" : "") + '>' +
        '<p class="pname">' + esc(p.nama || "Produk") + '</p><p class="pmeta">' + esc(p.motif || p.kategori || "") + "</p>" +
        '<p class="pmeta">Stok: ' + esc(habis ? "Habis" : (stok === null ? "—" : stok)) + "</p>" +
        '<p class="pprice">' + esc(fmtMoney(p.harga)) + "</p></button>";
    });
    html += '</div></div><div class="panel"><h3>Keranjang</h3><p class="desc">Periksa jumlah sebelum checkout.</p>';
    if (!lines.length) html += '<p class="muted">Keranjang kosong. Pilih produk di sebelah kiri.</p>';
    lines.forEach(function (l) {
      html += '<div class="cart-line"><div class="grow"><strong>' + esc(l.product.nama) + '</strong><br><span class="muted">' + esc(fmtMoney(l.product.harga)) + " × " + l.qty + "</span></div>" +
        '<button type="button" class="qty-btn" data-action="pos-dec" data-id="' + esc(l.product.id) + '">−</button><strong>' + l.qty + '</strong>' +
        '<button type="button" class="qty-btn" data-action="pos-inc" data-id="' + esc(l.product.id) + '">+</button></div>';
    });
    html += '<label class="f"><span>Nama pelanggan</span><input id="posCustomer" type="text" value="' + esc(posState.customer) + '" placeholder="cth: Ibu Ratna (Jakarta)"></label>';
    html += '<label class="f"><span>Tujuan kirim (estimasi ongkir RajaOngkir)</span><select id="posShip"><option value="-1">Ambil di tempat / belum dihitung</option>' +
      (cfg.pos.shipping || []).map(function (s, i) { return '<option value="' + i + '"' + (posState.ship === i ? " selected" : "") + ">" + esc(s.label) + " — " + esc(fmtMoney(s.cost)) + "</option>"; }).join("") + "</select></label>";
    html += '<label class="f"><span>Pembayaran</span><select id="posPayment">' +
      ["Tunai", "QRIS", "Transfer bank", "E-wallet"].map(function (m) { return '<option value="' + m + '"' + (posState.payment === m ? " selected" : "") + ">" + m + "</option>"; }).join("") + "</select></label>";
    html += '<div class="kv"><span>Subtotal</span><strong>' + esc(fmtMoney(subtotal)) + "</strong></div>" +
      '<div class="kv"><span>Ongkir</span><strong>' + esc(fmtMoney(shipCost)) + "</strong></div>" +
      '<div class="kv" style="font-size:17px"><span>Total bayar</span><strong>' + esc(fmtMoney(subtotal + shipCost)) + "</strong></div>" +
      '<div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap"><button type="button" class="btn" data-action="pos-checkout" ' + (lines.length ? "" : "disabled") + '>Checkout & Cetak Struk</button>' +
      '<button type="button" class="btn ghost" data-action="pos-clear">Kosongkan</button></div>';
    html += '<p class="muted small" style="margin-top:10px">Tarif ongkir di atas adalah estimasi awal (silakan sesuaikan dengan tarif resmi RajaOngkir/ekspedisi dari alamat asal kamu).</p></div></div>';
    document.getElementById("view").innerHTML = html;
    var cust = document.getElementById("posCustomer");
    if (cust) cust.addEventListener("input", function () { posState.customer = cust.value; });
    var pay = document.getElementById("posPayment");
    if (pay) pay.addEventListener("change", function () { posState.payment = pay.value; });
    var ship = document.getElementById("posShip");
    if (ship) ship.addEventListener("change", function () { posState.ship = parseInt(ship.value, 10); renderPOS(); });
  }
  function posCheckout() {
    var lines = cartLines(); if (!lines.length) return;
    var salesCol = colByKey[cfg.pos.salesCollection];
    var shipCost = posState.ship >= 0 && cfg.pos.shipping && cfg.pos.shipping[posState.ship] ? num(cfg.pos.shipping[posState.ship].cost) : 0;
    var subtotal = lines.reduce(function (a, l) { return a + num(l.product.harga) * l.qty; }, 0);
    var totalQty = lines.reduce(function (a, l) { return a + l.qty; }, 0);
    var barang = lines.map(function (l) { return l.product.nama + " x" + l.qty; }).join(", ");
    lines.forEach(function (l) { if (l.product.stok !== "" && l.product.stok != null) l.product.stok = Math.max(0, num(l.product.stok) - l.qty); });
    var row = { id: uid(cfg.pos.salesCollection), tanggal: today(), pelanggan: posState.customer || "Pembeli umum", barang: barang, total_qty: totalQty, subtotal: subtotal, ongkir: shipCost, total_bayar: subtotal + shipCost, pembayaran: posState.payment, status: "Lunas" };
    rows(cfg.pos.salesCollection).push(row);
    if (cfg.onBeforeSave) { try { cfg.onBeforeSave(cfg.pos.salesCollection, row, { isNew: true, state: state, helpers: H, fromPOS: true }); } catch (e) { console.error(e); } }
    save();
    var receipt = cfg.name + "\n" + (state.settings.business || "") + "\n" + "Tanggal: " + today() + "\nPelanggan: " + row.pelanggan + "\n------------------------------\n" +
      lines.map(function (l) { return l.product.nama + " x" + l.qty + " = " + fmtMoney(num(l.product.harga) * l.qty); }).join("\n") +
      "\n------------------------------\nSubtotal: " + fmtMoney(subtotal) + "\nOngkir: " + fmtMoney(shipCost) +
      "\nTOTAL: " + fmtMoney(row.total_bayar) + "\nBayar: " + row.pembayaran + "\n\nTerima kasih sudah berbelanja.\nDibuat dengan " + cfg.name + " (SumbaSuite).";
    cart = {}; posState = { customer: "", payment: "QRIS", ship: -1 };
    renderPOS();
    openModal("<h3>Transaksi tersimpan</h3><p class='desc'>Stok produk sudah diperbarui. Cetak atau kirim struk ini ke pelanggan.</p><div class='receipt'>" + esc(receipt) + "</div>" +
      '<div class="modal-actions"><button type="button" class="btn ghost" data-action="close-modal">Tutup</button><button type="button" class="btn" data-action="print">Cetak struk</button></div>');
    toast("Penjualan tercatat: " + fmtMoney(row.total_bayar));
  }

  /* ---------- Integrasi ---------- */
  function renderIntegrations() {
    setHeader("Integrasi SaaS", "Hubungkan aplikasi ini dengan layanan favoritmu secara bertahap.");
    var tips = cfg.tips && cfg.tips.length ? cfg.tips : DEFAULT_TIPS;
    var html = '<div class="panel"><h3>Tips memilih untuk Sumba</h3>' + tips.map(function (t) { return '<div class="kv"><span>' + esc(t) + "</span></div>"; }).join("") + "</div>";
    html += '<div class="int-grid">';
    (cfg.integrations || []).forEach(function (it, i) {
      var saved = String((state.integrations[it.name] || "")).trim();
      html += '<div class="card int-card"><h4>' + esc(it.name) + '</h4><p class="muted small" style="margin:2px 0">' + esc(it.category || "") + "</p><p>" + esc(it.desc || "") + "</p>" +
        (it.steps && it.steps.length ? "<ol>" + it.steps.map(function (s) { return "<li>" + esc(s) + "</li>"; }).join("") + "</ol>" : "") +
        (it.url ? '<p><a target="_blank" rel="noopener" href="' + esc(it.url) + '">Buka situs resmi</a></p>' : "") +
        '<label class="f"><span>' + esc(it.keyLabel || "ID / API Key (demo — tersimpan hanya di browser ini)") + '</span><input type="text" id="int-' + i + '" value="' + esc(saved) + '" placeholder="Isi untuk menandai sudah terhubung"> </label>' +
        '<button class="btn small" data-action="save-int" data-arg="' + i + '">Simpan konfigurasi</button>' +
        '<p class="status-line ' + (saved ? "ok" : "no") + '">' + (saved ? "Terkonfigurasi (lokal)" : "Belum terhubung") + "</p></div>";
    });
    html += "</div>";
    html += '<div class="panel"><h3>Catatan keamanan produksi</h3><p class="desc">Versi demo ini menyimpan konfigurasi hanya di localStorage browser. Untuk produksi berbayar, API key (Xendit, Beds24, RajaOngkir, dll.) WAJIB disimpan dan dipanggil dari server/backend — jangan ditanam di frontend publik. Lihat <strong>docs/ROADMAP-PRODUKSI.md</strong> di repositori ini.</p></div>';
    document.getElementById("view").innerHTML = html;
  }

  /* ---------- Pengaturan ---------- */
  function renderSettings() {
    setHeader("Pengaturan & Backup", "Profil usaha, backup data, dan reset demo.");
    var s = state.settings || {};
    var html = '<div class="settings-grid"><div class="panel"><h3>Profil usaha</h3><p class="desc">Nama ini tampil di struk dan ekspor.</p><form id="profileForm">' +
      '<label class="f"><span>Nama usaha</span><input name="business" value="' + esc(s.business || "") + '" placeholder="cth: Villa Mandorak Indah"></label>' +
      '<label class="f"><span>Penanggung jawab</span><input name="owner" value="' + esc(s.owner || "") + '"></label>' +
      '<label class="f"><span>Telepon / WhatsApp</span><input name="phone" type="tel" value="' + esc(s.phone || "") + '"></label>' +
      '<label class="f"><span>Email</span><input name="email" type="email" value="' + esc(s.email || "") + '"></label>' +
      '<label class="f"><span>Alamat</span><textarea name="address" rows="2">' + esc(s.address || "") + "</textarea></label>" +
      '<button class="btn" type="submit">Simpan profil</button></form></div>';
    html += '<div class="panel"><h3>Data & backup</h3><p class="desc">Data tersimpan di localStorage browser ini. Download JSON secara berkala sebelum mengganti perangkat/browser.</p>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-action="backup">Download backup JSON</button>' +
      '<label class="btn ghost" style="cursor:pointer">Import backup<input id="importFile" type="file" accept="application/json" hidden></label>' +
      '<button class="btn danger" data-action="reset">Reset ke data contoh</button></div>' +
      '<h3 style="margin-top:18px">Roadmap produksi</h3>' + (cfg.roadmap && cfg.roadmap.length ? '<ul class="alert-list">' + cfg.roadmap.map(function (r) { return "<li>" + esc(r) + "</li>"; }).join("") + "</ul>" : '<p class="muted">Backend + database + login multi-user + payment gateway server-side (lihat docs/ROADMAP-PRODUKSI.md).</p>') +
      "</div></div>";
    document.getElementById("view").innerHTML = html;
    document.getElementById("profileForm").addEventListener("submit", function (ev) {
      ev.preventDefault(); var fd = new FormData(ev.target);
      ["business", "owner", "phone", "email", "address"].forEach(function (k) { state.settings[k] = String(fd.get(k) || "").trim(); });
      save(); toast("Profil tersimpan.");
    });
    var imp = document.getElementById("importFile");
    if (imp) imp.addEventListener("change", function () {
      var file = imp.files[0]; if (!file) return;
      var reader = new FileReader();
      reader.onload = async function () {
        try {
          var parsed = JSON.parse(String(reader.result));
          if (!parsed || !parsed.collections) throw new Error("Format backup tidak valid.");
          if (!(await confirmDlg("Import backup?", "Data saat ini akan DITIMPA dengan isi file backup. Lanjutkan?", "Ya, import"))) return;
          state = parsed;
          COLLECTIONS.forEach(function (c) { if (!Array.isArray(state.collections[c.key])) state.collections[c.key] = clone(c.seed || []); });
          state.settings = Object.assign({}, cfg.profile || {}, state.settings || {});
          state.integrations = state.integrations || {};
          save(); curSearch = ""; curFilter = ""; render(); toast("Backup berhasil diimport.");
        } catch (e) { toast("Import gagal: " + e.message, true); }
      };
      reader.readAsText(file);
    });
  }

  /* ---------- render utama & events ---------- */
  function render() {
    renderNav();
    var r = route();
    document.getElementById("sidebar").classList.remove("open");
    if (r === "dashboard" || r === "") renderDashboard();
    else if (r === "pos" && cfg.pos) renderPOS();
    else if (r === "integrations") renderIntegrations();
    else if (r === "settings") renderSettings();
    else if (colByKey[r]) renderCollection(r);
    else renderDashboard();
  }
  document.addEventListener("click", async function (ev) {
    var t = ev.target.closest("[data-action]"); if (!t) return;
    var act = t.getAttribute("data-action"), key = t.getAttribute("data-key"), id = t.getAttribute("data-id"), arg = t.getAttribute("data-arg");
    if (act === "go") { curSearch = ""; curFilter = ""; location.hash = "#/" + arg; }
    else if (act === "close-modal") closeModal();
    else if (act === "confirm-yes") { var r = confirmResolver; confirmResolver = null; document.getElementById("modalRoot").innerHTML = ""; if (r) r(true); }
    else if (act === "confirm-no") { var r2 = confirmResolver; confirmResolver = null; document.getElementById("modalRoot").innerHTML = ""; if (r2) r2(false); }
    else if (act === "add") openForm(key, null);
    else if (act === "edit") { var item = rows(key).filter(function (x) { return x.id === id; })[0]; if (item) openForm(key, item); }
    else if (act === "delete") {
      var row = rows(key).filter(function (x) { return x.id === id; })[0]; var c = colByKey[key];
      if (await confirmDlg("Hapus data?", "Hapus '" + (row ? row[firstField(c).name] : "") + "' secara permanen dari perangkat ini?", "Ya, hapus")) {
        state.collections[key] = rows(key).filter(function (x) { return x.id !== id; }); save(); render(); toast("Data dihapus.");
      }
    }
    else if (act === "export-csv") exportCSV(key);
    else if (act === "backup") backupJSON();
    else if (act === "print") window.print();
    else if (act === "reset") {
      if (await confirmDlg("Reset data?", "Semua data saat ini akan diganti dengan data contoh bawaan. Lanjutkan?", "Ya, reset")) {
        state = seedState(); cart = {}; save(); curSearch = ""; curFilter = ""; render(); toast("Data contoh dipulihkan.");
      }
    }
    else if (act === "save-int") {
      var it = (cfg.integrations || [])[parseInt(arg, 10)]; var inp = document.getElementById("int-" + arg);
      if (it && inp) { state.integrations[it.name] = inp.value.trim(); save(); renderIntegrations(); toast(it.name + " tersimpan (lokal)."); }
    }
    else if (act === "pos-add") { cart[id] = (cart[id] || 0) + 1; renderPOS(); }
    else if (act === "pos-inc") { cart[id] = (cart[id] || 0) + 1; renderPOS(); }
    else if (act === "pos-dec") { cart[id] = Math.max(0, (cart[id] || 0) - 1); renderPOS(); }
    else if (act === "pos-clear") { cart = {}; renderPOS(); }
    else if (act === "pos-checkout") posCheckout();
  });
  document.getElementById("btnBackupTop").addEventListener("click", backupJSON);
  document.getElementById("menuBtn").addEventListener("click", function () { document.getElementById("sidebar").classList.toggle("open"); });
  window.addEventListener("hashchange", render);
  function netUpdate() {
    var b = document.getElementById("netStatus");
    b.classList.toggle("off", !navigator.onLine);
    b.innerHTML = '<span class="dot"></span> ' + (navigator.onLine ? "Online" : "Offline — tetap bisa dipakai");
  }
  window.addEventListener("online", netUpdate); window.addEventListener("offline", netUpdate);

  applyBrand(); netUpdate(); save(); render();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* abaikan di lingkungan tertentu */ });
  }
})();
