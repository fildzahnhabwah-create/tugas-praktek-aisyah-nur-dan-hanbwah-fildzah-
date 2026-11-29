/* siswa.js — data siswa, kartu QR, CRUD */

renderHeader(TK.nama, "Data Siswa");
renderTabbar("siswa");

let kelasAktif = "Semua";
let kataKunci = "";

/* ---------------- filter kelas ---------------- */
function renderChipKelas() {
  const daftar = ["Semua", ...TK.kelas];
  $("#chipKelas").innerHTML = daftar.map((k) =>
    `<button class="chip ${k === kelasAktif ? "is-active" : ""}" data-kelas="${k}">
       ${k === "Semua" ? "Semua Kelas" : "Kelas " + k}
     </button>`).join("");
  $$("#chipKelas .chip").forEach((b) =>
    b.addEventListener("click", () => { kelasAktif = b.dataset.kelas; renderChipKelas(); renderDaftar(); }));
}

/* ---------------- ringkasan ---------------- */
function renderRingkas() {
  const semua = getSiswa();
  const stat = statistik();
  const kartu = [
    { ikon: "👧", val: semua.length, lbl: "Total siswa", cls: "" },
    { ikon: "🧑‍🤝‍🧑", val: semua.filter((s) => s.jenisKelamin === "L").length, lbl: "Laki-laki", cls: "stat--blue" },
    { ikon: "👩", val: semua.filter((s) => s.jenisKelamin === "P").length, lbl: "Perempuan", cls: "stat--amber" },
    { ikon: "✅", val: stat.hadir, lbl: "Hadir hari ini", cls: "stat--green" }
  ];
  $("#ringkasSiswa").innerHTML = kartu.map((k) => `
    <div class="stat ${k.cls}">
      <div class="stat__ic" aria-hidden="true">${k.ikon}</div>
      <div><div class="stat__val">${k.val}</div><div class="stat__lbl">${k.lbl}</div></div>
    </div>`).join("");
}

/* ---------------- daftar ---------------- */
function daftarTersaring() {
  return getSiswa()
    .filter((s) => kelasAktif === "Semua" || s.kelas === kelasAktif)
    .filter((s) => {
      if (!kataKunci) return true;
      const q = kataKunci.toLowerCase();
      return s.nama.toLowerCase().includes(q)
        || s.nis.includes(q)
        || s.kartu.toLowerCase().includes(q)
        || s.ortuNama.toLowerCase().includes(q);
    })
    .sort((a, b) => a.kelas.localeCompare(b.kelas) || a.nama.localeCompare(b.nama));
}

function renderDaftar() {
  const daftar = daftarTersaring();
  $("#subSiswa").textContent = `${getSiswa().length} siswa terdaftar · ${daftar.length} ditampilkan`;

  if (!daftar.length) {
    $("#daftarSiswa").innerHTML = `
      <div class="card empty">
        <div class="empty__ic">🔍</div>
        <p>Tidak ada siswa yang cocok.<br>Coba ubah kata kunci atau filter kelas.</p>
      </div>`;
    return;
  }

  $("#daftarSiswa").innerHTML = daftar.map((s) => {
    const rec = getAbsensiSiswa(s.id);
    return `
      <div class="kid">
        ${avatarHTML(s)}
        <div class="kid__body">
          <div class="kid__nama">${escapeHTML(s.nama)}</div>
          <div class="kid__meta">
            Kelas ${escapeHTML(s.kelas)} · <span class="mono">${escapeHTML(s.kartu)}</span> · ${escapeHTML(s.ortuNama)}
          </div>
          <div style="margin-top:4px">${badgeKehadiran(rec)}</div>
        </div>
        <div class="kid__act" style="flex-direction:column">
          <button class="btn btn--icon btn--ghost" data-kartu="${s.id}" title="Lihat kartu QR" aria-label="Kartu QR">🎫</button>
          <button class="btn btn--icon btn--outline" data-edit="${s.id}" title="Edit data" aria-label="Edit">✏️</button>
        </div>
      </div>`;
  }).join("");

  $$("[data-kartu]").forEach((b) => b.addEventListener("click", () => tampilKartu(b.dataset.kartu)));
  $$("[data-edit]").forEach((b) => b.addEventListener("click", () => formSiswa(b.dataset.edit)));
}

