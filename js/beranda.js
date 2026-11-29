/* beranda.js — dashboard guru */

renderHeader(TK.nama, TK.slogan);
renderTabbar("beranda");

/* Sapaan sesuai jam */
(function sapaan() {
  const jam = new Date().getHours();
  const teks = jam < 11 ? "Selamat pagi" : jam < 15 ? "Selamat siang" : jam < 18 ? "Selamat sore" : "Selamat malam";
  $("#greeting").textContent = teks;
  $("#tanggalHero").textContent = tanggalPanjang();
})();

function renderSemua() {
  const s = statistik();
  const set = pengaturanSekarang();

  /* --- statistik --- */
  const kartu = [
    { ikon: "👧", val: s.total, lbl: "Total siswa", cls: "" },
    { ikon: "✅", val: s.hadir, lbl: "Sudah masuk", cls: "stat--green" },
    { ikon: "🏫", val: s.hadir - s.pulang > 0 ? s.hadir - s.pulang : 0, lbl: "Di sekolah", cls: "stat--blue" },
    { ikon: "⏰", val: s.belumDijemput, lbl: "Belum dijemput", cls: "stat--red" }
  ];
  $("#statGrid").innerHTML = kartu.map((k) => `
    <div class="stat ${k.cls}">
      <div class="stat__ic" aria-hidden="true">${k.ikon}</div>
      <div>
        <div class="stat__val">${k.val}</div>
        <div class="stat__lbl">${k.lbl}</div>
      </div>
    </div>`).join("");

  const persen = s.total ? Math.round((s.hadir / s.total) * 100) : 0;
  $("#subStatistik").textContent =
    `${s.hadir} dari ${s.total} anak sudah hadir (${persen}%) · ${s.sudahDijemput} sudah dijemput`;

  /* --- zona kritis --- */
  const belum = daftarBelumDijemput().filter((a) => a.lewat);
  if (belum.length) {
    $("#zonKritis").classList.remove("hide");
    $("#listKritis").innerHTML = belum.slice(0, 3).map((a) => `
      <div class="queue queue--late">
        <div class="queue__time">
          <b>${a.menit}</b><span>menit</span>
        </div>
        ${avatarHTML(a.siswa)}
        <div class="queue__body">
          <div class="kid__nama">${escapeHTML(a.siswa.nama)}</div>
          <div class="kid__meta">Kelas ${escapeHTML(a.siswa.kelas)} · pulang ${jamDari(a.pulang)}</div>
        </div>
        <a class="btn btn--sm btn--primary" href="jemput.html">Jemput</a>
      </div>`).join("");
  } else {
    $("#zonKritis").classList.add("hide");
  }

  /* --- per kelas --- */
  const perKelas = statistikPerKelas();
  $("#perKelas").innerHTML = perKelas.map((k) => {
    const pct = k.total ? Math.round((k.hadir / k.total) * 100) : 0;
    return `
      <div style="margin-bottom:13px">
        <div class="row row--between" style="margin-bottom:5px">
          <span class="small bold">Kelas ${escapeHTML(k.kelas)}</span>
          <span class="small muted">${k.hadir}/${k.total} · ${pct}%</span>
        </div>
        <div style="height:9px;border-radius:6px;background:#f1eefb;overflow:hidden">
          <div style="height:100%;width:${pct}%;border-radius:6px;
               background:linear-gradient(90deg,var(--brand),var(--brand-3));
               transition:width .5s ease"></div>
        </div>
      </div>`;
  }).join("");

  /* --- antrean preview --- */
  const antrean = daftarBelumDijemput();
  if (antrean.length) {
    $("#antreanPreview").innerHTML = antrean.slice(0, 3).map((a) => `
      <div class="queue ${a.lewat ? "queue--late" : ""}">
        <div class="queue__time"><b>${jamDari(a.pulang)}</b><span>pulang</span></div>
        ${avatarHTML(a.siswa)}
        <div class="queue__body">
          <div class="kid__nama">${escapeHTML(a.siswa.panggilan)}</div>
          <div class="kid__meta">${a.lewat ? `Menunggu ${a.menit} menit` : "Menunggu penjemput"}</div>
        </div>
        <a class="btn btn--sm btn--green" href="jemput.html">Konfirmasi</a>
      </div>`).join("");
  } else {
    $("#antreanPreview").innerHTML = `
      <div class="card empty">
        <div class="empty__ic">🎉</div>
        <p>Semua anak sudah dijemput. Tidak ada antrean.</p>
      </div>`;
  }

  /* --- aktivitas --- */
  const semuaNotif = getNotifikasi().slice(0, 4);
  $("#aktivitasPreview").innerHTML = semuaNotif.length
    ? semuaNotif.map(notifItemHTML).join("")
    : `<div class="card empty"><div class="empty__ic">🔔</div><p>Belum ada notifikasi hari ini.</p></div>`;

  /* live badge */
  $("#liveBadge").textContent = `Live · ${jamDari(new Date().toISOString())}`;
}

/* Kartu notifikasi ringkas (dipakai juga di notifikasi.html) */
function notifItemHTML(n) {
  const tipe = NOTIF_TIPE[n.tipe] || { ikon: "🔔", label: "Notifikasi", warna: "ungu" };
  return `
    <div class="notif ${n.dibaca ? "" : "notif--unread"} ${n.mendesak ? "notif--urgent" : ""}">
      <div class="notif__ic notif__ic--${tipe.warna}" aria-hidden="true">${tipe.ikon}</div>
      <div class="notif__body">
        <div class="notif__title">${escapeHTML(n.siswaNama)} · ${escapeHTML(tipe.label)}</div>
        <p class="notif__msg">${escapeHTML(n.pesan)}</p>
        <div class="notif__meta">
          <span>🕐 ${waktuRelatif(n.waktu)}</span>
          <span>👤 ${escapeHTML(n.ortuNama)}</span>
        </div>
      </div>
    </div>`;
}

renderSemua();

/* Perbarui tampilan otomatis tiap 30 detik + saat data berubah */
setInterval(renderSemua, 30000);
window.addEventListener("db:berubah", renderSemua);
mulaiPemantauJemput((n) => {
  renderSemua();
  toast(`${n} peringatan penjemputan terkirim`, "warn");
});