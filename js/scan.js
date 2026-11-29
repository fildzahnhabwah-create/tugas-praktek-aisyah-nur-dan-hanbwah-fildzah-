/* scan.js — pemindaian kartu QR + input manual */

renderHeader(TK.nama, "Scan Kartu");
renderTabbar("scan");

const qs = new URLSearchParams(location.search);
let mode = qs.get("mode") === "pulang" ? "pulang" : "masuk";

let stream = null;
let rafId = null;
let kameraIndex = 0;
let daftarKamera = [];
let terakhirDiproses = { kode: null, waktu: 0 };
let logSesi = [];

const video = $("#video");
const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d", { willReadFrequently: true });

/* ---------------- mode ---------------- */
function setMode(m) {
  mode = m;
  $$(".seg__btn").forEach((b) => b.classList.toggle("is-active", b.dataset.mode === m));
  $("#scanHint").textContent = m === "masuk"
    ? "Scan kartu saat anak datang ke sekolah"
    : "Scan kartu saat anak pulang / selesai belajar";
  const url = new URL(location.href);
  url.searchParams.set("mode", m);
  history.replaceState(null, "", url);
}
$$(".seg__btn").forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mode)));
setMode(mode);

/* ---------------- kamera ---------------- */
async function mulaiKamera() {
  $("#scanHint").textContent = "Menyiapkan kamera…";
  try {
    if (!navigator.mediaDevices?.getUserMedia) throw new Error("Browser tidak mendukung kamera");

    daftarKamera = (await navigator.mediaDevices.enumerateDevices())
      .filter((d) => d.kind === "videoinput");

    const constraint = {
      video: daftarKamera.length > 1
        ? { deviceId: { exact: daftarKamera[kameraIndex].deviceId } }
        : { facingMode: { ideal: "environment" } },
      audio: false
    };

    stream = await navigator.mediaDevices.getUserMedia(constraint);
    video.srcObject = stream;
    await video.play();

    $("#scanOff").hidden = true;
    $("#statusKamera").textContent = "Kamera aktif";
    $("#statusKamera").className = "badge badge--green badge--dot";
    $("#scanHint").textContent = mode === "masuk"
      ? "Arahkan QR kartu ke dalam kotak"
      : "Scan kartu untuk absen pulang";

    mulaiDeteksi();
  } catch (err) {
    console.warn(err);
    $("#scanOff").hidden = false;
    $("#statusKamera").textContent = "Kamera mati";
    $("#statusKamera").className = "badge badge--red badge--dot";
    $("#scanHint").textContent = "Gunakan input kode manual di bawah";
    const pesan = err.name === "NotAllowedError"
      ? "Izin kamera ditolak. Aktifkan lewat ikon 🔒 di address bar, lalu muat ulang."
      : "Kamera tidak tersedia. Masukkan kode kartu secara manual.";
    $("#scanOff p").textContent = pesan;
  }
}

function hentikanKamera() {
  if (rafId) cancelAnimationFrame(rafId);
  rafId = null;
  if (stream) {
    stream.getTracks().forEach((t) => t.stop());
    stream = null;
  }
  video.srcObject = null;
  $("#statusKamera").textContent = "Kamera mati";
  $("#statusKamera").className = "badge badge--red badge--dot";
  $("#scanHint").textContent = "Kamera dihentikan";
}

function mulaiDeteksi() {
  if (rafId) cancelAnimationFrame(rafId);

  const deteksi = () => {
    if (!stream) return;
    if (video.readyState === video.HAVE_ENOUGH_DATA && window.jsQR) {
      const w = video.videoWidth;
      const h = video.videoHeight;
      if (w && h) {
        /* perkecil supaya hemat CPU */
        const skala = Math.min(1, 480 / Math.max(w, h));
        canvas.width = Math.round(w * skala);
        canvas.height = Math.round(h * skala);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

        const img = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const kode = window.jsQR(img.data, img.width, img.height, { inversionAttempts: "dontInvert" });

        if (kode && kode.data && kode.data.trim()) {
          const isi = kode.data.trim().toUpperCase();
          const sekarang = Date.now();
          /* cegah scan berulang kartu yang sama dalam 3 detik */
          if (isi !== terakhirDiproses.kode || sekarang - terakhirDiproses.waktu > 3000) {
            terakhirDiproses = { kode: isi, waktu: sekarang };
            prosesKode(isi);
          }
        }
      }
    }
    rafId = requestAnimationFrame(deteksi);
  };
  rafId = requestAnimationFrame(deteksi);
}

