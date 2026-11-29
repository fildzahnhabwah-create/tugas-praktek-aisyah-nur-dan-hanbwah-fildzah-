/* jemput.js — antrean & konfirmasi penjemputan */

renderHeader(TK.nama, "Penjemputan");
renderTabbar("jemput");

function renderSemua() {
  const set = pengaturanSekarang();
  const antrean = daftarBelumDijemput();
  const lewat = antrean.filter((a) => a.lewat);

  $("#heroCount").textContent = antrean.length;
  $("#subAntrean").textContent = antrean.length
    ? `${antrean.length} anak menunggu · batas tunggu ${set.toleransiMenit} menit`
    : "Tidak ada antrean penjemputan";

  /* --- peringatan --- */
  if (lewat.length) {
    $("#peringatanBox").innerHTML = `
      <div class="card" style="margin-top:12px;border-color:#fca5a5;background:linear-gradient(90deg,#fff5f5,#fff)">
        <div class="row" style="align-items:flex-start">
          <div style="font-size:1.5rem" aria-hidden="true">⏰</div>
          <div class="grow">
            <div class="bold" style="font-size:.88rem;color:#b91c1c">${lewat.length} anak belum dijemput</div>
            <p class="small" style="margin:2px 0 0">
              Sudah melewati batas tunggu ${set.toleransiMenit} menit. Notifikasi otomatis sudah dikirim ke orang tua.
            </p>
          </div>
        </div>
      </div>`;
  } else {
    $("#peringatanBox").innerHTML = "";
  }

  /* --- antrean --- */
  if (!antrean.length) {
    $("#antreanList").innerHTML = `
      <div class="card empty">
        <div class="empty__ic">🎉</div>
        <p>Semua anak sudah dijemput.<br>Belum ada yang menunggu.</p>
      </div>`;
  } else {
    $("#antreanList").innerHTML = antrean.map((a) => {
      const s = a.siswa;
      return `
        <div class="queue ${a.lewat ? "queue--late" : ""}">
          <div class="queue__time">
            <b>${jamDari(a.pulang)}</b>
            <span>pulang</span>
          </div>
          ${avatarHTML(s)}
          <div class="queue__body">
            <div class="kid__nama">${escapeHTML(s.nama)}</div>
            <div class="kid__meta">Kelas ${escapeHTML(s.kelas)} · ${a.menit} menit menunggu</div>
            <div style="margin-top:5px">
              ${a.lewat
                ? `<span class="badge badge--red badge--dot">Lewat batas</span>`
                : `<span class="badge badge--amber badge--dot">Menunggu</span>`}
              <span class="badge badge--gray">👤 ${escapeHTML(s.ortuNama)}</span>
            </div>
          </div>
        </div>
        <div class="btn-group" style="margin:-2px 0 13px;padding-left:2px">
          <button class="btn btn--green btn--sm" data-jemput="${s.id}">🤝 Konfirmasi Jemput</button>
          <button class="btn btn--outline btn--sm" data-ingatkan="${s.id}">💬 Ingatkan Ortu</button>
        </div>`;
    }).join("");
  }

  /* --- sudah dijemput --- */
  const selesai = getAbsensiTanggal()
    .filter((a) => a.dijemput)
    .map((a) => ({ ...a, siswa: getSiswaById(a.siswaId) }))
    .filter((a) => a.siswa)
    .sort((a, b) => new Date(b.dijemput.waktu) - new Date(a.dijemput.waktu));

  $("#subSelesai").textContent = selesai.length
    ? `${selesai.length} anak sudah dijemput hari ini`
    : "Belum ada";

  if (!selesai.length) {
    $("#selesaiList").innerHTML = `<div class="card empty"><div class="empty__ic">📋</div><p>Belum ada penjemputan tercatat.</p></div>`;
  } else {
    $("#selesaiList").innerHTML = selesai.map((a) => `
      <div class="kid">
        ${avatarHTML(a.siswa)}
        <div class="kid__body">
          <div class="kid__nama">${escapeHTML(a.siswa.nama)}</div>
          <div class="kid__meta">
            Dijemput ${jamDari(a.dijemput.waktu)} oleh <b>${escapeHTML(a.dijemput.oleh)}</b>
            (${escapeHTML(a.dijemput.hubungan)})
          </div>
        </div>
        <span class="badge badge--green badge--dot">Selesai</span>
      </div>`).join("");
  }

  /* pasang aksi */
  $$("[data-jemput]").forEach((b) =>
    b.addEventListener("click", () => bukaKonfirmasi(b.dataset.jemput)));
  $$("[data-ingatkan]").forEach((b) =>
    b.addEventListener("click", () => ingatkanOrtu(b.dataset.ingatkan)));
}

