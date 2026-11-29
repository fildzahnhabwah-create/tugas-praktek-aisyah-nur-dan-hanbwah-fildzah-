/* laporan.js — rekap absensi harian, cetak, export CSV */

renderHeader(TK.nama, "Laporan");
renderTabbar("laporan");

let tanggal = hariIni();

$("#tanggalLaporan").value = tanggal;
$("#tanggalLaporan").max = hariIni();

function geserTanggal(delta) {
  const d = new Date(tanggal + "T00:00:00");
  d.setDate(d.getDate() + delta);
  const baru = hariIni(d);
  if (baru > hariIni()) return toast("Belum ada data untuk tanggal mendatang", "warn");
  tanggal = baru;
  $("#tanggalLaporan").value = tanggal;
  renderSemua();
}

function dataTanggal() {
  return getSiswa().map((s) => {
    const rec = getAbsensiSiswa(s.id, tanggal);
    return { siswa: s, rec };
  }).sort((a, b) => a.siswa.kelas.localeCompare(b.siswa.kelas) || a.siswa.nama.localeCompare(b.siswa.nama));
}

function renderSemua() {
  const data = dataTanggal();
  const total = data.length;
  const hadir = data.filter((d) => d.rec?.masuk).length;
  const pulang = data.filter((d) => d.rec?.pulang).length;
  const dijemput = data.filter((d) => d.rec?.dijemput).length;
  const belumJemput = pulang - dijemput;

  const labelTanggal = tanggal === hariIni()
    ? `Hari ini · ${tanggalPanjang(new Date())}`
    : tanggalPanjang(new Date(tanggal + "T00:00:00"));
  $("#subLaporan").textContent = labelTanggal;

  /* statistik */
  const kartu = [
    { ikon: "👧", val: total, lbl: "Total siswa", cls: "" },
    { ikon: "✅", val: hadir, lbl: "Hadir", cls: "stat--green" },
    { ikon: "🏠", val: pulang, lbl: "Pulang", cls: "stat--blue" },
    { ikon: "⏰", val: belumJemput < 0 ? 0 : belumJemput, lbl: "Belum dijemput", cls: "stat--red" }
  ];
  $("#statLaporan").innerHTML = kartu.map((k) => `
    <div class="stat ${k.cls}">
      <div class="stat__ic" aria-hidden="true">${k.ikon}</div>
      <div><div class="stat__val">${k.val}</div><div class="stat__lbl">${k.lbl}</div></div>
    </div>`).join("");

  /* tabel */
  if (!total) {
    $("#isiTabel").innerHTML = `<tr><td colspan="6" class="center muted" style="padding:26px">Belum ada data siswa.</td></tr>`;
  } else {
    $("#isiTabel").innerHTML = data.map(({ siswa, rec }) => {
      const jemput = rec?.dijemput;
      return `
        <tr>
          <td>
            <div class="row" style="gap:7px">
              <span class="avatar" style="width:26px;height:26px;flex:0 0 26px;border-radius:8px;font-size:.62rem;background:${siswa.warna}">${inisial(siswa.nama)}</span>
              <span class="nowrap bold" style="font-size:.78rem">${escapeHTML(siswa.panggilan)}</span>
            </div>
          </td>
          <td>${escapeHTML(siswa.kelas)}</td>
          <td class="mono">${rec?.masuk ? jamDari(rec.masuk) : "—"}</td>
          <td class="mono">${rec?.pulang ? jamDari(rec.pulang) : "—"}</td>
          <td>
            ${jemput
              ? `<span class="mono">${jamDari(jemput.waktu)}</span><br><span class="tiny muted">${escapeHTML(jemput.oleh)}</span>`
              : "—"}
          </td>
          <td>${badgeKehadiran(rec)}</td>
        </tr>`;
    }).join("");
  }

  /* rekap kelas */
  const siswaSemua = getSiswa();
  $("#rekapKelas").innerHTML = TK.kelas.map((k) => {
    const anggota = siswaSemua.filter((s) => s.kelas === k);
    const hadirK = anggota.filter((s) => {
      const r = getAbsensiSiswa(s.id, tanggal);
      return r && r.masuk;
    }).length;
    const pct = anggota.length ? Math.round((hadirK / anggota.length) * 100) : 0;
    return `
      <div style="margin-bottom:13px">
        <div class="row row--between" style="margin-bottom:5px">
          <span class="small bold">Kelas ${escapeHTML(k)}</span>
          <span class="small muted">${hadirK}/${anggota.length} · ${pct}%</span>
        </div>
        <div style="height:9px;border-radius:6px;background:#f1eefb;overflow:hidden">
          <div style="height:100%;width:${pct}%;border-radius:6px;background:linear-gradient(90deg,var(--brand),var(--brand-3))"></div>
        </div>
      </div>`;
  }).join("");

  /* riwayat penjemputan */
  const riwayat = data.filter((d) => d.rec?.dijemput)
    .sort((a, b) => new Date(b.rec.dijemput.waktu) - new Date(a.rec.dijemput.waktu));

  $("#subJemput").textContent = riwayat.length ? `${riwayat.length} penjemputan tercatat` : "Belum ada";

  $("#riwayatJemput").innerHTML = riwayat.length
    ? riwayat.map(({ siswa, rec }) => `
        <div class="kid">
          ${avatarHTML(siswa)}
          <div class="kid__body">
            <div class="kid__nama">${escapeHTML(siswa.nama)}</div>
            <div class="kid__meta">
              ${jamDari(rec.pulang)} pulang → ${jamDari(rec.dijemput.waktu)} dijemput
              oleh <b>${escapeHTML(rec.dijemput.oleh)}</b> (${escapeHTML(rec.dijemput.hubungan)})
            </div>
          </div>
          <span class="badge badge--green">${selisihMenit(rec.pulang, rec.dijemput.waktu)} mnt</span>
        </div>`).join("")
    : `<div class="card empty"><div class="empty__ic">🤝</div><p>Belum ada penjemputan pada tanggal ini.</p></div>`;
}

