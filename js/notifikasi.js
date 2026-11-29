/* notifikasi.js — pusat notifikasi & preferensi */

renderHeader(TK.nama, "Notifikasi");
renderTabbar("notif");

let siswaDipilih = "";
let tipeAktif = "Semua";

/* ---------------- dropdown anak ---------------- */
function renderPilihanAnak() {
  const sel = $("#pilihAnak");
  const daftar = getSiswa().slice().sort((a, b) => a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));
  sel.innerHTML = `<option value="">Semua anak (${daftar.length})</option>` +
    daftar.map((s) => `<option value="${s.id}" ${s.id === siswaDipilih ? "selected" : ""}>
      ${escapeHTML(s.nama)} — Kelas ${escapeHTML(s.kelas)}
    </option>`).join("");
}

/* ---------------- filter tipe ---------------- */
const TIPE_LIST = [
  { key: "Semua", label: "Semua" },
  { key: "masuk", label: "🏫 Masuk" },
  { key: "pulang", label: "🔔 Pulang" },
  { key: "belum_dijemput", label: "⏰ Belum dijemput" },
  { key: "dijemput", label: "🤝 Dijemput" },
  { key: "permintaan", label: "🙋 Permintaan" }
];

function renderChipTipe() {
  $("#chipTipe").innerHTML = TIPE_LIST.map((t) =>
    `<button class="chip ${t.key === tipeAktif ? "is-active" : ""}" data-tipe="${t.key}">${t.label}</button>`).join("");
  $$("#chipTipe .chip").forEach((b) => b.addEventListener("click", () => {
    tipeAktif = b.dataset.tipe;
    renderChipTipe();
    renderDaftar();
  }));
}

/* ---------------- daftar notifikasi ---------------- */
function notifTersaring() {
  let daftar = getNotifikasi();
  if (siswaDipilih) daftar = daftar.filter((n) => n.siswaId === siswaDipilih);
  if (tipeAktif !== "Semua") daftar = daftar.filter((n) => n.tipe === tipeAktif);
  return daftar;
}

function renderDaftar() {
  const daftar = notifTersaring();
  const belum = jumlahNotifBelumDibaca();

  $("#subNotif").textContent = belum
    ? `${belum} notifikasi belum dibaca · ${getNotifikasi().length} total`
    : `${getNotifikasi().length} notifikasi · semua sudah dibaca`;

  if (!daftar.length) {
    $("#daftarNotif").innerHTML = `
      <div class="card empty">
        <div class="empty__ic">🔕</div>
        <p>Belum ada notifikasi untuk filter ini.</p>
      </div>`;
    return;
  }

  $("#daftarNotif").innerHTML = daftar.map((n) => {
    const tipe = NOTIF_TIPE[n.tipe] || { ikon: "🔔", label: "Notifikasi", warna: "ungu" };
    return `
      <div class="notif ${n.dibaca ? "" : "notif--unread"} ${n.mendesak ? "notif--urgent" : ""}" data-id="${n.id}">
        <div class="notif__ic notif__ic--${tipe.warna}" aria-hidden="true">${tipe.ikon}</div>
        <div class="notif__body">
          <div class="notif__title">${escapeHTML(n.siswaNama)} · ${escapeHTML(tipe.label)}</div>
          <p class="notif__msg">${escapeHTML(n.pesan)}</p>
          <div class="notif__meta">
            <span>🕐 ${waktuRelatif(n.waktu)}</span>
            <span>👤 ${escapeHTML(n.ortuNama)}</span>
            ${n.waTerkirim ? `<span class="badge badge--green">WA terkirim</span>` : ""}
          </div>
          <div class="btn-group" style="margin-top:8px">
            <button class="btn btn--sm btn--green" data-wa="${n.id}">💬 WhatsApp</button>
            ${!n.dibaca ? `<button class="btn btn--sm btn--outline" data-baca="${n.id}">Tandai dibaca</button>` : ""}
            <button class="btn btn--sm btn--outline" data-hapus="${n.id}" title="Hapus">🗑️</button>
          </div>
        </div>
      </div>`;
  }).join("");

  $$("[data-wa]").forEach((b) => b.addEventListener("click", () => {
    const n = getNotifikasi().find((x) => x.id === b.dataset.wa);
    if (n) { kirimWA(n); renderDaftar(); }
  }));
  $$("[data-baca]").forEach((b) => b.addEventListener("click", () => {
    tandaiDibaca(b.dataset.baca); renderDaftar();
  }));
  $$("[data-hapus]").forEach((b) => b.addEventListener("click", () => {
    hapusNotif(b.dataset.hapus); renderDaftar(); toast("Notifikasi dihapus", "ok");
  }));
}

