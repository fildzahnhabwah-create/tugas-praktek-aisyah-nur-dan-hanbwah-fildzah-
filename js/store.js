/* ============================================================
   store.js — "Database" aplikasi berbasis localStorage
   Semua halaman membaca & menulis lewat file ini.
   ============================================================ */

const STORE_KEY = "tk_absensi_v1";

/* ---------- util ---------- */
const hariIni = (d = new Date()) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
};

const jamDari = (iso) => {
  if (!iso) return "";
  const d = new Date(iso);
  return `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
};

const uid = (prefix = "id") =>
  `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;

/* ---------- baca / tulis ---------- */
function muatDB() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (!raw) return null;
    const db = JSON.parse(raw);
    if (!db || !Array.isArray(db.siswa)) return null;
    return db;
  } catch (e) {
    console.warn("DB rusak, memuat ulang data awal.", e);
    return null;
  }
}

function simpanDB(db) {
  localStorage.setItem(STORE_KEY, JSON.stringify(db));
  window.dispatchEvent(new CustomEvent("db:berubah", { detail: db }));
}

function db() {
  let d = muatDB();
  if (!d) {
    d = {
      siswa: JSON.parse(JSON.stringify(SISWA_SEED)),
      absensi: [],
      notifikasi: [],
      pengaturan: { ...PENGATURAN_AWAL },
      dibuat: new Date().toISOString()
    };
    seedHariIni(d);
    simpanDB(d);
  }
  return d;
}

/* Isi contoh data hari ini supaya dashboard tidak kosong saat didemokan */
function seedHariIni(d) {
  const tgl = hariIni();
  const now = Date.now();
  const menitLalu = (m) => new Date(now - m * 60000).toISOString();

  /* [siswaId, menitLaluMasuk, menitLaluPulang, penjemput|null] */
  const contoh = [
    ["s01", 220, 95, { oleh: "Wali 01", hubungan: "Ibu" }],
    ["s02", 225, 88, { oleh: "Wali 02", hubungan: "Ayah" }],
    ["s03", 210, 74, { oleh: "Wali 03", hubungan: "Ibu" }],
    ["s04", 232, null, null],
    ["s05", 215, 102, { oleh: "Wali 05", hubungan: "Ibu" }],
    ["s06", 205, null, null],
    ["s07", 230, 91, { oleh: "Wali 07", hubungan: "Ibu" }],
    ["s08", 200, 42, null],
    ["s09", 195, null, null],
    ["s10", 218, 85, { oleh: "Wali 10", hubungan: "Ayah" }],
    ["s11", 190, 38, null],
    ["s12", 235, 99, { oleh: "Wali 12", hubungan: "Ayah" }],
    ["s13", 208, null, null],
    ["s14", 185, 68, { oleh: "Wali 14", hubungan: "Ayah" }],
  ];

  const notif = [];

  contoh.forEach(([siswaId, mLaluMasuk, mLaluPulang, penjemput]) => {
    const siswa = d.siswa.find((s) => s.id === siswaId);
    if (!siswa) return;

    const rec = {
      id: uid("abs"),
      siswaId,
      tanggal: tgl,
      masuk: menitLalu(mLaluMasuk),
      pulang: null,
      dijemput: null,
      status: "hadir",
      belumDijemputNotif: null
    };

    notif.push({
      id: uid("n"), siswaId, siswaNama: siswa.panggilan, ortuNama: siswa.ortuNama,
      ortuTelepon: siswa.ortuTelepon, tipe: "masuk",
      pesan: `${siswa.panggilan} sudah tiba di ${TK.nama} pukul ${jamDari(rec.masuk)}.`,
      waktu: rec.masuk, dibaca: true, mendesak: false, waTerkirim: true
    });

    if (mLaluPulang !== null) {
      rec.pulang = menitLalu(mLaluPulang);
      notif.push({
        id: uid("n"), siswaId, siswaNama: siswa.panggilan, ortuNama: siswa.ortuNama,
        ortuTelepon: siswa.ortuTelepon, tipe: "pulang",
        pesan: `${siswa.panggilan} sudah selesai belajar pukul ${jamDari(rec.pulang)} dan menunggu dijemput. Mohon segera dijemput ya.`,
        waktu: rec.pulang, dibaca: true, mendesak: false, waTerkirim: true
      });

      if (penjemput) {
        rec.dijemput = {
          waktu: menitLalu(Math.max(0, mLaluPulang - 8)),
          oleh: penjemput.oleh,
          hubungan: penjemput.hubungan,
          otomatis: true
        };
        notif.push({
          id: uid("n"), siswaId, siswaNama: siswa.panggilan, ortuNama: siswa.ortuNama,
          ortuTelepon: siswa.ortuTelepon, tipe: "dijemput",
          pesan: `${siswa.panggilan} sudah dijemput oleh ${penjemput.oleh} (${penjemput.hubungan}) pukul ${jamDari(rec.dijemput.waktu)}. Terima kasih.`,
          waktu: rec.dijemput.waktu, dibaca: true, mendesak: false, waTerkirim: true
        });
      } else {
        /* sudah pulang tapi belum dijemput → picu peringatan */
        const menit = Math.floor((Date.now() - new Date(rec.pulang).getTime()) / 60000);
        if (menit >= (d.pengaturan?.toleransiMenit ?? 15)) {
          rec.belumDijemputNotif = new Date().toISOString();
          notif.push({
            id: uid("n"), siswaId, siswaNama: siswa.panggilan, ortuNama: siswa.ortuNama,
            ortuTelepon: siswa.ortuTelepon, tipe: "belum_dijemput",
            pesan: `${siswa.panggilan} sudah menunggu ${menit} menit sejak pukul ${jamDari(rec.pulang)}. Mohon segera dijemput.`,
            waktu: new Date().toISOString(), dibaca: false, mendesak: true, waTerkirim: false
          });
        }
      }
    }

    d.absensi.push(rec);
  });

  d.notifikasi = notif.sort((a, b) => new Date(b.waktu) - new Date(a.waktu));
  d.pengaturan = d.pengaturan || { ...PENGATURAN_AWAL };
}

