/* ============================================================
   data.js — Data awal (seed) aplikasi Absensi Digital TK
   ============================================================ */

const TK = {
  nama: "TK Contoh Harapan",
  slogan: "Absensi Kartu Digital",
  alamat: "Alamat sekolah contoh",
  telepon: "6280000000000",
  kepala: "Kepala TK Demo",
  tahunAjaran: "2026/2027",
  kelas: ["A1", "A2", "B1", "B2"],
  jamMasuk: "07:00",
  jamPulang: "11:30"
};

/* Pengaturan yang bisa diubah guru di halaman Pengaturan */
const PENGATURAN_AWAL = {
  jamMasuk: "07:00",
  jamPulang: "11:30",
  toleransiMenit: 15,     // batas tunggu sebelum notif "belum dijemput"
  notifOtomatis: true,    // kirim notif otomatis
  suaraNotif: true
};

/* ------------------------------------------------------------
   Daftar siswa
   kartu  : ID unik yang dicetak sebagai QR di kartu pelajar
   penjemput : orang yang boleh menjemput (untuk konfirmasi)
   ------------------------------------------------------------ */
const SISWA_SEED = Array.from({ length: 18 }, (_, index) => {
  const nomor = String(index + 1).padStart(2, "0");
  const nis = String(2026001 + index);
  const hubungan = index % 2 === 0 ? "Ibu" : "Ayah";
  const kelas = ["A1", "A1", "A1", "A1", "A2", "A2", "A2", "A2", "B1", "B1", "B1", "B1", "B2", "B2", "B2", "B2", "A1", "B1"][index];
  const warna = ["#fbbf24", "#38bdf8", "#fb7185", "#34d399", "#a78bfa", "#f97316", "#ec4899", "#22d3ee", "#facc15", "#8b5cf6", "#fb923c", "#4ade80", "#f472b6", "#0ea5e9", "#c084fc", "#f59e0b", "#10b981", "#ef4444"][index];
  const namaWali = `Wali ${nomor}`;
  return {
    id: `s${nomor}`, nis, nama: `Siswa ${nomor}`, panggilan: `Siswa ${nomor}`,
    kelas, jenisKelamin: index % 2 === 0 ? "P" : "L", kartu: `TK-${String(index + 1).padStart(4, "0")}`, warna,
    ortuNama: namaWali, ortuHubungan: hubungan, ortuTelepon: `6280000000${nomor}`,
    alamat: `Alamat contoh ${nomor}`,
    penjemput: [{ nama: namaWali, hubungan }]
  };
});

/* Label & ikon per jenis notifikasi */
const NOTIF_TIPE = {
  masuk: { ikon: "🏫", label: "Tiba di sekolah", warna: "hijau" },
  pulang: { ikon: "🔔", label: "Selesai belajar", warna: "biru" },
  belum_dijemput: { ikon: "⏰", label: "Belum dijemput", warna: "merah" },
  dijemput: { ikon: "🤝", label: "Sudah dijemput", warna: "ungu" },
  permintaan: { ikon: "🙋", label: "Permintaan jemput", warna: "kuning" }
};