# MAKALAH

## RANCANG BANGUN PROTOTIPE SISTEM ABSENSI DIGITAL PADA TK ABA 03 KARANGASEM BERBASIS QR CODE

Disusun untuk memenuhi tugas praktik pengembangan web

**Disusun oleh:**

1. Aisyah Nur
2. Habwah Fildzah

**Nama sekolah: TK ABA 03 Karangasem**

**Alamat: Jetak, Paciran, Lamongan**

**Tahun: 2026**

---

## KATA PENGANTAR

Puji syukur ke hadirat Tuhan Yang Maha Esa karena makalah berjudul “Sistem Absensi Digital Taman Kanak-Kanak Berbasis QR Code” ini dapat disusun. Makalah ini menjelaskan latar belakang, perancangan, implementasi, pengujian, serta batasan aplikasi absensi berbasis web yang dikembangkan sebagai proyek praktik.

Aplikasi ini dirancang untuk membantu guru mencatat kehadiran, memantau penjemputan, dan menyiapkan pemberitahuan bagi orang tua. Makalah ini juga menjelaskan bahwa aplikasi masih berupa prototipe dan belum menggantikan sistem produksi yang memerlukan server bersama, autentikasi, serta perlindungan data yang lebih kuat.

Penulis menyadari bahwa makalah ini masih dapat disempurnakan. Saran dan masukan diharapkan agar aplikasi dan dokumentasinya menjadi lebih baik.

**Paciran, 2026 — Penyusun**

---

## DAFTAR ISI

1. Abstrak
2. BAB I Pendahuluan
   - 1.1 Latar Belakang
   - 1.2 Rumusan Masalah
   - 1.3 Tujuan
   - 1.4 Manfaat
   - 1.5 Batasan Masalah
   - 1.6 Profil Proyek
3. BAB II Landasan Teori
   - 2.1 Sistem Informasi
   - 2.2 QR Code
   - 2.3 Aplikasi Web
   - 2.4 Penyimpanan Browser
   - 2.5 Akses Kamera
4. BAB III Analisis dan Perancangan
   - 3.1 Pendekatan Pengembangan
   - 3.2 Analisis Kebutuhan
   - 3.3 Arsitektur Sistem
   - 3.4 Alur Kerja
   - 3.5 Struktur Data
5. BAB IV Implementasi dan Pengujian
   - 4.1 Implementasi
   - 4.2 Pengujian Fungsional
   - 4.3 Keterbatasan dan Keamanan Data
6. BAB V Penutup
   - 5.1 Kesimpulan
   - 5.2 Saran
7. Daftar Pustaka
8. Lampiran

---

## ABSTRAK

Pencatatan kehadiran dan pengelolaan penjemputan merupakan kegiatan rutin di taman kanak-kanak. Makalah ini membahas prototipe aplikasi web absensi digital untuk TK ABA 03 Karangasem yang menggunakan kode QR pada kartu siswa. Guru dapat memindai kartu melalui kamera atau memasukkan kode secara manual, mencatat kedatangan dan kepulangan, memantau antrean penjemputan, mengelola data siswa, serta membuat laporan harian dan ekspor CSV. Aplikasi menggunakan HTML, CSS, dan JavaScript tanpa backend; data disimpan di `localStorage` pada browser. Konfigurasi sekolah pada versi proyek mencakup kelas PAUD, TK A, dan TK B dengan jam belajar 07.00–09.30. Pesan WhatsApp disiapkan untuk ditinjau dan dikirim manual oleh guru, bukan dikirim otomatis oleh server. Prototipe cocok untuk demonstrasi, tetapi belum dapat dianggap sebagai sistem produksi karena belum memiliki autentikasi maupun penyimpanan terpusat. Penggunaan nyata memerlukan pengamanan dan pengujian tambahan, terutama karena data yang dikelola menyangkut anak.

**Kata kunci:** absensi digital, taman kanak-kanak, QR Code, aplikasi web, penjemputan.

---

# BAB I — PENDAHULUAN

## 1.1 Latar Belakang

Kehadiran siswa merupakan informasi penting bagi guru dan sekolah. Pada jenjang taman kanak-kanak, pencatatan kehadiran berkaitan erat dengan keselamatan anak: guru perlu mengetahui siapa yang sudah tiba, siapa yang masih berada di sekolah, dan apakah anak telah dijemput oleh pihak yang sesuai.