/* ============================================================
   SISWA
   ============================================================ */
const getSiswa = () => db().siswa;
const getSiswaById = (id) => db().siswa.find((s) => s.id === id) || null;
const getSiswaByKartu = (kartu) => {
  const k = String(kartu || "").trim().toUpperCase();
  return db().siswa.find((s) => s.kartu.toUpperCase() === k) || null;
};

function tambahSiswa(data) {
  const d = db();
  const baru = {
    id: uid("s"),
    nis: data.nis,
    nama: data.nama,
    panggilan: data.panggilan || data.nama.split(" ")[0],
    kelas: data.kelas,
    jenisKelamin: data.jenisKelamin || "P",
    kartu: data.kartu || nextKartu(),
    warna: data.warna || warnaAcak(),
    ortuNama: data.ortuNama,
    ortuHubungan: data.ortuHubungan || "Ibu",
    ortuTelepon: normalisasiTelepon(data.ortuTelepon),
    alamat: data.alamat || "",
    penjemput: data.penjemput || [{ nama: data.ortuNama, hubungan: data.ortuHubungan || "Ibu" }]
  };
  d.siswa.push(baru);
  simpanDB(d);
  return baru;
}

function ubahSiswa(id, data) {
  const d = db();
  const i = d.siswa.findIndex((s) => s.id === id);
  if (i < 0) return null;
  d.siswa[i] = { ...d.siswa[i], ...data };
  if (data.ortuTelepon) d.siswa[i].ortuTelepon = normalisasiTelepon(data.ortuTelepon);
  simpanDB(d);
  return d.siswa[i];
}

function hapusSiswa(id) {
  const d = db();
  d.siswa = d.siswa.filter((s) => s.id !== id);
  d.absensi = d.absensi.filter((a) => a.siswaId !== id);
  d.notifikasi = d.notifikasi.filter((n) => n.siswaId !== id);
  simpanDB(d);
}

function nextKartu() {
  const d = db();
  const nums = d.siswa
    .map((s) => parseInt(String(s.kartu).replace(/\D/g, ""), 10))
    .filter((n) => !isNaN(n));
  const next = (nums.length ? Math.max(...nums) : 0) + 1;
  return "TK-" + String(next).padStart(4, "0");
}

function normalisasiTelepon(t) {
  let s = String(t || "").replace(/[^\d+]/g, "");
  if (s.startsWith("+62")) s = s.slice(1);
  else if (s.startsWith("0")) s = "62" + s.slice(1);
  else if (s.startsWith("8")) s = "62" + s;
  return s;
}

const WARNA = ["#fbbf24", "#38bdf8", "#fb7185", "#34d399", "#a78bfa", "#f97316", "#ec4899", "#22d3ee", "#8b5cf6", "#4ade80"];
const warnaAcak = () => WARNA[Math.floor(Math.random() * WARNA.length)];

/* ============================================================
   ABSENSI HARIAN
   ============================================================ */
const getAbsensiTanggal = (tgl = hariIni()) => db().absensi.filter((a) => a.tanggal === tgl);

const getAbsensiSiswa = (siswaId, tgl = hariIni()) =>
  db().absensi.find((a) => a.siswaId === siswaId && a.tanggal === tgl) || null;

