# Roadmap Produksi — SumbaTour Booking

Dokumen ini menjelaskan jalur dari **demo offline (versi ini)** menuju **produk berbayar multi-user** yang siap dijual ke klien. Versi repo ini sengaja dibuat tanpa backend agar bisa langsung dibuka, diuji tanpa internet, dan dideploy gratis — tetapi data masih tersimpan di `localStorage` browser masing-masing pengguna.

## Status versi ini (demo / MVP)

- [x] Dashboard, CRUD data, pencarian, filter, ekspor CSV
- [x] Backup & import JSON, reset data contoh
- [x] PWA: bisa dipasang (*Add to Home Screen*) dan tetap jalan offline (Service Worker)
- [x] Siap deploy statis: GitHub Pages / Netlify / Vercel / hosting biasa
- [x] Halaman Integrasi SaaS: panduan + tempat menyimpan konfigurasi (lokal)

## Fase 1 — Backend & akun (wajib sebelum jual ke banyak klien)

1. Pilih backend sederhana: **Supabase** (Postgres + Auth + Storage) atau Laravel/FastAPI di VPS.
2. Pindahkan koleksi dari `localStorage` ke tabel database dengan `client_id` (multi-tenant: satu instalasi bisa dipakai banyak klien, data terpisah).
3. Login per klien (email/OTP WhatsApp), peran: pemilik, admin, staf/kasir.
4. Semua **API key rahasia dipanggil dari server**, tidak pernah dari frontend.
5. Backup otomatis terjadwal + log aktivitas.

## Fase 2 — Integrasi SaaS asli (server-side)

- **Pembayaran:** Xendit / Midtrans (QRIS, VA, e-wallet, kartu) — webhook server menandai lunas.
- **Channel/booking:** Beds24 / Cloudbeds API untuk hotel; Bokun / Rezdy untuk tour.
- **WhatsApp CRM:** Qontak / Sleekr / Barantum (WhatsApp Business API resmi) untuk broadcast & auto-reply.
- **Ongkir:** RajaOngkir API (tarif resmi per berat & tujuan, bukan estimasi statis).
- **Akuntansi/pajak:** ekspor ke format Accurate/Jurnal, rekap untuk Coretax DJP.

## Fase 3 — Kustomisasi per klien

- Logo, warna, nama usaha (white-label dari halaman Pengaturan).
- Domain sendiri (mis. `villa.contoh.com`) + sertifikat HTTPS.
- Pelatihan 1x untuk staf + video panduan singkat berbahasa Indonesia.

## Checklist serah-terima ke klien

- [ ] Data contoh diganti data asli klien (atau di-reset dari Pengaturan)
- [ ] Profil usaha terisi (nama, WA, alamat)
- [ ] Akun login dibuat (Fase 1) / perangkat demo disiapkan (versi statis)
- [ ] Backup JSON pertama diunduh & disimpan pemberi layanan
- [ ] Klien paham batasan versi demo: satu perangkat/browser

## Deploy versi demo (gratis, 5 menit)

1. Aktifkan **Settings → Pages → Deploy from branch `main` → `/ (root)`** pada GitHub, atau
2. Drag folder repo ke Netlify Drop / Vercel, atau
3. Salin semua file ke hosting statis apa pun. Selesai — tidak perlu `npm install`.