function selisihMenit(a, b) {
  return Math.max(0, Math.round((new Date(b) - new Date(a)) / 60000));
}

/* ---------------- export CSV ---------------- */
function exportCSV() {
  const data = dataTanggal();
  const baris = [
    ["Tanggal", "NIS", "Nama", "Kelas", "Kartu", "Masuk", "Pulang", "Dijemput", "Penjemput", "Hubungan", "Orang Tua", "No WA", "Status"]
  ];

  data.forEach(({ siswa, rec }) => {
    const status = !rec?.masuk ? "Alfa"
      : rec.dijemput ? "Sudah dijemput"
      : rec.pulang ? "Belum dijemput"
      : "Di sekolah";
    baris.push([
      tanggal, siswa.nis, siswa.nama, siswa.kelas, siswa.kartu,
      rec?.masuk ? jamDari(rec.masuk) : "",
      rec?.pulang ? jamDari(rec.pulang) : "",
      rec?.dijemput ? jamDari(rec.dijemput.waktu) : "",
      rec?.dijemput?.oleh || "",
      rec?.dijemput?.hubungan || "",
      siswa.ortuNama, siswa.ortuTelepon, status
    ]);
  });

  const csv = baris.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\r\n");
  unduhFile(`absensi-tk-${tanggal}.csv`, "\uFEFF" + csv, "text/csv;charset=utf-8");
  toast("File CSV terunduh", "ok");
}

/* ---------------- cetak ---------------- */
function cetak() {
  const w = window.open("", "_blank");
  if (!w) return toast("Popup diblokir browser", "warn");

  const data = dataTanggal();
  const rows = data.map(({ siswa, rec }) => `
    <tr>
      <td>${escapeHTML(siswa.nama)}</td>
      <td>${escapeHTML(siswa.kelas)}</td>
      <td>${rec?.masuk ? jamDari(rec.masuk) : "—"}</td>
      <td>${rec?.pulang ? jamDari(rec.pulang) : "—"}</td>
      <td>${rec?.dijemput ? `${jamDari(rec.dijemput.waktu)} (${escapeHTML(rec.dijemput.oleh)})` : "—"}</td>
    </tr>`).join("");

  w.document.write(`<!DOCTYPE html><html><head><title>Laporan Absensi ${tanggal}</title>
    <style>
      body{font-family:system-ui,sans-serif;padding:26px;color:#1f1b2e;font-size:12px}
      h2{margin:0 0 3px;font-size:16px} p{margin:0 0 14px;color:#666;font-size:11px}
      table{width:100%;border-collapse:collapse}
      th,td{border:1px solid #ccc;padding:6px 8px;text-align:left}
      th{background:#f1eefb;font-size:10px;text-transform:uppercase;letter-spacing:.04em}
      .ttd{margin-top:38px;display:flex;justify-content:space-between;gap:40px}
      .ttd div{text-align:center;font-size:11px}
      .line{margin-top:52px;border-top:1px solid #333;padding-top:4px}
    </style></head><body>
    <h2>Laporan Absensi Harian</h2>
    <p>${escapeHTML(TK.nama)} · ${labelTanggalCetak()}</p>
    <table>
      <thead><tr><th>Nama Siswa</th><th>Kelas</th><th>Masuk</th><th>Pulang</th><th>Dijemput</th></tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <div class="ttd">
      <div>Guru Kelas<div class="line">(&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;)</div></div>
      <div>Kepala Sekolah<div class="line">${escapeHTML(TK.kepala)}</div></div>
    </div>
    </body></html>`);
  w.document.close();
  setTimeout(() => w.print(), 600);
}

const labelTanggalCetak = () => tanggalPanjang(new Date(tanggal + "T00:00:00"));

/* ---------------- events ---------------- */
$("#btnMundur").addEventListener("click", () => geserTanggal(-1));
$("#btnMaju").addEventListener("click", () => geserTanggal(1));
$("#btnHariIni").addEventListener("click", () => { tanggal = hariIni(); $("#tanggalLaporan").value = tanggal; renderSemua(); });
$("#tanggalLaporan").addEventListener("change", (e) => {
  if (!e.target.value) return;
  tanggal = e.target.value;
  renderSemua();
});
$("#btnCsv").addEventListener("click", exportCSV);
$("#btnCetak").addEventListener("click", cetak);

renderSemua();
window.addEventListener("db:berubah", renderSemua);