function ambilAtauBuat(id, tgl) {
  const d = db();
  let rec = d.absensi.find((a) => a.siswaId === id && a.tanggal === tgl);
  if (!rec) {
    rec = {
      id: uid("abs"), siswaId: id, tanggal: tgl,
      masuk: null, pulang: null, dijemput: null,
      status: "alfa", belumDijemputNotif: null
    };
    d.absensi.push(rec);
  }
  return { d, rec };
}

/* --- Scan MASUK --- */
function scanMasuk(kodeKartu) {
  const siswa = getSiswaByKartu(kodeKartu);
  if (!siswa) return { ok: false, alasan: "kartu-tidak-dikenal" };

  const tgl = hariIni();
  const { d, rec } = ambilAtauBuat(siswa.id, tgl);

  if (rec.masuk) {
    return { ok: false, alasan: "sudah-masuk", siswa, jam: jamDari(rec.masuk) };
  }

  rec.masuk = new Date().toISOString();
  rec.status = "hadir";
  simpanDB(d);

  const notif = tambahNotif({
    siswaId: siswa.id, tipe: "masuk",
    pesan: `${siswa.panggilan} sudah tiba di ${TK.nama} pukul ${jamDari(rec.masuk)}.`
  });

  return { ok: true, siswa, jam: jamDari(rec.masuk), notif };
}

/* --- Scan PULANG --- */
function scanPulang(kodeKartu) {
  const siswa = getSiswaByKartu(kodeKartu);
  if (!siswa) return { ok: false, alasan: "kartu-tidak-dikenal" };

  const tgl = hariIni();
  const { d, rec } = ambilAtauBuat(siswa.id, tgl);

  if (!rec.masuk) return { ok: false, alasan: "belum-masuk", siswa };
  if (rec.pulang) {
    return { ok: false, alasan: "sudah-pulang", siswa, jam: jamDari(rec.pulang), dijemput: rec.dijemput };
  }

  rec.pulang = new Date().toISOString();
  simpanDB(d);

  const notif = tambahNotif({
    siswaId: siswa.id, tipe: "pulang",
    pesan: `${siswa.panggilan} sudah selesai belajar pukul ${jamDari(rec.pulang)} dan menunggu dijemput. Mohon segera dijemput ya.`
  });

  return { ok: true, siswa, jam: jamDari(rec.pulang), notif, sudahDijemput: !!rec.dijemput };
}

/* --- Konfirmasi PENJEMPUTAN (oleh siapa) --- */
function konfirmasiJemput(siswaId, oleh, hubungan, tgl = hariIni()) {
  const d = db();
  const rec = d.absensi.find((a) => a.siswaId === siswaId && a.tanggal === tgl);
  if (!rec) return { ok: false, alasan: "belum-pulang" };

  rec.dijemput = {
    waktu: new Date().toISOString(),
    oleh: oleh || "Orang tua",
    hubungan: hubungan || "Orang tua",
    otomatis: false
  };

  const siswa = d.siswa.find((s) => s.id === siswaId);
  simpanDB(d);

  const notif = tambahNotif({
    siswaId,
    tipe: "dijemput",
    pesan: `${siswa?.panggilan || "Ananda"} sudah dijemput oleh ${rec.dijemput.oleh} (${rec.dijemput.hubungan}) pukul ${jamDari(rec.dijemput.waktu)}. Terima kasih.`
  });

  return { ok: true, rec, notif };
}

/* Anak sudah pulang tapi belum dijemput & melewati toleransi */
function daftarBelumDijemput(tgl = hariIni()) {
  const set = pengaturanSekarang();
  return getAbsensiTanggal(tgl)
    .filter((a) => a.pulang && !a.dijemput)
    .map((a) => {
      const siswa = getSiswaById(a.siswaId);
      const menit = Math.floor((Date.now() - new Date(a.pulang).getTime()) / 60000);
      return { ...a, siswa, menit, lewat: menit >= set.toleransiMenit };
    })
    .filter((a) => a.siswa)
    .sort((a, b) => b.menit - a.menit);
}

/* Dipanggil berkala: buat notif untuk anak yang lewat batas tunggu */
function cekPeringatanJemput() {
  const set = pengaturanSekarang();
  const d = db();
  let baru = [];
  daftarBelumDijemput().forEach((a) => {
    if (!a.lewat) return;
    const rec = d.absensi.find((r) => r.id === a.id);
    if (!rec || rec.belumDijemputNotif) return;
    const selisih = Math.floor((Date.now() - new Date(rec.pulang).getTime()) / 60000);
    rec.belumDijemputNotif = new Date().toISOString();
    baru.push({
      siswaId: a.siswa.id, tipe: "belum_dijemput",
      pesan: `${a.siswa.panggilan} sudah menunggu ${selisih} menit sejak pukul ${jamDari(rec.pulang)}. Mohon segera dijemput.`,
      mendesak: true
    });
  });
  if (baru.length) {
    simpanDB(d);
    baru.forEach((n) => tambahNotif(n));
  }
  return baru.length;
}

