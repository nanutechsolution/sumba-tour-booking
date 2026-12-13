# SumbaTour Booking

Booking Tour & Guide — Sumba. Aplikasi demo offline-first untuk mencatat paket tour, booking tamu, dan penugasan guide lokal Sumba. Profil usaha contoh di dalam aplikasi adalah **Sumba Trip Loka**.

## Untuk siapa

Aplikasi ini dibuat untuk **tour guide lokal, operator tour kecil, dan pengelola trip di Sumba** — misalnya operator berbasis di Waikabubak (Sumba Barat) atau Waingapu (Sumba Timur) yang melayani paket harian seperti Weekuri–Mandorak, Air Terjun Lapopu, budaya dan Pasola Kodi, Watumbela sunrise, sampai trip Sumba Timur 2H1M. Aplikasi ini cocok untuk usaha yang masih mencatat booking lewat buku dan chat WhatsApp, lalu ingin satu tempat yang rapi untuk melihat trip hari ini, guide yang bertugas, dan pembayaran yang belum lunas — tanpa harus selalu terhubung internet.

## Fitur

- **Paket Tour** — katalog 5 paket contoh (Weekuri–Mandorak Day Trip, Air Terjun Lapopu Adventure, Pasola & Budaya Kodi Tour, Watumbela Sunrise & Lagoon, Sumba Timur 2H1M dari Waingapu) lengkap dengan destinasi, durasi, harga per pax, minimum pax, isi paket, dan status Aktif/Nonaktif.
- **Booking** — catat kode booking, nama tamu, kontak WhatsApp, pilihan paket, tanggal trip, jumlah pax, guide penanggung jawab, status pembayaran (Lunas / DP Belum Lunas / Belum Bayar), dan status booking (Terkonfirmasi / Menunggu / Selesai / Batal). Kolom **Total dihitung otomatis** dari harga per pax paket terpilih dikali jumlah pax saat data disimpan.
- **Guide** — daftar guide lokal beserta telepon/WhatsApp, spesialisasi rute, dan status Aktif / Cuti / Nonaktif.
- **Dashboard** — kartu ringkasan trip mendatang (tanggal hari ini ke depan di luar yang Batal), total pax trip mendatang, jumlah guide Aktif, dan pendapatan booking non-Batal; grafik total nilai booking per paket; serta peringatan otomatis untuk trip hari ini yang belum ada guide dan pembayaran yang belum lunas untuk trip sampai H+2.
- **WhatsApp** — tombol WA pada baris booking menyusun pesan konfirmasi itinerary berisi kode booking, paket, tanggal, jumlah pax, guide (bila sudah ditugaskan), dan total, yang bisa langsung dikirim ke nomor kontak tamu.
- **Cari, filter, export, dan cetak** — pencarian dan filter status pada tiap daftar, export CSV per koleksi, serta cetak manifest dari daftar booking.
- **Integrasi SaaS** — panduan langkah demi langkah menghubungkan Bokun, Rezdy, Qontak WhatsApp CRM, Google Business Profile, dan Xendit (detail pada tabel di bawah).
- **Pengaturan & Backup** — ubah profil usaha, unduh/import backup JSON, dan reset ke data contoh. Data demo tersimpan lokal di browser (localStorage, kunci `sumba-tour-booking-v1`) dan tetap bisa dipakai tanpa internet.

## Cara menjalankan

Tidak ada langkah build dan **tidak perlu `npm install`** — ini aplikasi web statis murni (HTML, CSS, JavaScript) di atas template SumbaSuite.

1. **Paling cepat:** buka file `index.html` aplikasi ini langsung di browser (klik dua kali). Semua data demo langsung muncul.
2. **Lewat static server lokal (disarankan agar manifest dan service worker berjalan normal):**

   ```bash
   # dari folder aplikasi ini, pilih salah satu:
   python -m http.server 8000
   # atau, jika memakai Node.js:
   npx --yes serve .
   ```

   Lalu buka `http://localhost:8000` di browser.

Aplikasi dapat dipakai offline setelah pertama kali dimuat dari server lokal/HTTPS; perubahan data tersimpan di perangkat yang sama.

## Data demo dan reset

- Pertama kali dibuka, aplikasi terisi data contoh: **5 paket tour, 6 booking, dan 4 guide**. Tanggal booking contoh dibuat relatif terhadap hari ini (ada trip hari ini, besok, H+3, kemarin yang selesai, dan seterusnya), jadi dashboard dan peringatan selalu terlihat hidup kapan pun aplikasi dibuka. Salah satu booking hari ini sengaja belum diberi guide dan masih DP Belum Lunas agar peringatan di dashboard dapat langsung dilihat.
- Data tersimpan di **localStorage browser** dengan kunci `sumba-tour-booking-v1`. Mengganti browser/perangkat berarti data demo mulai dari awal lagi.
- Untuk mengembalikan data contoh setelah diubah-ubah: buka menu **Pengaturan & Backup** → **Reset ke data contoh**.
- Sebelum berganti perangkat, gunakan **Download backup JSON** di menu yang sama, lalu **Import backup** di perangkat tujuan. File backup juga bisa langsung diarsipkan sebagai cadangan.