/* ---------------- kartu QR ---------------- */
function tampilKartu(siswaId) {
  const s = getSiswaById(siswaId);
  if (!s) return;

  bukaModal(`
    <div id="kartuHost"></div>
    <div class="btn-group" style="margin-top:16px">
      <button class="btn btn--primary grow" id="btnCetak">🖨️ Cetak Kartu</button>
      <button class="btn btn--outline" data-tutup>Tutup</button>
    </div>
    <p class="tiny muted center" style="margin:12px 0 0">
      Cetak di kertas tebal, gunting sesuai garis, lalu berikan ke siswa.
    </p>
  `, { judul: "Kartu Absensi" });

  renderKartuQR(s, "#kartuHost");

  $("#btnCetak").addEventListener("click", () => {
    const isi = $("#kartuHost").innerHTML;
    const w = window.open("", "_blank", "width=420,height=620");
    if (!w) return toast("Popup diblokir browser", "warn");
    w.document.write(`<!DOCTYPE html><html><head><title>Kartu ${escapeHTML(s.nama)}</title>
      <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@400;600;700;800&display=swap" rel="stylesheet">
      <link rel="stylesheet" href="css/style.css">
      <style>body{display:grid;place-items:center;min-height:100vh;margin:0;background:#fff;padding:20px}
      .kartu{box-shadow:none;border:1.5px solid #bbb}</style>
      </head><body>${isi}</body></html>`);
    w.document.close();
    setTimeout(() => w.print(), 700);
  });
}

/* ---------------- form tambah / edit ---------------- */
function formSiswa(siswaId) {
  const s = siswaId ? getSiswaById(siswaId) : null;
  const edit = !!s;

  bukaModal(`
    <form id="formSiswa" novalidate>
      <div class="field" id="f-nama">
        <label class="field__label" for="inNama">Nama lengkap <span class="req">*</span></label>
        <input class="input" id="inNama" value="${escapeHTML(s?.nama || "")}" placeholder="Contoh: Siswa Contoh">
        <div class="field__err">Nama minimal 3 huruf</div>
      </div>

      <div class="form-row form-row--2">
        <div class="field" id="f-nis">
          <label class="field__label" for="inNis">NIS <span class="req">*</span></label>
          <input class="input mono" id="inNis" value="${escapeHTML(s?.nis || "")}" placeholder="2026xxx" inputmode="numeric">
          <div class="field__err">NIS minimal 5 angka</div>
        </div>
        <div class="field">
          <label class="field__label" for="inKelas">Kelas <span class="req">*</span></label>
          <select class="select" id="inKelas">${pilihanKelas(s?.kelas || "A1")}</select>
        </div>
      </div>

      <div class="form-row form-row--2">
        <div class="field">
          <label class="field__label" for="inJK">Jenis kelamin</label>
          <select class="select" id="inJK">
            <option value="P" ${s?.jenisKelamin === "P" ? "selected" : ""}>Perempuan</option>
            <option value="L" ${s?.jenisKelamin === "L" ? "selected" : ""}>Laki-laki</option>
          </select>
        </div>
        <div class="field" id="f-kartu">
          <label class="field__label" for="inKartu">Kode kartu <span class="req">*</span></label>
          <input class="input mono" id="inKartu" value="${escapeHTML(s?.kartu || nextKartu())}" style="text-transform:uppercase">
          <div class="field__err">Kode sudah dipakai siswa lain</div>
        </div>
      </div>

      <hr style="border:0;border-top:1px dashed var(--line);margin:16px 0 14px">
      <h3 style="font-size:.86rem;margin-bottom:10px">👨‍👩‍👧 Data Orang Tua</h3>

      <div class="form-row form-row--2">
        <div class="field" id="f-ortu">
          <label class="field__label" for="inOrtu">Nama orang tua <span class="req">*</span></label>
          <input class="input" id="inOrtu" value="${escapeHTML(s?.ortuNama || "")}" placeholder="Ibu / Bapak ...">
          <div class="field__err">Nama orang tua wajib diisi</div>
        </div>
        <div class="field">
          <label class="field__label" for="inHubungan">Hubungan</label>
          <select class="select" id="inHubungan">
            ${["Ibu", "Ayah", "Wali"].map((h) =>
              `<option value="${h}" ${s?.ortuHubungan === h ? "selected" : ""}>${h}</option>`).join("")}
          </select>
        </div>
      </div>

      <div class="field" id="f-telp">
        <label class="field__label" for="inTelp">Nomor WhatsApp <span class="req">*</span></label>
        <input class="input mono" id="inTelp" value="${escapeHTML(s?.ortuTelepon || "")}"
               placeholder="08xxxxxxxxxx" inputmode="tel">
        <div class="field__err">Nomor tidak valid (10–15 digit)</div>
        <div class="field__hint">Dipakai untuk mengirim notifikasi absensi &amp; penjemputan.</div>
      </div>

      <div class="field">
        <label class="field__label" for="inAlamat">Alamat</label>
        <textarea class="textarea" id="inAlamat" rows="2" placeholder="Dusun / RT / RW">${escapeHTML(s?.alamat || "")}</textarea>
      </div>

      <div class="btn-group" style="margin-top:8px">
        <button class="btn btn--primary grow" type="submit">${edit ? "💾 Simpan Perubahan" : "＋ Tambah Siswa"}</button>
        <button class="btn btn--outline" type="button" data-tutup>Batal</button>
      </div>
      ${edit ? `<button class="btn btn--red btn--block btn--sm" type="button" id="btnHapus" style="margin-top:8px">🗑️ Hapus Siswa</button>` : ""}
    </form>
  `, { judul: edit ? "Edit Data Siswa" : "Tambah Siswa Baru" });

  /* batasi input NIS & telepon */
  $("#inNis").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/\D/g, "").slice(0, 10); });
  $("#inTelp").addEventListener("input", (e) => { e.target.value = e.target.value.replace(/[^\d+]/g, "").slice(0, 16); });

  $("#formSiswa").addEventListener("submit", (e) => {
    e.preventDefault();
    simpanSiswa(siswaId);
  });

  $("#btnHapus")?.addEventListener("click", () => {
    if (!confirm(`Hapus data ${s.nama}? Riwayat absensinya juga akan hilang.`)) return;
    hapusSiswa(siswaId);
    tutupModal();
    renderDaftar();
    renderRingkas();
    toast("Data siswa dihapus", "ok");
  });
}