Pencatatan menggunakan kertas dapat memerlukan waktu dan menyulitkan pencarian rekap. Selain itu, informasi tentang kedatangan atau kepulangan anak perlu disampaikan dengan jelas kepada orang tua. Perkembangan perangkat seluler dan teknologi web memungkinkan proses tersebut dibantu oleh aplikasi sederhana.

Berdasarkan kebutuhan tersebut, dibuat prototipe Absensi Digital TK. Setiap siswa memiliki kode kartu unik yang dapat dibaca sebagai QR Code. Guru menggunakan aplikasi melalui browser untuk mencatat kehadiran dan kepulangan, melihat antrean penjemputan, serta menyiapkan pesan bagi orang tua. Aplikasi ini berfokus pada demonstrasi alur kerja dan belum dirancang sebagai layanan produksi.

## 1.2 Rumusan Masalah

1. Bagaimana merancang aplikasi web untuk mencatat kehadiran siswa TK ABA 03 Karangasem menggunakan kode QR?
2. Bagaimana membantu guru memantau siswa yang sudah pulang tetapi belum dijemput?
3. Bagaimana menyajikan data kehadiran dan riwayat penjemputan agar mudah diperiksa?
4. Apa saja batasan prototipe yang perlu diperhatikan sebelum digunakan di sekolah?

## 1.3 Tujuan

1. Membuat prototipe absensi digital yang dapat digunakan melalui browser.
2. Menerapkan pemindaian kartu QR dan input kode secara manual.
3. Menyediakan informasi antrean penjemputan, rekap harian, dan data siswa.
4. Mendokumentasikan batasan teknis serta kebutuhan pengembangan selanjutnya.

## 1.4 Manfaat

**Bagi guru:** membantu pencatatan kehadiran, memantau antrean penjemputan, dan menyiapkan pesan informasi kepada orang tua.

**Bagi sekolah:** memberikan contoh digitalisasi proses administrasi harian dan menjadi dasar evaluasi kebutuhan sistem yang lebih lengkap.

**Bagi pengembang/pelajar:** menjadi media pembelajaran HTML, CSS, JavaScript, penggunaan kamera browser, penyimpanan lokal, serta perancangan alur aplikasi.

## 1.5 Batasan Masalah

1. Aplikasi merupakan prototipe front-end tanpa backend dan tanpa login.
2. Data tersimpan di browser/perangkat yang digunakan dan tidak tersinkron otomatis ke perangkat lain.
3. Pengiriman WhatsApp tidak otomatis; aplikasi hanya menyiapkan pesan untuk dibuka dan dikirim oleh guru.
4. Pemindaian kamera memerlukan izin pengguna dan konteks aman seperti `localhost` atau HTTPS.
5. Data awal pada repositori merupakan data contoh anonim, bukan data siswa sebenarnya.

## 1.6 Profil Proyek

| Informasi | Keterangan |
|---|---|
| Nama aplikasi | Absensi Digital TK |
| Sekolah | TK ABA 03 Karangasem |
| Lokasi | Jetak, Paciran, Lamongan |
| Jenjang/kelompok | PAUD, TK A, dan TK B |
| Jam sekolah pada konfigurasi | 07.00–09.30 |
| Tahun ajaran pada konfigurasi | 2026/2027 |
| Bentuk aplikasi | Situs web statis/prototipe front-end |

---

# BAB II — LANDASAN TEORI

## 2.1 Sistem Informasi

Sistem informasi menggabungkan prosedur dan teknologi untuk mengolah data menjadi informasi yang dapat digunakan. Dalam proyek ini, data siswa, catatan masuk-pulang, dan konfirmasi penjemputan diolah untuk ditampilkan sebagai ringkasan harian, antrean, dan laporan.

## 2.2 QR Code

QR Code adalah kode dua dimensi yang dapat menyimpan teks dan dibaca menggunakan kamera serta perangkat lunak pemindai. Pada aplikasi ini, isi QR berupa kode kartu seperti `TK-0001`, bukan data pribadi siswa. Kode tersebut digunakan untuk mencari data siswa di aplikasi.

Proyek menggunakan pustaka QR Code untuk menggambar kode pada kartu siswa dan pustaka pemindai untuk membaca QR dari kamera. Kode kartu juga dapat dimasukkan melalui formulir apabila kamera tidak tersedia.

## 2.3 Aplikasi Web

Aplikasi dibuat dengan HTML untuk struktur halaman, CSS untuk tampilan, dan JavaScript untuk interaksi serta pengolahan data. Pendekatan tanpa framework membuat prototipe dapat dijalankan sebagai kumpulan file statis melalui server lokal.

