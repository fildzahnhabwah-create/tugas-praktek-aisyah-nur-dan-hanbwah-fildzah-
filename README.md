# 🎒 Absensi Digital TK — Absensi Kartu + Notifikasi Orang Tua

Aplikasi absensi siswa TK berbasis web yang dijalankan **dari HP guru**. Siswa membawa
kartu berisi QR code, guru men-scan kartu dengan kamera HP, lalu sistem otomatis:

1. mencatat kehadiran ke daftar hadir,
2. membuat notifikasi untuk orang tua (lengkap dengan nomor WhatsApp),
3. memunculkan **peringatan bila anak belum dijemput** setelah batas tunggu,
4. mencatat **konfirmasi siapa yang menjemput** anak saat pulang.

Tidak perlu install, tidak perlu server backend, tidak perlu login.
Cukup buka di browser HP. Data siswa dan wali pada versi demo ini menggunakan identitas contoh anonim.

---

## 📁 Struktur Folder

```
absensi-tk/
├── index.html          🏠 Dashboard guru — ringkasan hari ini
├── scan.html           📷 Scan kartu QR (kamera HP / input manual)
├── jemput.html         🤝 Antrean penjemputan + konfirmasi
├── siswa.html          👧 Data siswa + cetak kartu QR
├── laporan.html        📊 Rekap harian, cetak, export CSV
├── notifikasi.html     🔔 Pusat notifikasi + preferensi
├── css/
│   └── style.css       Seluruh tampilan (mobile-first)
└── js/
    ├── data.js         Data awal TK + 18 siswa contoh
    ├── store.js        Lapisan data (localStorage) & seluruh logika
    ├── ui.js           Komponen bersama: header, tabbar, modal, QR, WA
    ├── beranda.js      Logika halaman dashboard
    ├── scan.js         Logika halaman scan
    ├── jemput.js       Logika halaman penjemputan
    ├── siswa.js        Logika halaman data siswa
    ├── laporan.js      Logika halaman laporan
    └── notifikasi.js   Logika halaman notifikasi
```

---

## ▶️ Cara Menjalankan Secara Lokal

Kamera **hanya bisa aktif** di `localhost` atau `https://`. Membuka file langsung
(`file://`) membuat kamera diblokir browser — input kode manual tetap bisa dipakai.

### Cara 1 — Python (paling cepat)

```powershell
cd "c:\project web new\absensi-tk"
python -m http.server 8200
```

Lalu buka: **http://localhost:8200**

### Cara 2 — VS Code Live Server

Klik kanan `index.html` → **Open with Live Server**.

### Cara 3 — Node.js

```powershell
npx serve .
```

> **Catatan penting:** jalankan dari folder `absensi-tk`, bukan dari folder induknya.

---

## 🎬 Alur Demo (5 Menit)

Kalau tidak punya kartu QR fisik, semua bisa didemokan lewat **input kode manual**.

| Langkah | Halaman | Yang dilakukan | Hasil yang diharapkan |
|---|---|---|---|
| 1 | `scan.html` | Mode **Masuk**, ketik `TK-0012` → Proses | Kartu Siswa 12 tercatat masuk + notifikasi ke Wali 12 |
| 2 | `scan.html` | Mode **Pulang**, ketik `TK-0012` → Proses | Tercatat pulang, masuk antrean penjemputan |
| 3 | `jemput.html` | Klik **🤝 Konfirmasi Jemput** | Pilih penjemput → pesan konfirmasi siap dikirim ke WA |
| 4 | `jemput.html` | Lihat panel **⏰ Belum Dijemput** | Ada 2 anak yang menunggu lewat batas waktu |
| 5 | `siswa.html` | Klik 🎫 pada salah satu anak | Kartu QR tampil, bisa dicetak |
| 6 | `laporan.html` | Klik **📊 Export CSV** | File `absensi-tk-YYYY-MM-DD.csv` terunduh |
| 7 | `notifikasi.html` | Geser slider batas tunggu | Mengubah kapan peringatan dikirim |

### Kode kartu contoh

Kode kartu berformat `TK-0001` sampai `TK-0018` (18 siswa).
Kode yang **belum absen** di data contoh: `TK-0004`, `TK-0006`, `TK-0008`, `TK-0012`,
`TK-0015`, `TK-0017`, `TK-0018` — pakai kode ini untuk mencoba scan masuk pertama kali.

### Tombol 🎲 Simulasi

Di halaman `scan.html` ada tombol **🎲 Simulasi** yang memilih siswa acak.
Berguna saat presentasi tanpa kartu fisik.

---

## ✨ Fitur Lengkap

