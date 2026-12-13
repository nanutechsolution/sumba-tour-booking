/* SumbaTour Booking — konfigurasi aplikasi di atas engine generik SumbaSuite.
   Engine membaca window.APP_CONFIG; file ini tidak mengubah engine. */
function rel(n) {
  var d = new Date();
  d.setDate(d.getDate() + n);
  var m = String(d.getMonth() + 1).padStart(2, "0");
  var day = String(d.getDate()).padStart(2, "0");
  return d.getFullYear() + "-" + m + "-" + day;
}

window.APP_CONFIG = {
  slug: "sumba-tour-booking",
  name: "SumbaTour Booking",
  tagline: "Booking Tour & Guide — Sumba",
  description: "Kelola paket tour, booking tamu, dan penugasan guide lokal Sumba dalam satu aplikasi offline-first.",
  intro: "Selamat datang di SumbaTour Booking untuk operator dan guide lokal Sumba. Catat paket Weekuri–Mandorak, Lapopu, budaya Kodi, hingga Sumba Timur; terima booking dengan DP dan pelunasan yang terpantau; lalu tetapkan guide sebelum hari keberangkatan. Dashboard menampilkan trip mendatang, jumlah pax, guide aktif, dan pendapatan booking, lengkap dengan peringatan trip hari ini tanpa guide serta pembayaran yang belum lunas.",
  chartTitle: "Total Nilai Booking per Paket",
  accent: "#1d4ed8",
  accentDark: "#1e40af",
  storageKey: "sumba-tour-booking-v1",
  profile: {
    business: "Sumba Trip Loka",
    owner: "Yohanis Umbu Lengo",
    phone: "081234567890",
    email: "halo@sumbatriploka.id",
    address: "Jl. Raya Waikabubak, Sumba Barat, Nusa Tenggara Timur"
  },
  collections: [
    {
      key: "packages",
      title: "Paket Tour",
      icon: "P",
      desc: "Katalog paket tour Sumba yang dijual per pax beserta harga, durasi, dan isi paket.",
      fields: [
        { name: "nama", label: "Nama Paket", type: "text", required: true },
        { name: "destinasi", label: "Destinasi", type: "text" },
        { name: "durasi", label: "Durasi", type: "text" },
        { name: "harga_per_pax", label: "Harga per Pax (Rp)", type: "money" },
        { name: "min_pax", label: "Min. Pax", type: "number" },
        { name: "termasuk", label: "Termasuk", type: "textarea" },
        { name: "status", label: "Status", type: "select", options: ["Aktif", "Nonaktif"] }
      ],
      seed: [
        {
          id: "pkg-weekuri-mandorak",
          nama: "Weekuri–Mandorak Day Trip",
          destinasi: "Danau Weekuri, Pantai Mandorak, Kampung Ratenggaro — Sumba Barat Daya",
          durasi: "1 hari (08.00–17.00 WITA)",
          harga_per_pax: 450000,
          min_pax: 2,
          termasuk: "Mobil dan driver termasuk BBM, guide lokal, air minum, tiket masuk Weekuri dan Mandorak, makan siang lokal. Belum termasuk pengeluaran pribadi.",
          status: "Aktif"
        },
        {
          id: "pkg-lapopu",
          nama: "Air Terjun Lapopu Adventure",
          destinasi: "Air Terjun Lapopu, kawasan Manupeu Tanah Daru — Sumba Barat",
          durasi: "1 hari trekking ringan",
          harga_per_pax: 550000,
          min_pax: 2,
          termasuk: "Transport Waikabubak–Lapopu pulang-pergi, guide trekking berpengalaman, makan siang, air minum, dan tiket masuk kawasan.",
          status: "Aktif"
        },
        {
          id: "pkg-pasola-kodi",
          nama: "Pasola & Budaya Kodi Tour",
          destinasi: "Kampung adat Kodi, rumah adat, dan pantai Kodi — Sumba Barat Daya",
          durasi: "1 hari (09.00–17.00 WITA)",
          harga_per_pax: 650000,
          min_pax: 2,
          termasuk: "Mobil dan driver termasuk BBM, guide budaya Kodi, kunjungan rumah adat, makan siang lokal, dan air minum.",
          status: "Aktif"
        },
        {
          id: "pkg-watumbela",
          nama: "Watumbela Sunrise & Lagoon",
          destinasi: "Pantai Watumbela, laguna, dan bukit sunrise — Sumba Timur",
          durasi: "1 hari, berangkat sebelum subuh",
          harga_per_pax: 400000,
          min_pax: 2,
          termasuk: "Transport dari area Waingapu, guide lokal, air minum, dan sarapan ringan setelah sunrise.",
          status: "Aktif"
        },
        {
          id: "pkg-sumba-timur-2h1m",
          nama: "Sumba Timur 2H1M dari Waingapu",
          destinasi: "Air Terjun Tanggedu, Pantai Walakiri, dan Bukit Tenau / Wairinding — Sumba Timur",
          durasi: "2 hari 1 malam",
          harga_per_pax: 1500000,
          min_pax: 2,
          termasuk: "Mobil dan driver termasuk BBM, guide lokal, 1 malam penginapan sederhana, makan sesuai itinerary, dan tiket masuk destinasi.",
          status: "Aktif"
        }
      ]
    },
    {
      key: "bookings",
      title: "Booking",
      icon: "B",
      desc: "Booking tamu per tanggal trip: paket, jumlah pax, guide penanggung jawab, pembayaran, dan status.",
      fields: [
        { name: "kode", label: "Kode Booking", type: "text", required: true },
        { name: "tamu", label: "Nama Tamu", type: "text", required: true },
        { name: "kontak", label: "Kontak WhatsApp", type: "tel" },
        {
          name: "paket",
          label: "Paket",
          type: "select",
          options: [
            "Weekuri–Mandorak Day Trip",
            "Air Terjun Lapopu Adventure",
            "Pasola & Budaya Kodi Tour",
            "Watumbela Sunrise & Lagoon",
            "Sumba Timur 2H1M dari Waingapu"
          ]
        },
        { name: "tanggal", label: "Tanggal Trip", type: "date" },
        { name: "pax", label: "Jumlah Pax", type: "number", required: true },
        { name: "guide", label: "Guide", type: "text" },
        {
          name: "total",
          label: "Total (Rp)",
          type: "money",
          computed: function (row, H, state) {
            var pkgs = (state && state.collections && state.collections.packages) || [];
            var pkg = null;
            for (var i = 0; i < pkgs.length; i++) {
              if (pkgs[i].nama === row.paket) { pkg = pkgs[i]; break; }
            }
            return pkg ? H.num(pkg.harga_per_pax) * H.num(row.pax) : 0;
          }
        },
        { name: "pembayaran", label: "Pembayaran", type: "select", options: ["Lunas", "DP Belum Lunas", "Belum Bayar"] },
        { name: "status", label: "Status", type: "select", options: ["Terkonfirmasi", "Menunggu", "Selesai", "Batal"] },
        { name: "catatan", label: "Catatan", type: "textarea" }
      ],
      seed: [
        {
          id: "bk-001",
          kode: "STB-001",
          tamu: "Sarah Mitchell & Keluarga",
          kontak: "081234560101",
          paket: "Weekuri–Mandorak Day Trip",
          tanggal: rel(0),
          pax: 4,
          guide: "",
          total: 1800000,
          pembayaran: "DP Belum Lunas",
          status: "Terkonfirmasi",
          catatan: "Jemput di penginapan area Waikabubak pukul 08.00 WITA. Tamu minta singgah Kampung Ratenggaro jika waktu cukup."
        },
        {
          id: "bk-002",
          kode: "STB-002",
          tamu: "Budi Santoso & Rina",
          kontak: "081234560102",
          paket: "Air Terjun Lapopu Adventure",
          tanggal: rel(1),
          pax: 3,
          guide: "Dominggus Bulu Tali",
          total: 1650000,
          pembayaran: "Belum Bayar",
          status: "Terkonfirmasi",
          catatan: "Peserta diminta membawa sepatu trekking cadangan dan jas hujan ringan. Titik kumpul di Waikabubak."
        },
        {
          id: "bk-003",
          kode: "STB-003",
          tamu: "Keluarga Hartono",
          kontak: "081234560103",
          paket: "Pasola & Budaya Kodi Tour",
          tanggal: rel(3),
          pax: 6,
          guide: "Maria Dappa Dara",
          total: 3900000,
          pembayaran: "DP Belum Lunas",
          status: "Terkonfirmasi",
          catatan: "Fokus pada kampung adat Kodi dan rumah adat. Ingatkan tamu mengenakan pakaian sopan saat berkunjung."
        },
        {
          id: "bk-004",
          kode: "STB-004",
          tamu: "Andi Pratama",
          kontak: "081234560104",
          paket: "Watumbela Sunrise & Lagoon",
          tanggal: rel(-1),
          pax: 2,
          guide: "Yohanis Umbu Lengo",
          total: 800000,
          pembayaran: "Lunas",
          status: "Selesai",
          catatan: "Trip sunrise kemarin berjalan lancar. Berangkat sebelum subuh dari area Waingapu."
        },
        {
          id: "bk-005",
          kode: "STB-005",
          tamu: "Dewi Lestari & Grup Kantor",
          kontak: "081234560105",
          paket: "Sumba Timur 2H1M dari Waingapu",
          tanggal: rel(7),
          pax: 5,
          guide: "Yohanis Umbu Lengo",
          total: 7500000,
          pembayaran: "Belum Bayar",
          status: "Menunggu",
          catatan: "Menunggu konfirmasi jadwal penerbangan peserta ke Waingapu sebelum trip dinyatakan terkonfirmasi."
        },
        {
          id: "bk-006",
          kode: "STB-006",
          tamu: "Markus Weber",
          kontak: "081234560106",
          paket: "Weekuri–Mandorak Day Trip",
          tanggal: rel(5),
          pax: 2,
          guide: "",
          total: 900000,
          pembayaran: "Belum Bayar",
          status: "Batal",
          catatan: "Dibatalkan karena jadwal penerbangan berubah. Booking batal tidak dihitung sebagai pendapatan."
        }
      ]
    },
    {
      key: "guides",
      title: "Guide",
      icon: "G",
      desc: "Guide lokal Sumba beserta spesialisasi rute dan status ketersediaan.",
      fields: [
        { name: "nama", label: "Nama Guide", type: "text", required: true },
        { name: "telepon", label: "Telepon / WhatsApp", type: "tel" },
        { name: "spesialisasi", label: "Spesialisasi", type: "text" },
        { name: "status", label: "Status", type: "select", options: ["Aktif", "Cuti", "Nonaktif"] },
        { name: "catatan", label: "Catatan", type: "textarea" }
      ],
      seed: [
        {
          id: "guide-001",
          nama: "Yohanis Umbu Lengo",
          telepon: "081234567801",
          spesialisasi: "Weekuri, Mandorak, Ratenggaro & rute Sumba Timur",
          status: "Aktif",
          catatan: "Guide senior, terbiasa membawa grup keluarga dan tamu mancanegara."
        },
        {
          id: "guide-002",
          nama: "Maria Dappa Dara",
          telepon: "081234567802",
          spesialisasi: "Budaya Kodi, rumah adat, tenun ikat & persiapan Pasola",
          status: "Aktif",
          catatan: "Cocok untuk tour budaya Kodi dan kunjungan ke kampung adat."
        },
        {
          id: "guide-003",
          nama: "Dominggus Bulu Tali",
          telepon: "081234567803",
          spesialisasi: "Trekking Air Terjun Lapopu & petualangan alam Sumba Barat",
          status: "Aktif",
          catatan: "Fokus trekking ringan-sedang, selalu membawa perlengkapan keselamatan dasar."
        },
        {
          id: "guide-004",
          nama: "Selfi Rambu Kabu",
          telepon: "081234567804",
          spesialisasi: "Watumbela sunrise, laguna & fotografi pantai Sumba Timur",
          status: "Cuti",
          catatan: "Sedang cuti keluarga; belum menerima penugasan trip baru sampai dinyatakan aktif kembali."
        }
      ]
    }
  ],
  integrations: [
    {
      name: "Bokun",
      category: "Booking engine & channel manager tour",
      desc: "Jual paket Weekuri–Mandorak, Lapopu, hingga Sumba Timur 2H1M lewat website sendiri dan mitra agen secara online, dengan ketersediaan tanggal yang lebih rapi untuk tamu dari luar Sumba.",
      steps: [
        "Daftar sebagai operator di Bokun dan lengkapi profil usaha Sumba Trip Loka.",
        "Buat produk untuk tiap paket tour beserta harga per pax, durasi, bahasa guide, dan kebijakan pembatalan.",
        "Atur kapasitas harian dan hari tidak beroperasi (cuti guide atau musim hujan) agar tidak overselling.",
        "Hubungkan metode pembayaran dan ujicoba satu booking demo dari halaman produk.",
        "Pasang widget atau tautan booking Bokun di website dan profil media sosial usaha."
      ],
      url: "https://www.bokun.io",
      keyLabel: "Operator ID / API Key Bokun (demo lokal — jangan isi key produksi di browser)"
    },
    {
      name: "Rezdy",
      category: "Sistem reservasi tour & aktivitas",
      desc: "Alternatif booking engine untuk mengelola jadwal keberangkatan, kapasitas pax, dan daftar peserta per trip, cocok untuk operator Sumba yang mulai menerima booking online dari agen perjalanan.",
      steps: [
        "Buat akun operator Rezdy dan lengkapi detail usaha serta kontak WhatsApp.",
        "Masukkan paket tour sebagai produk dengan pilihan tanggal dan kuota per keberangkatan.",
        "Tentukan harga per pax yang sama dengan katalog SumbaTrip Loka agar tidak selisih dengan aplikasi ini.",
        "Ujicoba alur pemesanan sampai email konfirmasi dan daftar peserta diterima.",
        "Bagikan tautan booking Rezdy kepada mitra agen dan tamu yang memesan dari luar daerah."
      ],
      url: "https://www.rezdy.com",
      keyLabel: "ID Supplier / API Key Rezdy (demo lokal — jangan isi key produksi di browser)"
    },
    {
      name: "Qontak WhatsApp CRM",
      category: "WhatsApp CRM & otomasi chat",
      desc: "Pusat percakapan WhatsApp untuk follow-up calon tamu, mengirim konfirmasi itinerary, mengingatkan pelunasan DP, dan mencatat riwayat chat tamu Weekuri maupun grup Sumba Timur dalam satu nomor usaha.",
      steps: [
        "Daftarkan satu nomor WhatsApp usaha ke Qontak dan verifikasi kepemilikan nomor.",
        "Buat template pesan konfirmasi booking dan pengingat H-1 yang sesuai dengan kode booking di aplikasi ini.",
        "Atur penugasan admin agar chat tamu yang masuk terbagi dan tidak terlewat saat sinyal tidak stabil.",
        "Hubungkan katalog paket tour agar admin dapat mengirim pilihan paket dengan cepat.",
        "Tinjau riwayat percakapan tiap kode booking sebelum hari keberangkatan."
      ],
      url: "https://qontak.com",
      keyLabel: "ID Akun / API Key Qontak (demo lokal — jangan isi key produksi di browser)"
    },
    {
      name: "Google Business Profile",
      category: "Profil usaha & pencarian Google",
      desc: "Profil Google agar wisatawan yang mencari guide Sumba, Weekuri, atau tour Waingapu dapat menemukan Sumba Trip Loka lengkap dengan nomor WhatsApp, jam layanan, foto destinasi, dan ulasan tamu.",
      steps: [
        "Buat profil Google Business untuk Sumba Trip Loka dengan kategori tour operator / guide wisata.",
        "Lengkapi alamat home base, nomor WhatsApp, jam operasional, dan area layanan Sumba Barat sampai Sumba Timur.",
        "Unggah foto asli Weekuri, Mandorak, Lapopu, dan Watumbela beserta penjelasan paketnya.",
        "Minta tamu yang selesai trip memberikan ulasan Google dan tanggapi ulasan secara sopan.",
        "Periksa insight pencarian tiap bulan untuk melihat kata kunci tour Sumba yang paling banyak membawa tamu."
      ],
      url: "https://business.google.com",
      keyLabel: "ID Profil Google Business (demo lokal — catat di sini hanya sebagai penanda)"
    },
    {
      name: "Xendit",
      category: "Payment gateway Indonesia",
      desc: "Terima DP dan pelunasan booking tour dari tamu domestik maupun mancanegara lewat QRIS, virtual account, e-wallet, dan kartu, tanpa tamu harus datang ke kantor atau menunggu transfer manual yang tidak jelas.",
      steps: [
        "Daftar akun Xendit untuk usaha dan lengkapi verifikasi KYC pemilik usaha.",
        "Buat tautan pembayaran atau invoice per kode booking dengan nominal DP dan pelunasan yang jelas.",
        "Ujicoba pembayaran kecil lewat QRIS dan virtual account, lalu cocokkan statusnya dengan catatan pembayaran di aplikasi.",
        "Atur webhook di server produksi agar status Lunas atau DP Belum Lunas berubah otomatis setelah pembayaran terkonfirmasi.",
        "Tarik dana hasil pembayaran ke rekening usaha secara berkala dan arsipkan bukti transaksi per kode booking."
      ],
      url: "https://www.xendit.co",
      keyLabel: "Public Key / API Key Xendit (demo lokal — key produksi wajib di server)"
    }
  ],
  tips: [
    "Musim Pasola di Kodi biasanya jatuh sekitar Februari–April mengikuti kalender adat setempat yang berubah tiap tahun: kunci tanggal adat dengan desa setempat jauh-jauh hari, blokir kuota guide dan homestay lebih awal, dan jangan menjual tanggal Pasola sebelum jadwal adat dipastikan.",
    "Perhitungkan waktu tempuh dengan jujur: Waikabubak ke Weekuri/Mandorak berkisar 45–60 menit, Waikabubak ke Kodi bisa 1–1,5 jam di jalan berkelok, dan trip Sumba Timur berangkat dari Waingapu. Mulai lebih awal dan beri jeda, jangan menjejalkan banyak destinasi dalam satu hari.",
    "Untuk Watumbela sunrise dan Air Terjun Lapopu, berangkatlah sebelum subuh atau pagi-pagi, cek kondisi jalan dan pasang surut, serta ingatkan tamu membawa sepatu trekking, air minum, dan pakaian ganti karena sinyal dan akses di lokasi terbatas.",
    "Simpan manifest trip harian secara offline di ponsel guide beserta nomor WhatsApp tamu dan titik jemput: sinyal di Weekuri, Lapopu, dan pesisir Kodi tidak selalu stabil, jadi perubahan dadakan harus tetap bisa dibaca tanpa internet."
  ],
  roadmap: [
    "Backend dan database dengan login operator multi-pengguna, menggantikan penyimpanan localStorage demo agar data booking dapat diakses dari beberapa perangkat.",
    "Payment gateway server-side (mis. Xendit) dengan webhook untuk mengubah status pembayaran menjadi Lunas atau DP Belum Lunas secara otomatis dan aman.",
    "Integrasi resmi WhatsApp API / Qontak untuk konfirmasi itinerary, pengingat H-1, dan follow-up pelunasan berdasarkan kode booking.",
    "Kalender ketersediaan guide dan kendaraan, manifest trip PDF per hari, serta laporan pendapatan dan komisi guide per periode."
  ],
  dashboardCards: function (state, H) {
    var bookings = (state.collections && state.collections.bookings) || [];
    var guides = (state.collections && state.collections.guides) || [];
    var today = H.today();
    var upcoming = bookings.filter(function (b) {
      return b.tanggal && String(b.tanggal) >= today && b.status !== "Batal";
    });
    var totalPax = upcoming.reduce(function (a, b) { return a + H.num(b.pax); }, 0);
    var guideAktif = guides.filter(function (g) { return g.status === "Aktif"; }).length;
    var nonBatal = bookings.filter(function (b) { return b.status !== "Batal"; });
    return [
      { label: "Trip Mendatang", value: upcoming.length, sub: "Trip hari ini ke depan, di luar yang Batal" },
      { label: "Total Pax Trip Mendatang", value: totalPax, sub: "Jumlah peserta pada trip mendatang" },
      { label: "Guide Aktif", value: guideAktif, sub: "Guide berstatus Aktif" },
      { label: "Pendapatan Booking (non-Batal)", value: H.fmtMoney(H.sum(nonBatal, "total")), sub: "Total nilai booking, tidak termasuk booking Batal" }
    ];
  },
  getAlerts: function (state, H) {
    var bookings = (state.collections && state.collections.bookings) || [];
    var alerts = [];
    var today = H.today();
    bookings.forEach(function (b) {
      if (b.tanggal === today && !String(b.guide || "").trim()) {
        alerts.push("Trip hari ini belum ada guide: " + (b.kode || "-") + " — " + (b.tamu || "-") + " (" + (b.paket || "-") + "). Segera tetapkan guide.");
      }
    });
    var limit = H.addDays(today, 2);
    bookings.forEach(function (b) {
      if (b.tanggal && String(b.tanggal) <= limit && b.status !== "Batal" && b.pembayaran !== "Lunas") {
        alerts.push("Pembayaran belum lunas untuk " + (b.kode || "-") + " (" + (b.tamu || "-") + ", " + H.fmtDate(b.tanggal) + "): " + (b.pembayaran || "belum diisi") + ". Tagih DP atau pelunasan sebelum keberangkatan.");
      }
    });
    return alerts;
  },
  chartData: function (state, H) {
    var packages = (state.collections && state.collections.packages) || [];
    var bookings = ((state.collections && state.collections.bookings) || []).filter(function (b) {
      return b.status !== "Batal";
    });
    var labels = [];
    packages.forEach(function (p) {
      if (p.nama && labels.indexOf(p.nama) < 0) labels.push(p.nama);
    });
    bookings.forEach(function (b) {
      if (b.paket && labels.indexOf(b.paket) < 0) labels.push(b.paket);
    });
    var out = [];
    labels.forEach(function (label) {
      var total = H.sum(bookings.filter(function (b) { return b.paket === label; }), "total");
      if (total > 0) out.push({ label: label, value: total });
    });
    return out;
  },
  whatsappMessage: function (row, col, H) {
    var fmtDate = (H && H.fmtDate) ? H.fmtDate : function (v) { return v || "-"; };
    var fmtMoney = (H && H.fmtMoney) ? H.fmtMoney : function (v) { return String(v || "-"); };
    if (row && (row.kode || row.paket)) {
      var lines = [
        "Halo " + (row.tamu || "Kak") + ", terima kasih sudah memesan SumbaTour Booking.",
        "Konfirmasi itinerary Anda:",
        "- Kode booking: " + (row.kode || "-"),
        "- Paket: " + (row.paket || "-"),
        "- Tanggal trip: " + fmtDate(row.tanggal),
        "- Jumlah pax: " + (row.pax || "-") + " orang"
      ];
      if (row.guide && String(row.guide).trim()) lines.push("- Guide: " + row.guide);
      if (row.total !== "" && row.total != null && row.total !== undefined) {
        lines.push("- Total: " + fmtMoney(row.total) + " (" + (row.pembayaran || "pembayaran menyusul") + ")");
      }
      lines.push("Mohon konfirmasi pesan ini. Sampai jumpa di Sumba!");
      return lines.join("\n");
    }
    return "Halo, terkait " + ((row && (row.nama || row.tamu)) || "data kami") + " — SumbaTour Booking.";
  }
};