## 2.4 Penyimpanan Browser

`localStorage` memungkinkan aplikasi menyimpan data berbentuk teks pada browser untuk origin tertentu dan mempertahankannya di antara sesi browser [1]. Pada prototipe ini, data aplikasi diserialisasi sebagai JSON dan disimpan dengan kunci `tk_absensi_v1`. Penyimpanan ini praktis untuk demonstrasi, tetapi tidak menyediakan sinkronisasi antarperangkat, kontrol akses pengguna, maupun pencadangan terpusat. Data pada domain Vercel dan domain khusus juga memiliki ruang penyimpanan browser yang berbeda karena origin-nya berbeda.

## 2.5 Akses Kamera

Pemindaian QR melalui kamera menggunakan API media browser `getUserMedia()` [2]. Akses kamera memerlukan persetujuan pengguna dan umumnya hanya tersedia pada konteks aman, seperti HTTPS atau `localhost`. Karena itu aplikasi menyediakan input kode manual sebagai alternatif.

---

# BAB III — ANALISIS DAN PERANCANGAN

## 3.1 Pendekatan Pengembangan

Pengembangan prototipe dilakukan secara bertahap: (1) mengidentifikasi alur absensi dan penjemputan, (2) menyusun struktur halaman dan data, (3) mengimplementasikan fungsi dengan HTML, CSS, dan JavaScript, serta (4) memeriksa skenario penggunaan. Urutan ini menjelaskan proses pengembangan proyek praktik; makalah ini tidak mengklaim penggunaan metodologi penelitian formal atau uji lapangan di sekolah.

## 3.2 Analisis Kebutuhan

### Kebutuhan fungsional

1. Menampilkan ringkasan jumlah siswa, kehadiran, siswa di sekolah, dan antrean penjemputan.
2. Mencatat kedatangan dan kepulangan berdasarkan kode kartu.
3. Mendukung input kode manual ketika kamera tidak dapat digunakan.
4. Menampilkan data siswa dan kartu QR yang dapat dicetak.
5. Mencatat siapa yang menjemput siswa dan waktu penjemputan.
6. Memberi tanda pada antrean yang melewati batas waktu tunggu.
7. Menampilkan notifikasi dan menyiapkan tautan pesan WhatsApp.
8. Menyediakan laporan harian dan ekspor CSV.
9. Menyediakan pengaturan jam sekolah dan batas waktu tunggu.

### Kebutuhan nonfungsional

1. Antarmuka responsif dan dapat digunakan pada ponsel maupun komputer.
2. Navigasi antarhalaman mudah dipahami.
3. Pesan kesalahan ditampilkan saat kode kartu tidak sesuai atau tindakan tidak dapat dilakukan.
4. Data contoh tidak menggunakan identitas pribadi nyata.
5. Aplikasi dapat dijalankan secara lokal tanpa server aplikasi khusus.

## 3.3 Arsitektur Sistem

Prototipe berjalan pada browser dengan susunan berikut:

1. **Lapisan tampilan:** halaman HTML dan stylesheet CSS.
2. **Lapisan interaksi:** file JavaScript tiap halaman untuk pemindaian, formulir, navigasi, dan render.
3. **Lapisan data:** `store.js` mengelola data aplikasi melalui `localStorage`.
4. **Pustaka eksternal:** QRCode.js digunakan untuk menggambar kode QR [3], sedangkan jsQR digunakan untuk membaca QR dari gambar/video [4]. Keduanya dimuat dari CDN sehingga memerlukan koneksi internet.
5. **WhatsApp:** aplikasi membentuk pesan dan membuka WhatsApp untuk tindakan manual guru.

Tidak ada server backend pada versi ini. Setiap browser mempunyai penyimpanan sendiri. Berkas statis proyek dapat di-deploy pada layanan hosting seperti Vercel; deployment tidak mengubah penyimpanan lokal menjadi basis data bersama.

## 3.4 Alur Kerja

### Pencatatan kedatangan

1. Guru membuka halaman Scan dan memilih mode masuk.
2. Guru memindai kartu atau memasukkan kode secara manual.
3. Aplikasi mencari kode pada data siswa.
4. Jika kode dikenali dan siswa belum tercatat masuk, waktu kedatangan disimpan.
5. Dashboard dan daftar aktivitas diperbarui, lalu pesan informasi dapat disiapkan.