### 1. Kartu QR per siswa
- Setiap siswa punya kode unik (`TK-0001` …) yang digambar menjadi QR.
- Kartu bisa dicetak langsung dari halaman **Siswa** → tombol 🎫 → **🖨️ Cetak Kartu**.
- Ukuran kartu sudah disesuaikan agar rapi saat dicetak di kertas biasa.

### 2. Scan lewat kamera HP guru
- Kamera belakang dipakai otomatis (`facingMode: environment`).
- Ada tombol **🔄 Ganti Kamera** untuk HP dengan banyak lensa.
- Hasil deteksi QR dibatasi 3 detik per kode yang sama agar tidak dobel.
- HP bergetar (`navigator.vibrate`) saat scan berhasil.
- Bila kamera ditolak, muncul pesan jelas + tetap bisa input kode manual.

### 3. Notifikasi otomatis ke orang tua
Tiga jenis notifikasi yang dibuat sistem:

| Tipe | Kapan dibuat | Isi pesan |
|---|---|---|
| 🏫 Masuk | Saat kartu di-scan masuk | "… sudah tiba di TK ABA 03 Karangasem pukul 07:14." |
| 🔔 Pulang | Saat kartu di-scan pulang | "… sudah selesai belajar pukul 11:31, mohon segera dijemput." |
| ⏰ Belum dijemput | Lewat batas tunggu | "… sudah menunggu 42 menit, mohon segera dijemput." |
| 🤝 Dijemput | Setelah konfirmasi | "… sudah dijemput oleh Wali 01 pukul 11:40." |
| 🙋 Permintaan | Guru menekan "Ingatkan Ortu" | Permintaan agar orang tua segera datang |

Notifikasi **tidak dikirim otomatis oleh server** (aplikasi ini tanpa backend),
melainkan disiapkan sebagai pesan siap-kirim. Guru menekan **💬 Kirim WhatsApp**
dan WhatsApp terbuka dengan pesan yang sudah terisi → guru tinggal tekan kirim.

### 4. Peringatan belum dijemput (fitur unggulan)
- Batas tunggu bisa diatur (5–60 menit, default **15 menit**).
- Ada pemeriksa otomatis yang berjalan setiap 60 detik.
- Notifikasi tidak dobel — setiap catatan absensi punya penanda `belumDijemputNotif`.
- Di dashboard muncul kartu merah **⏰ Belum Dijemput** berisi berapa menit anak
  sudah menunggu, diurutkan dari yang paling lama.
- Di halaman penjemputan ada tombol **📢 Ingatkan semua**.

### 5. Konfirmasi penjemputan
- Daftar penjemput yang sah disimpan per siswa (`penjemput: [{nama, hubungan}]`).
- Saat konfirmasi, guru memilih dari daftar itu, atau pilih **Orang lain**
  (wajib mengisi nama minimal 3 huruf).
- Tersimpan: **waktu, nama penjemput, hubungan**.
- Pesan konfirmasi ke orang tua dibuat otomatis.

### 6. Rekap & laporan
- Laporan harian dengan navigasi tanggal (tidak bisa ke tanggal masa depan).
- Rekap persentase kehadiran per kelas.
- Riwayat penjemputan lengkap dengan durasi tunggu.
- **Export CSV** 13 kolom (siap dibuka di Excel, ada BOM UTF-8 agar tidak *berantakan*).
- **Cetak** laporan lengkap dengan kolom tanda tangan kepala sekolah.

### 7. Pengaturan
- Jam masuk & jam pulang.
- Batas tunggu penjemputan.
- Nyalakan/matikan notifikasi otomatis dan suara notifikasi.
- Tombol **🔔 Uji Notif** untuk memastikan sistem notifikasi hidup.

---

## ⌨️ Pintasan & Detail Teknis

### Penyimpanan data
Semua data disimpan di **`localStorage`** browser dengan satu kunci:

```
tk_absensi_v1
```

Bentuknya:

```js
{
  siswa: [ { id, nis, nama, panggilan, kelas, jenisKelamin, kartu,
             warna, ortuNama, ortuHubungan, ortuTelepon, alamat,
             penjemput: [{ nama, hubungan }] } ],
  absensi: [ { id, siswaId, tanggal, masuk, pulang,
               dijemput: { waktu, oleh, hubungan } | null,
               status, belumDijemputNotif } ],
  notifikasi: [ { id, siswaId, siswaNama, ortuNama, ortuTelepon,
                  tipe, pesan, waktu, dibaca, mendesak, waTerkirim } ],
  pengaturan: { jamMasuk, jamPulang, toleransiMenit,
                notifOtomatis, suaraNotif },
  dibuat: "2026-11-04T..."
}
```

### Event & sinkronisasi antar halaman
Setiap penyimpanan memicu event:

