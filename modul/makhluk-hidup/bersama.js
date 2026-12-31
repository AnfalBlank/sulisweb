// Data dan alat bersama untuk modul Makhluk Hidup (halaman belajar dan game).
(function () {
  "use strict";

  // Batu tidak punya emoji yang aman di semua perangkat, jadi digambar sendiri.
  var SVG_BATU = '<svg viewBox="0 0 64 64" class="gbr-svg" aria-hidden="true"><path d="M8 50c0-18 12-30 26-30s24 12 24 30z" fill="#adb5bd" stroke="#12323a" stroke-width="4" stroke-linejoin="round"/><path d="M22 34c5-4 12-6 18-4" stroke="#e9ecef" stroke-width="4" stroke-linecap="round" fill="none"/></svg>';

  // hidup: true = makhluk hidup. alasan dibacakan setelah murid menebak.
  var BENDA = {
    kucing:     { nama: "kucing", emoji: "🐱", hidup: true, alasan: "Kucing bernapas, makan, dan bergerak." },
    ayam:       { nama: "ayam", emoji: "🐔", hidup: true, alasan: "Ayam bernapas, makan jagung, dan bertelur." },
    ikan:       { nama: "ikan", emoji: "🐟", hidup: true, alasan: "Ikan bernapas dengan insang dan berenang." },
    "kupu-kupu": { nama: "kupu-kupu", emoji: "🦋", hidup: true, alasan: "Kupu-kupu bernapas, makan, dan terbang." },
    burung:     { nama: "burung", emoji: "🐦", hidup: true, alasan: "Burung bernapas, makan, dan terbang." },
    kelinci:    { nama: "kelinci", emoji: "🐰", hidup: true, alasan: "Kelinci bernapas, makan wortel, dan tumbuh besar." },
    semut:      { nama: "semut", emoji: "🐜", hidup: true, alasan: "Semut bernapas, makan, dan berjalan." },
    sapi:       { nama: "sapi", emoji: "🐄", hidup: true, alasan: "Sapi bernapas, makan rumput, dan tumbuh besar." },
    pohon:      { nama: "pohon", emoji: "🌳", hidup: true, alasan: "Pohon butuh air dan tumbuh tinggi." },
    bunga:      { nama: "bunga", emoji: "🌻", hidup: true, alasan: "Bunga butuh air dan tumbuh." },
    rumput:     { nama: "rumput", emoji: "🌿", hidup: true, alasan: "Rumput butuh air dan tumbuh." },
    batu:       { nama: "batu", svg: SVG_BATU, hidup: false },
    bola:       { nama: "bola", emoji: "⚽", hidup: false },
    sepeda:     { nama: "sepeda", emoji: "🚲", hidup: false },
    kursi:      { nama: "kursi", emoji: "🪑", hidup: false },
    buku:       { nama: "buku", emoji: "📕", hidup: false },
    mobil:      { nama: "mobil", emoji: "🚗", hidup: false, alasan: "Mobil bisa berjalan karena mesin, tetapi mobil tidak bernapas dan tidak tumbuh." },
    pensil:     { nama: "pensil", emoji: "✏️", hidup: false },
    payung:     { nama: "payung", emoji: "☂️", hidup: false },
    tas:        { nama: "tas", emoji: "🎒", hidup: false },
    boneka:     { nama: "boneka", emoji: "🧸", hidup: false, alasan: "Boneka mirip hewan, tetapi boneka tidak bernapas, tidak makan, dan tidak tumbuh." },
    jam:        { nama: "jam", emoji: "⏰", hidup: false }
  };

  function kapital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function alasan(kunci) {
    var b = BENDA[kunci];
    if (b.alasan) return b.alasan;
    return kapital(b.nama) + " tidak bernapas dan tidak tumbuh.";
  }

  function kalimatTebak(kunci) {
    var b = BENDA[kunci];
    return kapital(b.nama) + (b.hidup ? " adalah makhluk hidup. " : " bukan makhluk hidup. ") + alasan(kunci);
  }

  // Gambar benda: emoji atau SVG
  function gambar(kunci) {
    var b = BENDA[kunci];
    var span = document.createElement("span");
    span.className = "gbr";
    span.setAttribute("aria-hidden", "true");
    if (b.svg) span.innerHTML = b.svg; else span.textContent = b.emoji;
    return span;
  }

  var CIRI = [
    { nama: "Bernapas", ikon: "👃", contoh: "Kita bernapas dengan hidung. Ikan bernapas dengan insang." },
    { nama: "Makan dan minum", ikon: "🍽️", contoh: "Kucing makan ikan. Sapi makan rumput. Tumbuhan butuh air." },
    { nama: "Tumbuh", ikon: "🌱", contoh: "Biji tumbuh menjadi pohon. Bayi tumbuh menjadi besar." },
    { nama: "Bergerak", ikon: "🏃", contoh: "Burung terbang. Ikan berenang. Daun putri malu menutup saat disentuh." },
    { nama: "Berkembang biak", ikon: "🐣", contoh: "Ayam bertelur. Kucing melahirkan anak. Tumbuhan baru tumbuh dari biji." }
  ];

  var TEKS_SIMAK = {
    judul: "Makhluk Hidup di Sekitarku",
    kalimat: [
      "Di sekitar kita ada banyak makhluk hidup.",
      "Manusia, hewan, dan tumbuhan adalah makhluk hidup.",
      "Makhluk hidup bernapas.",
      "Makhluk hidup butuh makan dan minum.",
      "Makhluk hidup tumbuh menjadi besar.",
      "Makhluk hidup dapat bergerak.",
      "Makhluk hidup juga berkembang biak.",
      "Batu, meja, dan bola tidak bernapas dan tidak tumbuh.",
      "Jadi, batu, meja, dan bola bukan makhluk hidup."
    ],
    soal: [
      { tanya: "Siapa saja makhluk hidup?", pilihan: ["Manusia, hewan, dan tumbuhan", "Batu, meja, dan bola", "Mobil dan sepeda"], benar: 0 },
      { tanya: "Makhluk hidup tumbuh menjadi …", pilihan: ["kecil", "besar", "batu"], benar: 1 },
      { tanya: "Mengapa bola bukan makhluk hidup?", pilihan: ["Bola berwarna merah", "Bola bisa ditendang", "Bola tidak bernapas dan tidak tumbuh"], benar: 2 }
    ]
  };

  // Bacaan untuk latihan membaca. Ada tanda tanya dan seru untuk latihan intonasi.
  var BACAAN = [
    { judul: "Kucing Rina", ikon: "🐱", kalimat: [
      "Rina punya seekor kucing.",
      "Kucing itu berbulu putih.",
      "Setiap pagi, kucing makan ikan dan minum air.",
      "Kucing suka berlari di halaman.",
      "Apakah kucing makhluk hidup?",
      "Ya, kucing makhluk hidup!"
    ] },
    { judul: "Pohon Mangga", ikon: "🌳", kalimat: [
      "Ada pohon mangga di halaman sekolah.",
      "Dulu pohon itu masih kecil.",
      "Sekarang pohon itu tumbuh tinggi.",
      "Daunnya hijau dan lebat.",
      "Pohon mangga butuh air dan cahaya matahari.",
      "Wah, pohon mangga juga makhluk hidup!"
    ] },
    { judul: "Ayam Pak Budi", ikon: "🐔", kalimat: [
      "Pak Budi memelihara ayam.",
      "Ayam makan jagung dan minum air.",
      "Ayam bertelur di kandang.",
      "Telur itu menetas, lalu keluar anak ayam.",
      "Anak ayam tumbuh menjadi besar.",
      "Ayam berkembang biak dengan bertelur."
    ] },
    { judul: "Batu di Sungai", svg: SVG_BATU, kalimat: [
      "Di tepi sungai ada batu besar.",
      "Batu itu keras dan diam saja.",
      "Apakah batu bernapas?",
      "Tidak, batu tidak bernapas.",
      "Batu tidak makan, tidak minum, dan tidak tumbuh.",
      "Jadi, batu bukan makhluk hidup."
    ] }
  ];

  // Gambar dan kata untuk latihan menulis. kata = kata bantu yang bisa diketuk.
  var TULIS = [
    { kunci: "kucing", kata: ["kucing", "itu", "makan", "ikan", "minum", "susu", "lucu"], contoh: "Kucing itu makan ikan." },
    { kunci: "ayam", kata: ["ayam", "makan", "jagung", "bertelur", "di", "kandang"], contoh: "Ayam makan jagung." },
    { kunci: "ikan", kata: ["ikan", "berenang", "di", "kolam", "air"], contoh: "Ikan berenang di kolam." },
    { kunci: "pohon", kata: ["pohon", "itu", "tumbuh", "tinggi", "daunnya", "hijau"], contoh: "Pohon itu tumbuh tinggi." },
    { kunci: "bunga", kata: ["bunga", "ibu", "menyiram", "itu", "harum", "mekar"], contoh: "Ibu menyiram bunga." },
    { kunci: "kupu-kupu", kata: ["kupu-kupu", "terbang", "hinggap", "di", "atas", "bunga"], contoh: "Kupu-kupu hinggap di bunga." },
    { kunci: "burung", kata: ["burung", "terbang", "tinggi", "berkicau", "di", "pohon"], contoh: "Burung terbang tinggi." },
    { kunci: "kelinci", kata: ["kelinci", "suka", "makan", "wortel", "melompat"], contoh: "Kelinci makan wortel." },
    { kunci: "semut", kata: ["semut", "berjalan", "berbaris", "kecil", "gula"], contoh: "Semut berjalan berbaris." },
    { kunci: "sapi", kata: ["sapi", "makan", "rumput", "hijau", "di", "sawah"], contoh: "Sapi makan rumput." }
  ];

  // Memeriksa kalimat murid. Hasil per syarat: A kapital, B titik, C kata, D paling sedikit 3 kata.
  function kataKata(teks) {
    return teks.trim().split(/\s+/).filter(Boolean).map(function (k) { return k.replace(/^[^\wÀ-ÿ-]+|[^\wÀ-ÿ-]+$/g, ""); }).filter(Boolean);
  }
  function periksaKalimat(teks, kataWajib) {
    var t = teks.replace(/\s+$/, "").replace(/^\s+/, "");
    var kata = kataKata(t);
    var pertama = t.charAt(0);
    return {
      A: /[A-Z]/.test(pertama),
      B: /[^\s.]\.$/.test(t),
      C: kata.some(function (k) { return k.toLowerCase() === kataWajib.toLowerCase(); }),
      D: kata.length >= 3
    };
  }

  // Garis tulis: empat garis bantu (atas, tengah, dasar, bawah) mengikuti garis dasar huruf.
  function garisTulis(el) {
    var gaya = getComputedStyle(el);
    var ukuran = parseFloat(gaya.fontSize);
    var lh = parseFloat(gaya.lineHeight);
    if (isNaN(lh)) lh = ukuran * 1.8;
    var penanda = document.createElement("span");
    penanda.style.cssText = "display:inline-block;width:0;height:0;vertical-align:baseline";
    el.insertBefore(penanda, el.firstChild);
    var dasar = penanda.getBoundingClientRect().top - el.getBoundingClientRect().top - parseFloat(gaya.paddingTop) - parseFloat(gaya.borderTopWidth);
    el.removeChild(penanda);
    var dasarPx = Math.round(dasar);
    var garis = [
      { y: dasarPx - Math.round(ukuran * 0.74), warna: "#e03131" },
      { y: dasarPx - Math.round(ukuran * 0.5), warna: "#74c0fc" },
      { y: dasarPx, warna: "#e03131" },
      { y: dasarPx + Math.round(ukuran * 0.24), warna: "#74c0fc" }
    ];
    el.style.backgroundImage = garis.map(function (g) {
      var y = ((g.y % lh) + lh) % lh;
      return "linear-gradient(to bottom, transparent " + y + "px, " + g.warna + " " + y + "px, " + g.warna + " " + (y + 2) + "px, transparent " + (y + 2) + "px)";
    }).join(",");
    el.style.backgroundSize = "100% " + lh + "px";
    el.style.backgroundPosition = "0 " + gaya.paddingTop;
    el.style.backgroundOrigin = "padding-box";
  }

  window.MH = {
    BENDA: BENDA, CIRI: CIRI, TEKS_SIMAK: TEKS_SIMAK, BACAAN: BACAAN, TULIS: TULIS, SVG_BATU: SVG_BATU,
    gambar: gambar, alasan: alasan, kalimatTebak: kalimatTebak, kapital: kapital,
    periksaKalimat: periksaKalimat, kataKata: kataKata, garisTulis: garisTulis
  };
})();

// Membacakan kalimat satu per satu. padaKalimat(i) dipanggil saat kalimat ke-i mulai.
// Tanpa suara bahasa Indonesia, kalimat tetap disorot bergantian dengan jeda sesuai panjangnya.
(function () {
  "use strict";
  var putaran = 0;
  function bacakanUrut(kalimat, padaKalimat, padaSelesai, opsi) {
    var GK = window.GameKit;
    var id = ++putaran;
    var i = 0;
    function lanjut() {
      if (id !== putaran) return;
      if (i >= kalimat.length) { if (padaSelesai) padaSelesai(); return; }
      var k = kalimat[i];
      if (padaKalimat) padaKalimat(i);
      i++;
      var bisa = GK.bicara(k, 60, { rate: (opsi && opsi.rate) || 0.85, selesai: function () { setTimeout(lanjut, 350); } });
      if (!bisa) setTimeout(lanjut, 700 + k.split(/\s+/).length * 480);
    }
    lanjut();
    return function berhenti() { putaran++; GK.diam(); };
  }
  function hentikanBacaan() { putaran++; window.GameKit.diam(); }
  window.MH.bacakanUrut = bacakanUrut;
  window.MH.hentikanBacaan = hentikanBacaan;
})();