/* ---------------- preferensi ---------------- */
function renderPreferensi() {
  const set = pengaturanSekarang();
  $("#preferensiCard").innerHTML = `
    <div class="row row--between" style="padding:9px 0;border-bottom:1px dashed var(--line)">
      <div class="grow">
        <div class="small bold">Notifikasi otomatis</div>
        <div class="tiny muted">Kirim notif saat masuk, pulang &amp; dijemput</div>
      </div>
      <label class="row" style="gap:6px;cursor:pointer">
        <input type="checkbox" id="setOtomatis" ${set.notifOtomatis ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--brand)">
      </label>
    </div>

    <div class="row row--between" style="padding:9px 0;border-bottom:1px dashed var(--line)">
      <div class="grow">
        <div class="small bold">Suara notifikasi</div>
        <div class="tiny muted">Bunyi singkat saat notif masuk</div>
      </div>
      <input type="checkbox" id="setSuara" ${set.suaraNotif ? "checked" : ""} style="width:18px;height:18px;accent-color:var(--brand)">
    </div>

    <div class="field" style="margin:12px 0 0">
      <label class="field__label" for="setToleransi">
        Batas tunggu penjemputan: <b id="labelToleransi">${set.toleransiMenit}</b> menit
      </label>
      <input type="range" id="setToleransi" min="5" max="60" step="5"
             value="${set.toleransiMenit}" style="width:100%;accent-color:var(--brand)">
      <div class="field__hint">
        Setelah anak absen pulang, sistem menunggu selama ini. Lewat dari batas →
        notifikasi “belum dijemput” dikirim otomatis ke orang tua.
      </div>
    </div>

    <div class="form-row form-row--2" style="margin-top:10px">
      <div class="field" style="margin-bottom:0">
        <label class="field__label" for="setMasuk">Jam masuk</label>
        <input class="input" type="time" id="setMasuk" value="${set.jamMasuk}">
      </div>
      <div class="field" style="margin-bottom:0">
        <label class="field__label" for="setPulang">Jam pulang</label>
        <input class="input" type="time" id="setPulang" value="${set.jamPulang}">
      </div>
    </div>

    <div class="btn-group" style="margin-top:14px">
      <button class="btn btn--primary grow" id="btnSimpanSet">💾 Simpan Preferensi</button>
      <button class="btn btn--outline" id="btnUjiNotif">🔔 Uji Notif</button>
    </div>
  `;

  $("#setToleransi").addEventListener("input", (e) => {
    $("#labelToleransi").textContent = e.target.value;
  });

  $("#btnSimpanSet").addEventListener("click", () => {
    simpanPengaturan({
      notifOtomatis: $("#setOtomatis").checked,
      suaraNotif: $("#setSuara").checked,
      toleransiMenit: Number($("#setToleransi").value),
      jamMasuk: $("#setMasuk").value,
      jamPulang: $("#setPulang").value
    });
    toast("Preferensi disimpan", "ok");
    renderDaftar();
  });

  $("#btnUjiNotif").addEventListener("click", () => {
    const siswa = getSiswa()[0];
    if (!siswa) return;
    tambahNotif({
      siswaId: siswa.id,
      tipe: "permintaan",
      pesan: `Ini contoh notifikasi uji coba untuk ${siswa.panggilan}. Notifikasi sungguhan akan muncul otomatis saat anak discan masuk, pulang, atau belum dijemput.`
    });
    toast("Contoh notifikasi dibuat", "ok");
    renderDaftar();
  });
}

/* ---------------- events ---------------- */
$("#pilihAnak").addEventListener("change", (e) => {
  siswaDipilih = e.target.value;
  renderDaftar();
});

$("#btnBacaSemua").addEventListener("click", () => {
  tandaiSemuaDibaca();
  renderDaftar();
  toast("Semua notifikasi ditandai dibaca", "ok");
});

/* ---------------- init ---------------- */
renderPilihanAnak();
renderChipTipe();
renderDaftar();
renderPreferensi();

window.addEventListener("db:berubah", () => {
  renderPilihanAnak();
  renderDaftar();
});

mulaiPemantauJemput((n) => {
  renderDaftar();
  toast(`${n} peringatan penjemputan baru`, "warn");
});