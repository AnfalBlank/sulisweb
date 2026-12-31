// Halaman belajar Anggota Tubuh & Pancaindra: kenali bagian tubuh, Tunjuk!, pancaindra, merawat tubuh.
(function () {
  "use strict";

  var GK = window.GameKit, TB = window.TB;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });

  // ---------- Tab ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function bukaTab(tab) {
    TB.hentikanBacaan();
    berhentiTunjuk();
    tabs.forEach(function (t) {
      var aktif = t === tab;
      t.setAttribute("aria-selected", String(aktif));
      t.tabIndex = aktif ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !aktif;
    });
    try { localStorage.setItem("tb-tab", tab.id); } catch (e) { /* abaikan */ }
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { bukaTab(t); GK.bunyi.klik(); });
    t.addEventListener("keydown", function (e) {
      var arah = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!arah) return;
      var n = tabs[(i + arah + tabs.length) % tabs.length];
      n.focus(); bukaTab(n);
    });
  });

  // ================= KENALI ANGGOTA TUBUH =================
  var kenal = TB.buatTubuh();
  $("tubuhKenal").append(kenal.svg);
  var daftar = $("daftarBagian");
  var chipBagian = {};

  function tunjukkanBagian(bag) {
    var b = TB.BAGIAN[bag];
    kenal.nyalakan(bag);
    $("infoBagian").classList.remove("awal");
    $("namaBagian").textContent = b.nama;
    $("gunaBagian").textContent = b.guna;
    GK.animasi($("infoBagian"), [{ transform: "scale(.96)" }, { transform: "scale(1.02)" }, { transform: "scale(1)" }], { duration: 260 });
    Object.keys(chipBagian).forEach(function (k) { chipBagian[k].setAttribute("aria-pressed", String(k === bag)); });
    GK.bunyi.klik();
    GK.bicara("Ini " + b.nama.toLowerCase() + ". " + b.guna, 30);
  }
  kenal.padaKetuk(tunjukkanBagian);
  TB.URUT.forEach(function (bag) {
    var c = el("button", "chip", TB.BAGIAN[bag].nama);
    c.type = "button";
    c.setAttribute("aria-pressed", "false");
    c.addEventListener("click", function () { tunjukkanBagian(bag); });
    chipBagian[bag] = c;
    daftar.append(c);
  });

  // ================= TUNJUK! =================
  var tunjuk = TB.buatTubuh();
  $("tubuhTunjuk").append(tunjuk.svg);
  var JUMLAH_TUNJUK = 5;
  var main = { aktif: false, soal: [], ke: 0, bintang: 0, salahKali: 0, kunci: false, timer: 0 };
  var bintangTunjuk = $("bintangTunjuk"), hasilTunjuk = $("hasilTunjuk"), perintah = $("perintah");

  function gambarBintang() {
    bintangTunjuk.innerHTML = "";
    for (var i = 0; i < JUMLAH_TUNJUK; i++) {
      var b = el("i", i < main.bintang ? "dapat" : "", "⭐");
      bintangTunjuk.append(b);
    }
  }
  gambarBintang();

  function mulaiTunjuk() {
    clearTimeout(main.timer);
    var pilihan = TB.URUT.filter(function (b) { return b !== "lidah"; });
    main.soal = GK.kocok(pilihan).slice(0, JUMLAH_TUNJUK);
    main.ke = 0; main.bintang = 0; main.aktif = true;
    $("mulaiTunjuk").hidden = true;
    $("ulangPerintah").hidden = false;
    gambarBintang();
    soalTunjuk();
  }
  function soalTunjuk() {
    main.salahKali = 0;
    main.kunci = false;
    tunjuk.padam();
    hasilTunjuk.textContent = "";
    hasilTunjuk.className = "hasil-tunjuk";
    var nama = TB.BAGIAN[main.soal[main.ke]].nama.toLowerCase();
    perintah.innerHTML = "";
    perintah.append((main.ke + 1) + ". Tunjuk ", el("b", null, nama), "!");
    ucapPerintah();
  }
  function ucapPerintah() {
    if (!main.aktif) return;
    GK.bicara("Tunjuk " + TB.BAGIAN[main.soal[main.ke]].nama.toLowerCase() + "!", 60);
  }
  function berhentiTunjuk() {
    if (!main.aktif) return;
    clearTimeout(main.timer);
    main.aktif = false;
    tunjuk.padam();
    perintah.textContent = "Siap bermain?";
    hasilTunjuk.textContent = "";
    $("mulaiTunjuk").hidden = false;
    $("mulaiTunjuk").textContent = "▶ Mulai Tunjuk!";
    $("ulangPerintah").hidden = true;
  }

  function jawabTunjuk(bag) {
    if (!main.aktif || main.kunci) return;
    var target = main.soal[main.ke];
    var namaT = TB.BAGIAN[target].nama.toLowerCase();
    if (bag === target) {
      main.kunci = true;
      if (main.salahKali === 0) main.bintang++;
      gambarBintang();
      tunjuk.nyalakan(bag);
      hasilTunjuk.className = "hasil-tunjuk benar";
      hasilTunjuk.textContent = "✔ Benar! Itu " + namaT + ".";
      GK.bunyi.benar();
      GK.bicara("Benar! Ini " + namaT + ".", 350);
      main.timer = setTimeout(function () {
        main.ke++;
        if (main.ke < JUMLAH_TUNJUK) { soalTunjuk(); return; }
        selesaiTunjuk();
      }, 1900);
    } else {
      main.salahKali++;
      var namaS = TB.BAGIAN[bag].nama.toLowerCase();
      tunjuk.nyalakan(bag, { keliru: true });
      hasilTunjuk.className = "hasil-tunjuk salah";
      hasilTunjuk.textContent = "Itu " + namaS + ". Cari " + namaT + " ya!";
      GK.bunyi.salah();
      GK.getar($("tubuhTunjuk"));
      GK.getarHP([90, 50, 90]);
      GK.bicara("Itu " + namaS + ". Cari " + namaT + ".", 300);
    }
  }
  tunjuk.padaKetuk(jawabTunjuk);

  function selesaiTunjuk() {
    main.aktif = false;
    tunjuk.padam();
    perintah.textContent = "Selesai! 🎉";
    hasilTunjuk.className = "hasil-tunjuk benar";
    hasilTunjuk.textContent = "Kamu dapat " + main.bintang + " dari " + JUMLAH_TUNJUK + " bintang.";
    GK.kembangApi();
    GK.bicara(main.bintang >= 4 ? "Hebat! Kamu dapat " + main.bintang + " bintang." : "Bagus! Kamu dapat " + main.bintang + " bintang. Ayo coba lagi.", 600);
    $("mulaiTunjuk").hidden = false;
    $("mulaiTunjuk").textContent = "↺ Main lagi";
    $("ulangPerintah").hidden = true;
  }
  $("mulaiTunjuk").addEventListener("click", function () { GK.bunyi.klik(); mulaiTunjuk(); });
  $("ulangPerintah").addEventListener("click", ucapPerintah);

  // ================= PANCAINDRA =================
  var kartuIndra = {};
  TB.INDRA.forEach(function (d) {
    var k = el("button", "kartu-indra");
    k.type = "button";
    k.append(el("span", "ikon-indra", d.emoji), el("span", "nama", TB.kapital(d.k)), el("span", "kerja", "untuk " + d.kerja), el("span", "jenis", d.indra));
    k.addEventListener("click", function () {
      Object.keys(kartuIndra).forEach(function (x) { kartuIndra[x].classList.toggle("aktif", x === d.k); });
      $("keteranganIndra").textContent = d.contoh;
      GK.bunyi.klik();
      GK.bicara(TB.kapital(d.k) + " untuk " + d.kerja + ". " + d.contoh, 30);
    });
    kartuIndra[d.k] = k;
    $("indra").append(k);
  });

  var tubuhIndra = TB.buatTubuh();
  $("tubuhIndra").append(tubuhIndra.svg);
  var kartuContoh = [];
  TB.CONTOH.forEach(function (c) {
    var k = el("button", "kartu-contoh");
    k.type = "button";
    k.setAttribute("aria-pressed", "false");
    k.append(el("span", "em", c.emoji), el("span", null, c.label));
    k.addEventListener("click", function () {
      kartuContoh.forEach(function (x) { x.setAttribute("aria-pressed", String(x === k)); });
      tubuhIndra.nyalakan(c.indra);
      $("keteranganContoh").textContent = c.kalimat;
      GK.bunyi.klik();
      GK.bicara(c.kalimat, 30);
    });
    kartuContoh.push(k);
    $("contoh").append(k);
  });
  // Ketuk alat indra langsung di gambar
  tubuhIndra.padaKetuk(function (bag) {
    var k = bag === "tangan" || bag === "jari" ? "kulit" : bag;
    var d = TB.indra(k);
    if (!d) return;
    kartuContoh.forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    tubuhIndra.nyalakan(k);
    $("keteranganContoh").textContent = TB.kapital(d.k) + " untuk " + d.kerja + ".";
    GK.bunyi.klik();
    GK.bicara(TB.kapital(d.k) + " untuk " + d.kerja + ".", 30);
  });

  // ================= MERAWAT =================
  var RAWAT = [
    { em: "🧼", judul: "Tangan", isi: "Cuci tangan dengan sabun sebelum makan dan sesudah dari toilet." },
    { em: "😁", judul: "Gigi dan mulut", isi: "Sikat gigi pada pagi hari dan malam sebelum tidur." },
    { em: "📖", judul: "Mata", isi: "Membaca di tempat yang terang. Jangan membaca terlalu dekat." },
    { em: "👂", judul: "Telinga", isi: "Bersihkan bagian luar telinga. Jangan memasukkan benda ke lubang telinga." },
    { em: "🤧", judul: "Hidung", isi: "Buang ingus dengan tisu. Tutup hidung dan mulut saat bersin." },
    { em: "🚿", judul: "Kulit", isi: "Mandi dua kali sehari dengan sabun." },
    { em: "✂️", judul: "Kuku", isi: "Potong kuku jika sudah panjang, dibantu orang tua." },
    { em: "🥕", judul: "Seluruh tubuh", isi: "Makan makanan bergizi, minum air putih, dan cukup tidur." }
  ];
  var kartuRawat = [];
  RAWAT.forEach(function (r) {
    var k = el("button", "kartu-rawat");
    k.type = "button";
    var teks = el("span");
    teks.append(el("b", null, r.judul), el("span", "isi-rawat", r.isi));
    k.append(el("span", "em", r.em), teks);
    k.addEventListener("click", function () {
      kartuRawat.forEach(function (x) { x.classList.toggle("aktif", x === k); });
      GK.bunyi.klik();
      GK.bicara(r.judul + ". " + r.isi, 30);
    });
    kartuRawat.push(k);
    $("rawat").append(k);
  });

  // Benar atau salah
  var BS = [
    { t: "Mata untuk mendengar.", b: false, alasan: "Mata untuk melihat. Telinga untuk mendengar." },
    { t: "Kita mencium bau dengan hidung.", b: true, alasan: "Hidung adalah indra penciuman." },
    { t: "Lidah untuk mengecap rasa.", b: true, alasan: "Lidah mengecap rasa manis, asin, asam, dan pahit." },
    { t: "Membaca di tempat gelap baik untuk mata.", b: false, alasan: "Membaca sebaiknya di tempat yang terang." },
    { t: "Cuci tangan dengan sabun sebelum makan.", b: true, alasan: "Tangan yang bersih membuat kita tetap sehat." },
    { t: "Kulit dapat merasakan panas dan dingin.", b: true, alasan: "Kulit adalah indra peraba." },
    { t: "Boleh memasukkan pensil ke lubang telinga.", b: false, alasan: "Jangan memasukkan benda ke lubang telinga." },
    { t: "Kita menendang bola dengan tangan.", b: false, alasan: "Kita menendang bola dengan kaki." },
    { t: "Sikat gigi sebelum tidur.", b: true, alasan: "Gigi menjadi bersih dan tidak mudah berlubang." },
    { t: "Telinga untuk mendengar.", b: true, alasan: "Telinga adalah indra pendengaran." }
  ];
  var bs = { urut: GK.kocok(BS), pos: 0, sudah: false };
  function tampilBS() {
    var s = bs.urut[bs.pos];
    bs.sudah = false;
    $("bsSoal").textContent = "“" + s.t + "”";
    $("bsHasil").textContent = "";
    $("bsHasil").className = "bs-hasil";
  }
  function jawabBS(jawab) {
    if (bs.sudah) return;
    var s = bs.urut[bs.pos];
    var hasil = $("bsHasil");
    if (jawab === s.b) {
      bs.sudah = true;
      hasil.className = "bs-hasil benar";
      hasil.textContent = "✔ Tepat! " + s.alasan;
      GK.bunyi.benar();
      GK.bicara("Tepat! " + s.alasan, 300);
    } else {
      hasil.className = "bs-hasil salah";
      hasil.textContent = "Belum tepat. Coba pikirkan lagi.";
      GK.bunyi.salah();
      GK.getar($("bsSoal"));
      GK.getarHP([90, 50, 90]);
    }
  }
  $("bsBenar").addEventListener("click", function () { jawabBS(true); });
  $("bsSalah").addEventListener("click", function () { jawabBS(false); });
  $("bsLanjut").addEventListener("click", function () {
    bs.pos = (bs.pos + 1) % bs.urut.length;
    tampilBS();
    GK.bunyi.klik();
    GK.bicara(bs.urut[bs.pos].t, 60);
  });
  $("bsDengar").addEventListener("click", function () { GK.bicara(bs.urut[bs.pos].t, 30); });
  tampilBS();

  // Buka tab terakhir yang dipakai
  try {
    var simpan = localStorage.getItem("tb-tab");
    var t = simpan && $(simpan);
    if (t && tabs.indexOf(t) >= 0) bukaTab(t);
  } catch (e) { /* abaikan */ }

  // Untuk uji otomatis
  window.__belajar = { tunjukkanBagian: tunjukkanBagian, mulaiTunjuk: mulaiTunjuk, jawabTunjuk: jawabTunjuk, main: main, bukaTab: bukaTab };
})();