## Manifest trip

Dari menu **Booking**, siapkan manifest harian sebelum berangkat:

1. Gunakan kotak pencarian/filter untuk menampilkan trip tanggal yang dimaksud (mis. cari tanggal atau kode booking tertentu).
2. Klik **Cetak** pada daftar booking untuk mencetak manifest berisi kode, tamu, paket, tanggal, pax, guide, total, pembayaran, dan status trip pada hari itu.
3. Bawa hasil cetak — atau foto tangkapan layarnya — bersama guide, dan cocokkan satu per satu saat penjemputan. Pastikan trip hari ini sudah memiliki guide dan status pembayarannya sudah jelas.

## Integrasi yang direkomendasikan

| Integrasi | Kategori | Fungsi untuk operator Sumba | Situs |
|---|---|---|---|
| Bokun | Booking engine & channel manager tour | Menjual paket Weekuri–Mandorak sampai Sumba Timur 2H1M secara online lewat website sendiri dan mitra agen, dengan kuota tanggal yang terkendali | [bokun.io](https://www.bokun.io) |
| Rezdy | Sistem reservasi tour & aktivitas | Mengelola jadwal keberangkatan, kapasitas pax, dan daftar peserta per trip untuk booking dari agen perjalanan luar daerah | [rezdy.com](https://www.rezdy.com) |
| Qontak WhatsApp CRM | WhatsApp CRM & otomasi chat | Satu nomor WhatsApp usaha untuk follow-up tamu, konfirmasi itinerary, dan pengingat pelunasan DP/H-1 | [qontak.com](https://qontak.com) |
| Google Business Profile | Profil usaha & pencarian Google | Muncul saat wisatawan mencari guide/tour Sumba, Weekuri, atau Waingapu, lengkap dengan WhatsApp, foto, dan ulasan | [business.google.com](https://business.google.com) |
| Xendit | Payment gateway Indonesia | Menerima DP dan pelunasan lewat QRIS, virtual account, e-wallet, dan kartu dari tamu domestik maupun mancanegara | [xendit.co](https://www.xendit.co) |

Langkah penghubungan masing-masing layanan (pendaftaran, pembuatan produk/pesan, ujicoba, sampai pemasangan di website) tersedia di menu **Integrasi SaaS** di dalam aplikasi. Kolom konfigurasi di halaman itu hanya penanda lokal di browser demo ini.

## Deploy ke GitHub Pages

1. Buat repositori GitHub baru, lalu unggah seluruh isi folder aplikasi ini (termasuk `index.html`, `config.js`, dan berkas template `app.js`, `styles.css`, `sw.js`, `icon.svg`, `manifest.webmanifest`).
2. Buka **Settings → Pages** pada repositori tersebut.
3. Pada bagian **Build and deployment**, pilih **Deploy from a branch**, cabang `main`, dan folder `/(root)`.
4. Simpan, tunggu beberapa saat, lalu buka URL `https://<username>.github.io/<repo>/` untuk memakai aplikasi secara online. Situs ini sepenuhnya statis, jadi tidak ada proses build yang perlu dikonfigurasi.

## Batasan demo

Versi ini adalah **demo statis**: data hanya tersimpan di browser perangkat yang sedang dipakai, tidak ada akun pengguna, tidak ada sinkronisasi antarperangkat, dan tombol integrasi hanya mencatat penanda konfigurasi lokal — belum ada panggilan API sungguhan ke Bokun, Rezdy, Qontak, Google, atau Xendit. Harga, nama guide, nomor kontak, dan booking pada data contoh bersifat ilustratif dan harus diganti dengan data usaha nyata. Jangan pernah menanam API key produksi (terutama Xendit) di frontend publik.

Rencana pengembangan menuju versi produksi berbayar dapat dibaca di [docs/ROADMAP-PRODUKSI.md](docs/ROADMAP-PRODUKSI.md), dan gambaran model harga layanannya ada di [docs/PRICING.md](docs/PRICING.md).

## Repo saudara dalam SumbaSuite

SumbaTour Booking adalah satu dari rangkaian aplikasi lokal SumbaSuite bersama **sumba-stay-pms** (pengelola penginapan/homestay dan kamar), **sumba-tenun-pos** (kasir dan stok untuk tenun ikat Sumba), **sumba-ternak** (pencatatan ternak dan kesehatan hewan), dan **sumba-desa-digital** (layanan administrasi desa) — semuanya memakai pola yang sama: aplikasi web statis offline-first berbahasa Indonesia, data tersimpan lokal di perangkat, dilengkapi backup JSON, panduan integrasi SaaS yang relevan untuk Sumba, dan jalur naik kelas ke backend produksi ketika usaha sudah siap.