/* ---------------- modal konfirmasi ---------------- */
function bukaKonfirmasi(siswaId) {
  const siswa = getSiswaById(siswaId);
  if (!siswa) return;

  const opsi = [
    ...siswa.penjemput,
    { nama: "Orang lain", hubungan: "Lainnya" }
  ];

  bukaModal(`
    <div class="row" style="gap:12px;margin-bottom:14px">
      ${avatarHTML(siswa, "avatar--lg")}
      <div class="grow">
        <div class="bold" style="font-size:.98rem">${escapeHTML(siswa.nama)}</div>
        <div class="small muted">Kelas ${escapeHTML(siswa.kelas)} · ${escapeHTML(siswa.kartu)}</div>
      </div>
    </div>

    <div class="field">
      <label class="field__label" for="pilihPenjemput">Siapa yang menjemput? <span class="req">*</span></label>
      <select class="select" id="pilihPenjemput">
        ${opsi.map((o, i) => `<option value="${i}">${escapeHTML(o.nama)} — ${escapeHTML(o.hubungan)}</option>`).join("")}
      </select>
      <div class="field__hint">Daftar orang yang berhak menjemput menurut data siswa.</div>
    </div>

    <div class="field hide" id="fieldNamaLain">
      <label class="field__label" for="namaLain">Nama penjemput <span class="req">*</span></label>
      <input class="input" id="namaLain" placeholder="Nama lengkap penjemput">
      <div class="field__err">Nama penjemput wajib diisi</div>
    </div>

    <div class="field">
      <label class="field__label">Orang tua</label>
      <input class="input" value="${escapeHTML(siswa.ortuNama)} · ${escapeHTML(siswa.ortuTelepon)}" readonly>
    </div>

    <div class="btn-group" style="margin-top:16px">
      <button class="btn btn--green grow" id="btnSimpanJemput">✅ Konfirmasi Penjemputan</button>
      <button class="btn btn--outline" data-tutup>Batal</button>
    </div>
  `, { judul: "Konfirmasi Penjemputan" });

  const sel = $("#pilihPenjemput");
  sel.addEventListener("change", () => {
    const lain = opsi[Number(sel.value)].nama === "Orang lain";
    $("#fieldNamaLain").classList.toggle("hide", !lain);
    if (lain) $("#namaLain").focus();
  });

  $("#btnSimpanJemput").addEventListener("click", () => {
    const pilihan = opsi[Number(sel.value)];
    let oleh = pilihan.nama;
    let hubungan = pilihan.hubungan;

    if (oleh === "Orang lain") {
      const nama = $("#namaLain").value.trim();
      if (nama.length < 3) {
        $("#fieldNamaLain").classList.add("has-error");
        $("#namaLain").focus();
        return;
      }
      oleh = nama;
      hubungan = "Lainnya";
    }

    const hasil = konfirmasiJemput(siswaId, oleh, hubungan);
    if (!hasil.ok) {
      toast("Gagal menyimpan konfirmasi", "err");
      return;
    }

    tutupModal();
    renderSemua();

    /* tawarkan kirim WhatsApp notifikasi penjemputan */
    setTimeout(() => {
      bukaModal(`
        <div class="scan-result scan-result--ok" style="border:0;background:transparent;padding:0">
          <div class="scan-result__ic">🤝</div>
          <h3 style="margin-top:8px">Penjemputan tercatat</h3>
          <p class="small" style="margin:0 0 12px">
            <b>${escapeHTML(siswa.panggilan)}</b> sudah dijemput oleh
            <b>${escapeHTML(oleh)}</b> (${escapeHTML(hubungan)}).
          </p>
          <div style="background:#fff;border:1px solid var(--line);border-radius:12px;padding:10px;text-align:left;margin-bottom:12px">
            <div class="tiny muted" style="text-transform:uppercase;letter-spacing:.05em;font-weight:700">Pesan ke orang tua</div>
            <div class="small" style="margin-top:3px">${escapeHTML(hasil.notif.pesan)}</div>
          </div>
          <div class="btn-group" style="justify-content:center">
            <button class="btn btn--green" id="btnWaJemput">💬 Kirim WhatsApp</button>
            <button class="btn btn--outline" data-tutup>Selesai</button>
          </div>
        </div>
      `, { judul: "Berhasil" });

      $("#btnWaJemput")?.addEventListener("click", () => {
        kirimWA(hasil.notif);
        toast("Membuka WhatsApp orang tua…", "ok");
      });
    }, 260);
  });
}

/* ---------------- ingatkan ortu ---------------- */
function ingatkanOrtu(siswaId) {
  const notif = mintaJemput(siswaId);
  if (!notif) return toast("Data siswa tidak ditemukan", "err");

  const siswa = getSiswaById(siswaId);
  bukaModal(`
    <p class="small">Pesan pengingat untuk <b>${escapeHTML(siswa.ortuNama)}</b>:</p>
    <div style="background:#f7f5ff;border:1px solid var(--line);border-radius:12px;padding:12px;font-size:.82rem;line-height:1.5">
      ${escapeHTML(notif.pesan)}
    </div>
    <div class="btn-group" style="margin-top:14px">
      <button class="btn btn--green grow" id="btnWa2">💬 Kirim WhatsApp</button>
      <button class="btn btn--outline" data-tutup>Tutup</button>
    </div>
  `, { judul: "Ingatkan Orang Tua" });

  $("#btnWa2")?.addEventListener("click", () => {
    kirimWA(notif);
    toast("Membuka WhatsApp…", "ok");
  });
}

$("#btnPanggilSemua").addEventListener("click", () => {
  const antrean = daftarBelumDijemput();
  if (!antrean.length) return toast("Tidak ada anak yang menunggu", "warn");
  if (!confirm(`Kirim pengingat ke ${antrean.length} orang tua sekaligus?`)) return;

  antrean.forEach((a) => mintaJemput(a.siswa.id));
  renderSemua();
  toast(`${antrean.length} pengingat terkirim`, "ok");
});

renderSemua();
setInterval(renderSemua, 20000);
window.addEventListener("db:berubah", renderSemua);
mulaiPemantauJemput((n) => {
  renderSemua();
  toast(`${n} peringatan otomatis terkirim`, "warn");
});