### Pencatatan kepulangan dan penjemputan

1. Guru memilih mode pulang dan memindai kartu siswa.
2. Aplikasi mencatat waktu pulang serta memasukkan siswa ke antrean penjemputan.
3. Ketika penjemput datang, guru memilih nama penjemput yang terdaftar atau mengisi nama pihak lain sesuai alur aplikasi.
4. Aplikasi mencatat konfirmasi dan memperbarui antrean.
5. Jika batas waktu tunggu terlewati, aplikasi menampilkan peringatan dan dapat menyiapkan pesan pengingat.

## 3.5 Struktur Data

Data utama aplikasi terdiri atas:

- **Siswa:** ID, NIS, nama, kelas, jenis kelamin, kode kartu, kontak wali, alamat, dan daftar penjemput.
- **Absensi:** ID siswa, tanggal, waktu masuk, waktu pulang, status, dan data penjemputan.
- **Notifikasi:** siswa, jenis pesan, isi pesan, waktu, status dibaca, dan informasi pengiriman.
- **Pengaturan:** jam masuk, jam pulang, batas tunggu, serta preferensi notifikasi.

Pada data demo, identitas dan nomor kontak dibuat sebagai contoh anonim.

---

# BAB IV — IMPLEMENTASI DAN PENGUJIAN

## 4.1 Implementasi

Aplikasi terdiri atas enam halaman utama:

| Halaman | Fungsi |
|---|---|
| `index.html` | Dashboard guru dan ringkasan harian |
| `scan.html` | Pemindaian kartu masuk/pulang dan input manual |
| `jemput.html` | Antrean dan konfirmasi penjemputan |
| `siswa.html` | Daftar siswa dan kartu QR |
| `laporan.html` | Rekap, navigasi tanggal, cetak, dan ekspor CSV |
| `notifikasi.html` | Daftar notifikasi dan pengaturan terkait |

File JavaScript dibagi sesuai halaman. `data.js` memuat pengaturan dan siswa contoh, `store.js` menangani penyimpanan serta aturan absensi, dan `ui.js` menyediakan komponen bersama. Event `db:berubah` digunakan agar komponen pada halaman yang sedang terbuka dapat memperbarui tampilan setelah data berubah.

Batas tunggu penjemputan dapat diatur pada rentang 5–60 menit dengan nilai awal 15 menit. Pemeriksaan antrean dijalankan berkala setiap 60 detik. Untuk mencegah peringatan berulang, catatan absensi memiliki penanda bahwa notifikasi keterlambatan sudah dibuat. Data awal prototipe menyediakan 18 siswa anonim dan catatan absensi contoh agar dashboard tidak kosong saat demonstrasi.

## 4.2 Pengujian Fungsional

Berikut skenario pengujian yang relevan untuk memeriksa fungsi prototipe. README proyek mencatat bahwa skenario fungsional utama telah diuji pada browser Chromium; tabel ini merangkum skenario dan hasil yang harus diperiksa. Catatan tersebut bukan pengganti uji penerimaan di sekolah atau uji keamanan.

| No. | Skenario | Hasil yang diharapkan | Catatan proyek |
|---:|---|---|---|
| 1 | Membuka dashboard | Ringkasan siswa, kelas, antrean, dan aktivitas ditampilkan | Lulus menurut checklist README |
| 2 | Memasukkan kode kartu dikenal pada mode masuk | Waktu masuk tercatat dan aktivitas diperbarui | Lulus menurut checklist README |
| 3 | Memindai kode yang sama dua kali untuk masuk | Aplikasi menolak pencatatan ganda | Lulus menurut checklist README |
| 4 | Memilih mode pulang sebelum siswa tercatat masuk | Aplikasi menolak proses dengan alasan yang jelas | Lulus menurut checklist README |
| 5 | Mencatat siswa pulang | Siswa muncul pada antrean penjemputan | Lulus menurut checklist README |
| 6 | Mengonfirmasi penjemput | Nama, hubungan, dan waktu tersimpan | Lulus menurut checklist README |
| 7 | Melewati batas waktu tunggu | Peringatan tampil dan tidak dibuat ganda | Lulus menurut checklist README |
| 8 | Mengubah pengaturan batas tunggu | Nilai baru tersimpan dan digunakan aplikasi | Lulus menurut checklist README |
| 9 | Mengekspor laporan | File CSV berhasil diunduh | Lulus menurut checklist README |
| 10 | Menggunakan input manual tanpa kamera | Kode kartu tetap dapat diproses | Jalur alternatif tersedia |

