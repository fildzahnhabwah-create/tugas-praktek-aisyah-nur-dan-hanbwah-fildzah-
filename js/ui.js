/* ============================================================
   ui.js — Komponen UI bersama: header, tabbar, toast, modal, QR
   ============================================================ */

const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

const escapeHTML = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
}[c]));

const inisial = (nama) =>
  String(nama || "?").trim().split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

const NAMA_HARI = ["Minggu", "Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const NAMA_BULAN = ["Januari", "Februari", "Maret", "April", "Mei", "Juni", "Juli", "Agustus", "September", "Oktober", "November", "Desember"];

function tanggalPanjang(tgl = new Date()) {
  const d = typeof tgl === "string" ? new Date(tgl + "T00:00:00") : tgl;
  return `${NAMA_HARI[d.getDay()]}, ${d.getDate()} ${NAMA_BULAN[d.getMonth()]} ${d.getFullYear()}`;
}

function tanggalPendek(iso) {
  const d = new Date(iso);
  return `${d.getDate()} ${NAMA_BULAN[d.getMonth()].slice(0, 3)}`;
}

function waktuRelatif(iso) {
  const selisih = Math.floor((Date.now() - new Date(iso).getTime()) / 1000);
  if (selisih < 60) return "baru saja";
  if (selisih < 3600) return `${Math.floor(selisih / 60)} menit lalu`;
  if (selisih < 86400) return `${Math.floor(selisih / 3600)} jam lalu`;
  if (selisih < 172800) return "kemarin";
  return tanggalPendek(iso) + " " + jamDari(iso);
}

/* ------------------------------------------------------------
   HEADER
   ------------------------------------------------------------ */
function renderHeader(judul, subjudul) {
  const host = $("#app-header");
  if (!host) return;
  const belum = jumlahNotifBelumDibaca();

  host.innerHTML = `
    <header class="topbar">
      <div class="topbar__in">
        <a class="brand" href="index.html">
          <span class="brand__logo" aria-hidden="true">🎒</span>
          <span class="brand__txt">
            <span class="brand__name">${escapeHTML(judul || TK.nama)}</span>
            <span class="brand__sub">${escapeHTML(subjudul || TK.slogan)}</span>
          </span>
        </a>
        <span class="grow"></span>
        <button class="icon-btn" id="btnNotif" aria-label="Notifikasi" title="Notifikasi">
          🔔
          ${belum ? `<span class="icon-btn__dot">${belum > 99 ? "99+" : belum}</span>` : ""}
        </button>
      </div>
    </header>`;

  $("#btnNotif")?.addEventListener("click", () => {
    location.href = "notifikasi.html";
  });
}

/* ------------------------------------------------------------
   TABBAR (navigasi bawah, jadi tab atas di desktop)
   ------------------------------------------------------------ */
const TAB_ITEMS = [
  { href: "index.html", ikon: "🏠", label: "Beranda", key: "beranda" },
  { href: "scan.html", ikon: "📷", label: "Scan", key: "scan", scan: true },
  { href: "jemput.html", ikon: "🤝", label: "Jemput", key: "jemput" },
  { href: "siswa.html", ikon: "👧", label: "Siswa", key: "siswa" },
  { href: "laporan.html", ikon: "📊", label: "Laporan", key: "laporan" },
  { href: "notifikasi.html", ikon: "🔔", label: "Notif", key: "notif" }
];

function renderTabbar(aktif) {
  const host = $("#app-tabbar");
  if (!host) return;
  host.innerHTML = `
    <nav class="tabbar" aria-label="Navigasi utama">
      <div class="tabbar__in">
        ${TAB_ITEMS.map((t) => `
          <a class="tab ${t.scan ? "tab--scan" : ""} ${aktif === t.key ? "is-active" : ""}"
             href="${t.href}" aria-current="${aktif === t.key ? "page" : "false"}">
            <i aria-hidden="true">${t.ikon}</i><span>${t.label}</span>
          </a>`).join("")}
      </div>
    </nav>`;
}

/* ------------------------------------------------------------
   TOAST
   ------------------------------------------------------------ */
function toast(pesan, tipe = "") {
  let area = $(".toast-area");
  if (!area) {
    area = document.createElement("div");
    area.className = "toast-area";
    document.body.appendChild(area);
  }
  const ikon = tipe === "ok" ? "✅" : tipe === "err" ? "❗" : tipe === "warn" ? "⚠️" : "ℹ️";
  const el = document.createElement("div");
  el.className = `toast ${tipe ? "toast--" + tipe : ""}`;
  el.setAttribute("role", "status");
  el.innerHTML = `<span aria-hidden="true">${ikon}</span><span>${escapeHTML(pesan)}</span>`;
  area.appendChild(el);

  setTimeout(() => {
    el.classList.add("is-out");
    setTimeout(() => el.remove(), 260);
  }, 2800);
}

/* ------------------------------------------------------------
   MODAL
   ------------------------------------------------------------ */
function bukaModal(html, opsi = {}) {
  let m = $("#appModal");
  if (!m) {
    m = document.createElement("div");
    m.id = "appModal";
    m.className = "modal";
    m.setAttribute("role", "dialog");
    m.setAttribute("aria-modal", "true");
    document.body.appendChild(m);
    m.addEventListener("click", (e) => { if (e.target === m) tutupModal(); });
    document.addEventListener("keydown", (e) => { if (e.key === "Escape") tutupModal(); });
  }
  m.innerHTML = `
    <div class="modal__box">
      <div class="modal__grip"></div>
      <div class="modal__head">
        <h3>${escapeHTML(opsi.judul || "")}</h3>
        <button class="modal__close" type="button" aria-label="Tutup" data-tutup>&times;</button>
      </div>
      <div id="modalBody">${html}</div>
    </div>`;
  m.classList.add("is-open");
  document.body.style.overflow = "hidden";
  $$("[data-tutup]", m).forEach((b) => b.addEventListener("click", tutupModal));
  opsi.setelah?.();
  return m;
}

function tutupModal() {
  const m = $("#appModal");
  if (!m) return;
  m.classList.remove("is-open");
  document.body.style.overflow = "";
}

/* ------------------------------------------------------------
   AVATAR
   ------------------------------------------------------------ */
function avatarHTML(siswa, ekstra = "") {
  return `<span class="avatar ${ekstra}" style="background:${siswa.warna || "#8b5cf6"}" aria-hidden="true">${inisial(siswa.nama)}</span>`;
}

/* ------------------------------------------------------------
   KARTU QR
   ------------------------------------------------------------ */
function renderKartuQR(siswa, target) {
  const box = typeof target === "string" ? $(target) : target;
  if (!box) return;

  box.innerHTML = `
    <div class="kartu">
      <div class="kartu__top" style="background:linear-gradient(135deg,${siswa.warna},${siswa.warna}bb)">
        <span aria-hidden="true">🎒</span>
        <div><b>${escapeHTML(TK.nama)}</b><br><span>Kartu Absensi Siswa</span></div>
      </div>
      <div class="kartu__body">
        <div class="kartu__qr" id="qrTarget"></div>
        <div class="kartu__nama">${escapeHTML(siswa.nama)}</div>
        <div class="kartu__kelas">Kelas ${escapeHTML(siswa.kelas)} · NIS ${escapeHTML(siswa.nis)}</div>
        <span class="kartu__id">${escapeHTML(siswa.kartu)}</span>
      </div>
      <div class="kartu__foot">Scan kartu ini di HP guru saat datang &amp; pulang</div>
    </div>`;

  const qrBox = $("#qrTarget", box);
  if (window.QRCode) {
    new window.QRCode(qrBox, {
      text: siswa.kartu,
      width: 168,
      height: 168,
      colorDark: "#1f1b2e",
      colorLight: "#ffffff",
      correctLevel: window.QRCode.CorrectLevel.M
    });
  } else {
    qrBox.innerHTML = `<div style="display:grid;place-items:center;height:100%;text-align:center;font-size:.7rem;color:#8b85a0">
      QR tidak tersedia offline.<br><b style="font-size:1rem;color:#6d28d9">${escapeHTML(siswa.kartu)}</b><br>
      Masukkan kode manual di halaman Scan.</div>`;
  }
}

/* ------------------------------------------------------------
   UTIL TANGGAL INPUT
   ------------------------------------------------------------ */
function pilihanKelas(terpilih = "") {
  return TK.kelas.map((k) => `<option value="${k}" ${k === terpilih ? "selected" : ""}>Kelas ${k}</option>`).join("");
}

/* Badge status kehadiran dari record absensi */
function badgeKehadiran(rec) {
  if (!rec || !rec.masuk) return `<span class="badge badge--gray badge--dot">Belum hadir</span>`;
  if (rec.dijemput) return `<span class="badge badge--green badge--dot">Sudah dijemput</span>`;
  if (rec.pulang) return `<span class="badge badge--amber badge--dot">Menunggu jemput</span>`;
  return `<span class="badge badge--blue badge--dot">Di sekolah</span>`;
}

/* Unduh teks sebagai file */
function unduhFile(namaFile, isi, mime = "text/plain;charset=utf-8") {
  const blob = new Blob([isi], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = namaFile;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

/* Kirim WhatsApp ke orang tua */
function kirimWA(notif) {
  const pesan = `*${TK.nama}*\n\n${notif.pesan}\n\n_${TK.nama} · ${TK.slogan}_`;
  const url = linkWA(notif.ortuTelepon, pesan);
  window.open(url, "_blank", "noopener");
  tandaiWaTerkirim(notif.id);
}

/* Jalankan pemeriksaan peringatan jemput tiap 60 detik */
function mulaiPemantauJemput(onBaru) {
  const jalankan = () => {
    const n = cekPeringatanJemput();
    if (n && typeof onBaru === "function") onBaru(n);
  };
  jalankan();
  return setInterval(jalankan, 60000);
}