/* Permintaan jemput dari guru ke orang tua (tombol manual) */
function mintaJemput(siswaId) {
  const siswa = getSiswaById(siswaId);
  if (!siswa) return null;
  return tambahNotif({
    siswaId, tipe: "permintaan",
    pesan: `Permintaan dari ${TK.nama}: ${siswa.panggilan} sudah siap dijemput. Mohon datang ke sekolah.`
  });
}

/* ============================================================
   NOTIFIKASI
   ============================================================ */
function tambahNotif({ siswaId, tipe, pesan, mendesak = false }) {
  const d = db();
  const siswa = d.siswa.find((s) => s.id === siswaId);
  const n = {
    id: uid("n"),
    siswaId,
    siswaNama: siswa?.panggilan || "Siswa",
    ortuNama: siswa?.ortuNama || "",
    ortuTelepon: siswa?.ortuTelepon || "",
    tipe,
    pesan,
    waktu: new Date().toISOString(),
    dibaca: false,
    mendesak,
    waTerkirim: false
  };
  d.notifikasi.unshift(n);
  if (d.notifikasi.length > 400) d.notifikasi.length = 400;
  simpanDB(d);
  if (pengaturanSekarang().suaraNotif) bunyikanNotif();
  return n;
}

const getNotifikasi = () => db().notifikasi;
const getNotifSiswa = (siswaId) => db().notifikasi.filter((n) => n.siswaId === siswaId);
const jumlahNotifBelumDibaca = () => db().notifikasi.filter((n) => !n.dibaca).length;

function tandaiDibaca(id) {
  const d = db();
  const n = d.notifikasi.find((x) => x.id === id);
  if (n) { n.dibaca = true; simpanDB(d); }
}

function tandaiSemuaDibaca() {
  const d = db();
  d.notifikasi.forEach((n) => (n.dibaca = true));
  simpanDB(d);
}

function tandaiWaTerkirim(id) {
  const d = db();
  const n = d.notifikasi.find((x) => x.id === id);
  if (n) { n.waTerkirim = true; n.dibaca = true; simpanDB(d); }
}

function hapusNotif(id) {
  const d = db();
  d.notifikasi = d.notifikasi.filter((n) => n.id !== id);
  simpanDB(d);
}

/* Bunyi singkat pakai WebAudio (tanpa file eksternal) */
function bunyikanNotif() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    window.__ac = window.__ac || new AC();
    const ctx = window.__ac;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(880, ctx.currentTime);
    o.frequency.exponentialRampToValueAtTime(1320, ctx.currentTime + 0.12);
    g.gain.setValueAtTime(0.0001, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.16, ctx.currentTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 0.3);
    o.connect(g).connect(ctx.destination);
    o.start();
    o.stop(ctx.currentTime + 0.32);
  } catch (e) { /* diamkan jika browser memblokir audio */ }
}

/* ============================================================
   PENGATURAN
   ============================================================ */
const pengaturanSekarang = () => db().pengaturan || { ...PENGATURAN_AWAL };

function simpanPengaturan(baru) {
  const d = db();
  d.pengaturan = { ...d.pengaturan, ...baru };
  simpanDB(d);
  return d.pengaturan;
}

/* ============================================================
   STATISTIK
   ============================================================ */
function statistik(tgl = hariIni()) {
  const daftar = getAbsensiTanggal(tgl);
  const total = getSiswa().length;
  const hadir = daftar.filter((a) => a.masuk).length;
  const pulang = daftar.filter((a) => a.pulang).length;
  const belumDijemput = daftar.filter((a) => a.pulang && !a.dijemput).length;
  const sudahDijemput = daftar.filter((a) => a.dijemput).length;
  return { total, hadir, pulang, belumDijemput, sudahDijemput, alfa: Math.max(0, total - hadir) };
}

function statistikPerKelas(tgl = hariIni()) {
  const siswa = getSiswa();
  const daftar = getAbsensiTanggal(tgl);
  return TK.kelas.map((k) => {
    const anggota = siswa.filter((s) => s.kelas === k);
    const hadir = anggota.filter((s) => {
      const r = daftar.find((a) => a.siswaId === s.id);
      return r && r.masuk;
    }).length;
    return { kelas: k, total: anggota.length, hadir };
  });
}

/* ============================================================
   EXPORT / RESET
   ============================================================ */
function exportJSON() {
  return JSON.stringify(db(), null, 2);
}

function resetSemua() {
  localStorage.removeItem(STORE_KEY);
  db();
}

/* Tautan WhatsApp siap kirim ke orang tua */
function linkWA(telepon, pesan) {
  return `https://wa.me/${telepon}?text=${encodeURIComponent(pesan)}`;
}