```js
window.dispatchEvent(new CustomEvent("db:berubah"));
```

Semua halaman mendengarkan event itu dan me-render ulang otomatis, jadi membuka
beberapa tab sekaligus tetap sinkron.

### Library dari CDN
| Library | Versi | Dipakai untuk |
|---|---|---|
| `qrcodejs` | 1.0.0 | Menggambar QR pada kartu siswa |
| `jsQR` | 1.4.0 | Membaca QR dari frame kamera |

Keduanya butuh internet saat pertama kali dimuat.

### Nomor telepon
Fungsi `normalisasiTelepon()` menyeragamkan format:

```
08000000000   → 628000000000
+6280000000000 → 628000000000
8000000000    → 628000000000
```

Validasi yang dipakai: `/^62\d{8,13}$/`.

### Reset data
Buka DevTools (F12) → Console:

```js
localStorage.removeItem("tk_absensi_v1");
location.reload();
```

Data contoh akan dibuat ulang otomatis, dengan jam yang dihitung dari waktu sekarang
sehingga skenario "belum dijemput" selalu terlihat saat demo.

---

## ⚠️ Batasan (Jujur)

Aplikasi ini adalah **purwarupa/simulasi**, bukan sistem produksi. Batasannya:

| Batasan | Penjelasan | Solusi bila dipakai sungguhan |
|---|---|---|
| **Data per perangkat** | `localStorage` tersimpan di browser masing-masing. HP guru A dan HP guru B **tidak berbagi data**. | Tambahkan backend (Firebase / Supabase) |
| **WhatsApp manual** | Pesan disiapkan, tapi guru tetap harus menekan "kirim". Tidak ada push otomatis. | WhatsApp Business API / Wablas / Fonnte |
| **Kamera butuh localhost/https** | Tidak bisa dari `file://`. | Jalankan server lokal atau hosting HTTPS |
| **Butuh internet untuk QR** | `qrcodejs` dan `jsQR` dari CDN. | Unduh library ke folder `vendor/` |
| **Belum ada login** | Siapa pun yang membuka aplikasi bisa mengubah data. | Tambahkan autentikasi guru |
| **Belum ada multi-kelas/hari** | Data dikelompokkan per tanggal, tanpa tahun ajaran terpisah. | Perluas skema database |

---

## 🚀 Rencana Pengembangan Lanjutan

Kalau aplikasi ini mau dipakai di sekolah sungguhan, urutan yang disarankan:

1. **Backend nyata** — Firebase Firestore atau Supabase sebagai basis data bersama.
2. **Login guru** — Firebase Auth / Supabase Auth, dengan peran *guru* dan *admin*.
3. **Push notification otomatis** — Firebase Cloud Messaging (gratis) agar orang tua
   dapat notifikasi di HP tanpa guru menekan tombol kirim.
4. **WhatsApp gateway** — Wablas / Fonnte / WhatsApp Cloud API untuk pesan otomatis.
5. **Kartu fisik** — cetak QR di kertas PVC, atau ganti ke RFID/NFC bila anggaran ada.
6. **PWA** — tambahkan `manifest.json` + service worker agar bisa di-*install* di HP
   seperti aplikasi biasa dan tetap terbuka saat offline.
7. **Rapor kehadiran bulanan** — rekap otomatis per bulan untuk laporan ke dinas.

---

## 🧪 Checklist Pengujian

Sudah diuji di browser (Chromium) dan lolos:

- [x] Dashboard menghitung statistik dengan benar
- [x] Scan masuk mencatat kehadiran + membuat notifikasi
- [x] Scan ulang kode yang sama ditolak ("sudah absen masuk")
- [x] Scan pulang tanpa absen masuk ditolak dengan pesan jelas
- [x] Konfirmasi penjemputan tersimpan lengkap (waktu, nama, hubungan)
- [x] Peringatan belum dijemput muncul dan tidak dobel
- [x] Tambah siswa: kode kartu otomatis (`TK-0019`), validasi NIS/telepon
- [x] Kode kartu duplikat ditolak
- [x] Kartu QR tampil dan bisa dicetak
- [x] Pengaturan tersimpan dan langsung berpengaruh
- [x] Export CSV terunduh
- [x] Navigasi tanggal tidak bisa ke masa depan
- [x] Tidak ada error JavaScript di console pada semua halaman

---

## 👤 Informasi Proyek

- **Jenis:** Proyek web pembelajaran
- **Teknologi:** HTML5, CSS3, JavaScript (vanilla, tanpa framework)
- **Tema:** Absensi digital berbasis kartu untuk Taman Kanak-kanak
- **Uji coba lokal:** `http://localhost:8200`