$("#btnNyalakan").addEventListener("click", mulaiKamera);
$("#btnStopKamera").addEventListener("click", hentikanKamera);
$("#btnGantiKamera").addEventListener("click", async () => {
  if (daftarKamera.length < 2) return toast("Hanya satu kamera terdeteksi", "warn");
  kameraIndex = (kameraIndex + 1) % daftarKamera.length;
  hentikanKamera();
  await mulaiKamera();
  toast(`Kamera ${kameraIndex + 1} aktif`, "ok");
});

/* ---------------- proses hasil ---------------- */
function prosesKode(kode) {
  const hasil = mode === "masuk" ? scanMasuk(kode) : scanPulang(kode);
  tampilHasil(hasil, kode);
  tambahLog(hasil, kode);

  if (navigator.vibrate) navigator.vibrate(hasil.ok ? 60 : [40, 60, 40]);

  /* mode pulang: langsung tawarkan kirim WhatsApp */
  if (hasil.ok) {
    const s = hasil.siswa;
    if (hasil.notif) {
      const ortuLabel = `${s.ortuNama} (${s.ortuTelepon})`;
      toast(hasil.alasan === "sudah-pulang"
        ? `${s.panggilan} sudah dipulangkan sebelumnya`
        : `Notifikasi terkirim ke ${ortuLabel}`, "ok");
    }
  }
}

function tampilHasil(hasil, kodeDikirim) {
  const box = $("#hasilScan");

  if (!hasil.ok) {
    const peta = {
      "kartu-tidak-dikenal": { ic: "❓", judul: "Kartu tidak dikenal", sub: `Kode "<b>${escapeHTML(kodeDikirim)}</b>" belum terdaftar.` },
      "sudah-masuk": { ic: "ℹ️", judul: "Sudah absen masuk", sub: `Anak ini sudah discan masuk pukul <b>${hasil.jam}</b>.` },
      "belum-masuk": { ic: "⚠️", judul: "Belum absen masuk", sub: "Scan kartu masuk terlebih dahulu sebelum pulang." },
      "sudah-pulang": { ic: "ℹ️", judul: "Sudah absen pulang", sub: `Sudah dipulangkan pukul <b>${hasil.jam}</b>.` }
    }[hasil.alasan] || { ic: "⚠️", judul: "Gagal", sub: "Terjadi kesalahan." };

    box.innerHTML = `
      <div class="scan-result scan-result--warn">
        <div class="scan-result__ic">${peta.ic}</div>
        ${hasil.siswa ? `<div class="scan-result__name">${escapeHTML(hasil.siswa.nama)}</div>
        <div class="scan-result__meta">Kelas ${escapeHTML(hasil.siswa.kelas)}</div>` : ""}
        <h3 style="margin-top:10px;font-size:1rem">${peta.judul}</h3>
        <p class="small" style="margin:0">${peta.sub}</p>
        ${hasil.alasan === "sudah-pulang" && !hasil.dijemput
          ? `<a class="btn btn--green btn--block" style="margin-top:12px" href="jemput.html">Buka halaman penjemputan</a>`
          : ""}
      </div>`;
    return;
  }

  const s = hasil.siswa;
  const masuk = mode === "masuk";
  const ortu = `${s.ortuNama} · ${s.ortuTelepon}`;

  box.innerHTML = `
    <div class="scan-result scan-result--ok">
      <div class="scan-result__ic">${masuk ? "✅" : "🏠"}</div>
      <div class="scan-result__name">${escapeHTML(s.nama)}</div>
      <div class="scan-result__meta">Kelas ${escapeHTML(s.kelas)} · ${escapeHTML(s.kartu)}</div>
      <div class="scan-result__big">${hasil.jam}</div>
      <div class="small" style="margin-bottom:12px">${masuk ? "Tercatat masuk" : "Tercatat pulang · menunggu dijemput"}</div>

      <div style="background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;text-align:left;margin-bottom:12px">
        <div class="tiny muted" style="text-transform:uppercase;letter-spacing:.05em;font-weight:700">Notifikasi terkirim ke orang tua</div>
        <div class="small bold" style="margin-top:2px">${escapeHTML(ortu)}</div>
        <div class="tiny muted" style="margin-top:5px;line-height:1.45">${escapeHTML(hasil.notif?.pesan || "")}</div>
      </div>

      <div class="btn-group" style="justify-content:center">
        <button class="btn btn--green btn--sm" id="btnWa">💬 Kirim WhatsApp</button>
        ${!masuk ? `<a class="btn btn--outline btn--sm" href="jemput.html">🤝 Halaman Jemput</a>` : ""}
        <button class="btn btn--outline btn--sm" id="btnLanjut">Scan lagi</button>
      </div>
    </div>`;

  $("#btnWa")?.addEventListener("click", () => {
    if (hasil.notif) kirimWA(hasil.notif);
    toast("Membuka WhatsApp orang tua…", "ok");
  });
  $("#btnLanjut")?.addEventListener("click", () => {
    box.innerHTML = "";
    terakhirDiproses = { kode: null, waktu: 0 };
  });

  box.scrollIntoView({ behavior: "smooth", block: "nearest" });
}