function simpanSiswa(siswaId) {
  const nama = $("#inNama").value.trim();
  const nis = $("#inNis").value.trim();
  const kartu = $("#inKartu").value.trim().toUpperCase();
  const ortu = $("#inOrtu").value.trim();
  const telp = normalisasiTelepon($("#inTelp").value.trim());

  let valid = true;
  const setErr = (id, salah) => {
    $("#" + id).classList.toggle("has-error", salah);
    if (salah) valid = false;
  };

  setErr("f-nama", nama.length < 3);
  setErr("f-nis", nis.length < 5);
  setErr("f-ortu", ortu.length < 3);
  setErr("f-telp", !/^62\d{8,13}$/.test(telp));

  /* kode kartu unik */
  const bentrok = getSiswa().some((s) => s.kartu.toUpperCase() === kartu && s.id !== siswaId);
  setErr("f-kartu", !kartu || bentrok);

  if (!valid) {
    toast("Periksa kembali data yang diisi", "err");
    const pertama = $(".field.has-error");
    pertama?.scrollIntoView({ behavior: "smooth", block: "center" });
    return;
  }

  const data = {
    nama,
    nis,
    kelas: $("#inKelas").value,
    jenisKelamin: $("#inJK").value,
    kartu,
    ortuNama: ortu,
    ortuHubungan: $("#inHubungan").value,
    ortuTelepon: telp,
    alamat: $("#inAlamat").value.trim()
  };

  if (siswaId) {
    ubahSiswa(siswaId, data);
    toast("Data siswa diperbarui", "ok");
  } else {
    tambahSiswa(data);
    toast("Siswa baru ditambahkan", "ok");
  }

  tutupModal();
  renderDaftar();
  renderRingkas();
}

/* ---------------- event global ---------------- */
$("#cariSiswa").addEventListener("input", (e) => {
  kataKunci = e.target.value.trim();
  renderDaftar();
});

$("#btnTambah").addEventListener("click", () => formSiswa(null));

/* ---------------- init ---------------- */
renderChipKelas();
renderRingkas();
renderDaftar();

window.addEventListener("db:berubah", () => { renderRingkas(); renderDaftar(); });