Pengujian ini bersifat fungsional untuk prototipe. Sebelum digunakan secara operasional, pengujian perlu diulang pada perangkat dan browser sekolah, termasuk uji izin kamera, data tersimpan, validasi input, dan proses pemulihan data.

## 4.3 Keterbatasan dan Keamanan Data

Prototipe belum memiliki autentikasi. Siapa pun yang dapat membuka browser yang menyimpan data berpotensi mengakses atau mengubah data lokal. Data juga tidak dibagikan antarperangkat, dan penghapusan data browser dapat menghilangkan catatan. Perubahan konfigurasi di `data.js` menjadi nilai awal untuk basis data baru; pengaturan yang telah tersimpan sebelumnya di browser tidak otomatis ditimpa.

Informasi anak merupakan data yang perlu dijaga. Data demo pada proyek dibuat anonim. Untuk penggunaan nyata, sekolah perlu menggunakan data seperlunya, membatasi akses, menyediakan pencadangan, menetapkan masa penyimpanan, dan tidak menaruh data siswa pada repositori publik. Pengiriman WhatsApp tetap perlu diperiksa guru; aplikasi ini tidak menjamin pesan terkirim.

---

# BAB V — PENUTUP

## 5.1 Kesimpulan

Proyek Absensi Digital TK menghasilkan prototipe web yang menghubungkan pencatatan masuk dan pulang dengan pemindaian QR, antrean penjemputan, peringatan waktu tunggu, pengelolaan siswa, notifikasi, serta laporan. Pembagian halaman dan file JavaScript membuat alur utama dapat didemonstrasikan tanpa instalasi backend.

Penyimpanan lokal dan tidak adanya login merupakan batasan penting. Oleh karena itu, aplikasi saat ini sesuai untuk pembelajaran dan demonstrasi, bukan sebagai sistem resmi untuk mengelola data anak.

## 5.2 Saran

1. Menambahkan backend dan basis data terpusat dengan autentikasi serta hak akses.
2. Menambahkan pencadangan dan pemulihan data.
3. Melakukan pengujian keamanan dan uji kegunaan bersama guru sebelum penerapan.
4. Menggunakan kanal notifikasi resmi apabila sekolah memerlukan pengiriman otomatis.
5. Menetapkan kebijakan privasi, persetujuan, retensi, dan penghapusan data.
6. Menguji kamera dan pemindaian pada berbagai perangkat serta kondisi pencahayaan.
7. Membuat mekanisme migrasi konfigurasi dan data ketika nama kelas atau jam sekolah berubah.

---

## DAFTAR PUSTAKA

1. MDN Web Docs. “Window: localStorage property.” Diakses 29 November 2026. https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage
2. MDN Web Docs. “MediaDevices: getUserMedia() method.” Diakses 29 November 2026. https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia
3. David Shim. “QRCode.js.” GitHub. Diakses 29 November 2026. https://github.com/davidshimjs/qrcodejs
4. Cozmo. “jsQR: A pure JavaScript QR code reading library.” GitHub. Diakses 29 November 2026. https://github.com/cozmo/jsQR
5. Fildzahnhabwah-create. “tugas-praktek-aisyah-nur-dan-hanbwah-fildzah.” GitHub repository, 2026. Diakses 29 November 2026. https://github.com/fildzahnhabwah-create/tugas-praktek-aisyah-nur-dan-hanbwah-fildzah-

---

## LAMPIRAN A — CARA MENJALANKAN

1. Buka terminal/PowerShell pada folder `absensi-tk`.
2. Jalankan perintah `python -m http.server 8200`.
3. Buka `http://localhost:8200` di browser.
4. Untuk mencoba tanpa kartu fisik, gunakan input kode manual pada halaman Scan.

Kamera browser membutuhkan `localhost` atau HTTPS. Jika pemindaian kamera tidak tersedia, gunakan input manual.

## LAMPIRAN B — STRUKTUR FOLDER

```text
absensi-tk/
├── index.html
├── scan.html
├── jemput.html
├── siswa.html
├── laporan.html
├── notifikasi.html
├── css/
│   └── style.css
└── js/
    ├── data.js
    ├── store.js
    ├── ui.js
    ├── beranda.js
    ├── scan.js
    ├── jemput.js
    ├── siswa.js
    ├── laporan.js
    └── notifikasi.js
```