function tambahLog(hasil, kode) {
  logSesi.unshift({
    waktu: new Date().toISOString(),
    mode,
    ok: hasil.ok,
    nama: hasil.siswa?.nama || `Kode ${kode}`,
    kelas: hasil.siswa?.kelas || "—",
    warna: hasil.siswa?.warna || "#8b5cf6",
    alasan: hasil.alasan || null
  });
  if (logSesi.length > 30) logSesi.length = 30;
  renderLog();
}

function renderLog() {
  const box = $("#logScan");
  if (!logSesi.length) {
    box.innerHTML = `<div class="card empty"><div class="empty__ic">📷</div><p>Belum ada scan pada sesi ini.</p></div>`;
    return;
  }
  box.innerHTML = logSesi.map((l) => `
    <div class="kid">
      <span class="avatar" style="background:${l.warna}">${inisial(l.nama)}</span>
      <div class="kid__body">
        <div class="kid__nama">${escapeHTML(l.nama)}</div>
        <div class="kid__meta">Kelas ${escapeHTML(l.kelas)} · ${l.mode === "masuk" ? "Masuk" : "Pulang"} · ${jamDari(l.waktu)}</div>
      </div>
      ${l.ok ? `<span class="badge badge--green">Berhasil</span>` : `<span class="badge badge--amber">${escapeHTML(alasanTeks(l.alasan))}</span>`}
    </div>`).join("");
}

const alasanTeks = (a) => ({
  "kartu-tidak-dikenal": "Kartu asing",
  "sudah-masuk": "Sudah masuk",
  "belum-masuk": "Belum masuk",
  "sudah-pulang": "Sudah pulang"
}[a] || "Gagal");

$("#btnBersihkanLog").addEventListener("click", () => {
  logSesi = [];
  renderLog();
  toast("Riwayat sesi dibersihkan", "ok");
});

/* ---------------- input manual ---------------- */
function kirimManual() {
  const el = $("#kodeManual");
  const kode = el.value.trim().toUpperCase();
  if (!kode) {
    toast("Masukkan kode kartu dulu", "warn");
    el.focus();
    return;
  }
  prosesKode(kode);
  el.value = "";
}

$("#btnKirimKode").addEventListener("click", kirimManual);
$("#kodeManual").addEventListener("keydown", (e) => {
  if (e.key === "Enter") { e.preventDefault(); kirimManual(); }
});

/* Chip contoh kode untuk demo cepat */
function renderChipKode() {
  const contoh = getSiswa().slice(0, 4);
  $("#chipKode").innerHTML = contoh.map((s) =>
    `<button class="chip" data-kode="${escapeHTML(s.kartu)}">${escapeHTML(s.panggilan)} · ${escapeHTML(s.kartu)}</button>`
  ).join("");
  $$("#chipKode .chip").forEach((b) =>
    b.addEventListener("click", () => prosesKode(b.dataset.kode)));
}
renderChipKode();

/* Simulasi acak untuk presentasi tanpa kartu fisik */
$("#btnDemo").addEventListener("click", () => {
  const semua = getSiswa();
  const s = semua[Math.floor(Math.random() * semua.length)];
  prosesKode(s.kartu);
});

/* ---------------- siklus hidup ---------------- */
renderLog();
mulaiKamera();

document.addEventListener("visibilitychange", () => {
  if (document.hidden) hentikanKamera();
  else if (!stream) mulaiKamera();
});

window.addEventListener("beforeunload", hentikanKamera);

mulaiPemantauJemput((n) => toast(`${n} peringatan penjemputan baru`, "warn"));