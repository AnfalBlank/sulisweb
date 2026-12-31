// Halaman belajar Mengenal Bangun Datar: Kenali, Di sekitarku, Susun gambar.
(function () {
  "use strict";

  var GK = window.GameKit, BD = window.BD;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }
  var tenang = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });

  // ---------- Tab ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function bukaTab(tab) {
    GK.diam();
    batalHitung();
    tabs.forEach(function (t) {
      var aktif = t === tab;
      t.setAttribute("aria-selected", String(aktif));
      t.tabIndex = aktif ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !aktif;
    });
    try { localStorage.setItem("bd-tab", tab.id); } catch (e) { /* abaikan */ }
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

  // =============== KENALI ===============
  var UKURAN = [1, 0.66, 0.83];
  var kenali = { jenis: "persegi", varian: 0, putar: 0, ukuran: 0, timer: [] };
  var panggung = $("panggung");
  var svgPanggung = BD.svg("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", focusable: "false" });
  svgPanggung.setAttribute("class", "panggung-svg");
  var grupPutar = BD.svg("g", { "class": "grup-putar" });
  var grupLabel = BD.svg("g", { "class": "grup-label" });
  svgPanggung.append(grupPutar, grupLabel);
  panggung.append(svgPanggung);

  // Tombol pilihan bangun
  var tombolBangun = {};
  BD.URUT.forEach(function (j) {
    var b = el("button", "kartu-bangun");
    b.type = "button";
    b.setAttribute("role", "radio");
    b.setAttribute("aria-checked", "false");
    b.append(BD.gambarBentuk(j, { skala: 0.86 }), el("span", "nama", BD.kapital(BD.BENTUK[j].nama)));
    b.addEventListener("click", function () {
      if (kenali.jenis === j && j === "segitiga") kenali.varian = (kenali.varian + 1) % BD.SEGITIGA.length;
      pilihBangun(j, true);
    });
    tombolBangun[j] = b;
    $("pilihBangun").append(b);
  });

  function gambarPanggung() {
    batalHitung();
    grupPutar.innerHTML = "";
    var b = BD.bangunEl(kenali.jenis, kenali.varian, "bentuk-isi bentuk-besar");
    b.setAttribute("vector-effect", "non-scaling-stroke");
    grupPutar.append(b);
    terapkanUbah();
  }
  function terapkanUbah() {
    grupPutar.style.transform = "rotate(" + kenali.putar + "deg) scale(" + UKURAN[kenali.ukuran] + ")";
  }

  function pilihBangun(j, ucap) {
    kenali.jenis = j;
    kenali.putar = 0;
    kenali.ukuran = 0;
    BD.URUT.forEach(function (k) { tombolBangun[k].setAttribute("aria-checked", String(k === j)); });
    var info = BD.BENTUK[j];
    $("judulPanggung").textContent = BD.kapital(info.nama);
    $("ciriTeks").textContent = info.ciri;
    $("hitungan").textContent = "";
    gambarPanggung();
    GK.animasi(svgPanggung, [{ transform: "scale(.6)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1 }, { transform: "scale(1)" }], { duration: 420, easing: "ease-out" });
    $("putar").hidden = false;
    if (ucap) { GK.bunyi.klik(); GK.bicara("Ini " + info.nama + ". " + info.ciri); }
  }

  // Letak titik setelah diputar dan diperbesar/diperkecil (untuk label angka yang tetap tegak)
  function letak(p) {
    var s = UKURAN[kenali.ukuran], a = kenali.putar * Math.PI / 180;
    var x = (p[0] - 50) * s, y = (p[1] - 50) * s;
    return [50 + x * Math.cos(a) - y * Math.sin(a), 50 + x * Math.sin(a) + y * Math.cos(a)];
  }
  function keluar(p, jarak) {
    var dx = p[0] - 50, dy = p[1] - 50, d = Math.sqrt(dx * dx + dy * dy) || 1;
    return [p[0] + dx / d * jarak, p[1] + dy / d * jarak];
  }
  function label(angka, p) {
    var g = BD.svg("g", { "class": "label-angka", transform: "translate(" + p[0].toFixed(1) + " " + p[1].toFixed(1) + ")" });
    g.append(BD.svg("circle", { r: 7 }));
    var t = BD.svg("text", { y: 0.5, "text-anchor": "middle", "dominant-baseline": "middle" });
    t.textContent = angka;
    g.append(t);
    grupLabel.append(g);
  }

  function batalHitung() {
    kenali.timer.forEach(clearTimeout);
    kenali.timer = [];
    grupLabel.innerHTML = "";
    grupPutar.querySelectorAll(".sorot").forEach(function (x) { x.remove(); });
    document.querySelectorAll(".tombol-hitung-aktif").forEach(function (x) { x.classList.remove("tombol-hitung-aktif"); });
  }
  function nanti(fn, ms) { kenali.timer.push(setTimeout(fn, tenang() ? Math.min(ms, ms * 0.6) : ms)); }

  function hitung(apa) {
    batalHitung();
    GK.diam();
    var j = kenali.jenis, info = BD.BENTUK[j], tombol = $(apa === "sisi" ? "hitungSisi" : "hitungSudut");
    tombol.classList.add("tombol-hitung-aktif");
    var hasilEl = $("hitungan");
    if (j === "lingkaran") {
      if (apa === "sisi") {
        var c = BD.svg("circle", { cx: 50, cy: 50, r: 38, pathLength: 100, "class": "sorot sorot-garis" });
        grupPutar.append(c);
        hasilEl.textContent = "Pinggirnya melengkung. Tidak ada sisi yang lurus.";
      } else {
        hasilEl.textContent = "Lingkaran tidak punya sudut.";
      }
      GK.bicara(hasilEl.textContent);
      nanti(function () { tombol.classList.remove("tombol-hitung-aktif"); }, 1500);
      return;
    }
    var t = BD.titik(j, kenali.varian), n = t.length, jeda = 950;
    var kataHitung = apa === "sisi" ? "Sisi" : "Sudut";
    hasilEl.textContent = kataHitung + ": ";
    for (var i = 0; i < n; i++) {
      (function (i) {
        nanti(function () {
          var a = t[i], b = t[(i + 1) % n], e;
          if (apa === "sisi") {
            e = BD.svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], pathLength: 100, "class": "sorot sorot-garis" });
            grupPutar.append(e);
            label(i + 1, keluar(letak([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]), 10));
          } else {
            e = BD.svg("circle", { cx: a[0], cy: a[1], r: 6, "class": "sorot sorot-titik" });
            grupPutar.append(e);
            label(i + 1, keluar(letak(a), 13));
          }
          hasilEl.textContent = kataHitung + ": " + Array.apply(null, Array(i + 1)).map(function (_, k) { return k + 1; }).join(", ");
          GK.bunyi.nada(520 + i * 90, 0, 0.14, 0.2);
          GK.bicara(GK.terbilang(i + 1), 0, { rate: 1 });
        }, 200 + i * jeda);
      })(i);
    }
    nanti(function () {
      var kalimat = BD.kapital(info.nama) + " punya " + n + " " + apa + ".";
      hasilEl.textContent = kalimat;
      GK.bicara(BD.kapital(info.nama) + " punya " + GK.terbilang(n) + " " + apa + ".", 0);
      tombol.classList.remove("tombol-hitung-aktif");
      GK.animasi(hasilEl, [{ transform: "scale(.9)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 360 });
    }, 200 + n * jeda + 300);
  }

  $("hitungSisi").addEventListener("click", function () { hitung("sisi"); });
  $("hitungSudut").addEventListener("click", function () { hitung("sudut"); });
  $("dengarNama").addEventListener("click", function () {
    var info = BD.BENTUK[kenali.jenis];
    GK.bicara("Ini " + info.nama + ". " + info.ciri);
    GK.animasi(svgPanggung, [{ transform: "scale(1)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 400 });
  });
  $("putar").addEventListener("click", function () {
    batalHitung();
    kenali.putar += 30;
    terapkanUbah();
    GK.bunyi.klik();
    $("hitungan").textContent = "Masih " + BD.BENTUK[kenali.jenis].nama + ", walaupun diputar.";
  });
  $("ukuran").addEventListener("click", function () {
    batalHitung();
    kenali.ukuran = (kenali.ukuran + 1) % UKURAN.length;
    terapkanUbah();
    GK.bunyi.klik();
    $("hitungan").textContent = (kenali.ukuran === 1 ? "Lebih kecil, " : kenali.ukuran === 2 ? "Lebih besar, " : "Besar, ") + "tetap " + BD.BENTUK[kenali.jenis].nama + ".";
  });

  // Tabel ringkas
  BD.URUT.forEach(function (j) {
    var info = BD.BENTUK[j], baris = el("div", "baris-ringkas");
    var g = el("span", "gbr-mini");
    g.append(BD.gambarBentuk(j, { skala: 0.86 }));
    var ket = j === "lingkaran" ? "bulat, tidak punya sudut" : info.sisi + " sisi · " + info.sudut + " sudut";
    if (j === "persegi") ket += " · sisinya sama panjang";
    if (j === "panjang") ket += " · sisi yang berhadapan sama panjang";
    var teks = el("span", "teks-ringkas");
    teks.append(el("b", null, BD.kapital(info.nama)), el("span", null, ket));
    baris.append(g, teks);
    $("tabelRingkas").append(baris);
  });
  document.querySelectorAll(".tugas-kelas .gbr-mini").forEach(function (s) { s.append(BD.gambarBentuk(s.getAttribute("data-bentuk"), { skala: 0.86 })); });

  // =============== DI SEKITARKU ===============
  // Gambar benda di kotak 100 x 100. garis = bangun yang sama letaknya dengan bentuk benda.
  function papanCatur() {
    var s = '<rect x="14" y="14" width="72" height="72" fill="#f8f0e3"/>';
    for (var r = 0; r < 4; r++) for (var k = 0; k < 4; k++) if ((r + k) % 2) s += '<rect x="' + (14 + k * 18) + '" y="' + (14 + r * 18) + '" width="18" height="18" fill="#5c3d2e"/>';
    return s + '<rect x="14" y="14" width="72" height="72" fill="none" stroke="#5c3d2e" stroke-width="3"/>';
  }
  var SEKITAR = [
    { nama: "jendela", bentuk: "panjang", garis: { j: "panjang", x: 26, y: 8, w: 48, h: 84 },
      svg: '<rect x="26" y="8" width="48" height="84" fill="#a5d8ff" stroke="#8d5524" stroke-width="5"/><path d="M50 8v84M26 50h48" stroke="#8d5524" stroke-width="4"/><path d="M32 15h9l-9 13z" fill="#fff" opacity=".8"/><rect x="20" y="90" width="60" height="6" rx="2" fill="#8d5524"/>' },
    { nama: "jam dinding", bentuk: "lingkaran", garis: { j: "lingkaran", cx: 50, cy: 50, r: 40 },
      svg: '<circle cx="50" cy="50" r="40" fill="#fff" stroke="#e8590c" stroke-width="6"/><path d="M50 17v7M50 76v7M17 50h7M76 50h7" stroke="#12323a" stroke-width="3" stroke-linecap="round"/><path d="M50 50V29M50 50l14 8" stroke="#12323a" stroke-width="4" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#12323a"/>' },
    { nama: "roti lapis", bentuk: "segitiga", garis: { j: "segitiga", p: [[12, 84], [88, 84], [50, 16]] },
      svg: '<polygon points="12,84 88,84 50,16" fill="#d9963b" stroke="#a5651f" stroke-width="3" stroke-linejoin="round"/><polygon points="22,78 78,78 50,30" fill="#ffe8a3"/><path d="M27 72l6-4 6 4 6-4 6 4 6-4 6 4 6-4 6 4" stroke="#40c057" stroke-width="4" fill="none" stroke-linejoin="round"/><path d="M37 62h26" stroke="#fa5252" stroke-width="4" stroke-linecap="round"/>' },
    { nama: "ubin", bentuk: "persegi", garis: { j: "persegi", x: 14, y: 14, w: 72, h: 72 },
      svg: '<rect x="14" y="14" width="72" height="72" fill="#fff4e6" stroke="#d9480f" stroke-width="3"/><polygon points="50,24 76,50 50,76 24,50" fill="#ffa94d"/><circle cx="50" cy="50" r="8" fill="#fff4e6"/><path d="M14 26a12 12 0 0 0 12-12M74 14a12 12 0 0 0 12 12M86 74a12 12 0 0 0-12 12M26 86a12 12 0 0 0-12-12" fill="none" stroke="#d9480f" stroke-width="3"/>' },
    { nama: "papan tulis", bentuk: "panjang", garis: { j: "panjang", x: 8, y: 20, w: 84, h: 52 },
      svg: '<rect x="8" y="20" width="84" height="52" fill="#2f9e44" stroke="#8d5524" stroke-width="5"/><path d="M18 36h22M18 47h32M60 38l8 8m0-8l-8 8" stroke="#fff" stroke-width="3" stroke-linecap="round"/><rect x="20" y="72" width="60" height="5" fill="#8d5524"/>' },
    { nama: "roda", bentuk: "lingkaran", garis: { j: "lingkaran", cx: 50, cy: 50, r: 40 },
      svg: '<circle cx="50" cy="50" r="40" fill="#343a40"/><circle cx="50" cy="50" r="28" fill="#dee2e6" stroke="#868e96" stroke-width="3"/><path d="M50 22v56M22 50h56M30 30l40 40M70 30l-40 40" stroke="#868e96" stroke-width="2.5"/><circle cx="50" cy="50" r="6" fill="#495057"/>' },
    { nama: "penggaris segitiga", bentuk: "segitiga", garis: { j: "segitiga", p: [[16, 12], [16, 88], [88, 88]] },
      svg: '<polygon points="16,12 16,88 88,88" fill="#ffe066" stroke="#f59f00" stroke-width="3" stroke-linejoin="round"/><polygon points="28,46 28,77 57,77" fill="#fff" stroke="#f59f00" stroke-width="2" stroke-linejoin="round"/><path d="M16 22h6M16 32h4M16 42h6M16 52h4M16 62h6M16 72h4" stroke="#12323a" stroke-width="2"/>' },
    { nama: "papan catur", bentuk: "persegi", garis: { j: "persegi", x: 14, y: 14, w: 72, h: 72 }, svg: papanCatur() }
  ];

  var kartuSekitar = [];
  SEKITAR.forEach(function (b) {
    var kartu = el("button", "kartu-sekitar");
    kartu.type = "button";
    kartu.setAttribute("aria-pressed", "false");
    kartu.setAttribute("aria-label", BD.kapital(b.nama));
    var s = BD.svg("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", focusable: "false" });
    s.setAttribute("class", "gbr-sekitar");
    s.innerHTML = b.svg;
    var garis = BD.elSpek(b.garis);
    garis.setAttribute("class", "garis-bentuk");
    garis.setAttribute("pathLength", "100");
    s.append(garis);
    var lab = el("span", "label-sekitar");
    var mini = el("span", "gbr-mini");
    mini.append(BD.gambarBentuk(b.bentuk, { skala: 0.8 }));
    lab.append(mini, document.createTextNode(BD.BENTUK[b.bentuk].nama));
    kartu.append(s, el("span", "nama", BD.kapital(b.nama)), lab);
    kartu.addEventListener("click", function () {
      var buka = !kartu.classList.contains("terbuka");
      kartu.classList.toggle("terbuka", buka);
      kartu.setAttribute("aria-pressed", String(buka));
      if (!buka) { GK.bunyi.ambil(); return; }
      var kalimat = BD.kapital(b.nama) + " berbentuk " + BD.BENTUK[b.bentuk].nama + ".";
      $("jawabBenda").textContent = kalimat;
      GK.bunyi.taruh();
      GK.bicara(kalimat);
    });
    kartuSekitar.push(kartu);
  });
  GK.kocok(kartuSekitar).forEach(function (k) { $("bendaGrid").append(k); });
  $("tutupBenda").addEventListener("click", function () {
    kartuSekitar.forEach(function (k) { k.classList.remove("terbuka"); k.setAttribute("aria-pressed", "false"); });
    $("jawabBenda").textContent = "";
    GK.bunyi.klik();
  });

  // =============== SUSUN GAMBAR ===============
  var GAMBAR = [
    { nama: "rumah", ikon: "🏠", bangun: [
      { j: "lingkaran", cx: 274, cy: 46, r: 24 },
      { j: "segitiga", p: [[78, 100], [160, 34], [242, 100]] },
      { j: "persegi", x: 100, y: 100, w: 120, h: 120 },
      { j: "persegi", x: 114, y: 122, w: 38, h: 38 },
      { j: "panjang", x: 172, y: 160, w: 32, h: 60 }
    ] },
    { nama: "pohon", ikon: "🌲", bangun: [
      { j: "lingkaran", cx: 56, cy: 50, r: 24 },
      { j: "panjang", x: 146, y: 150, w: 28, h: 70 },
      { j: "segitiga", p: [[160, 64], [238, 152], [82, 152]] },
      { j: "segitiga", p: [[160, 14], [218, 90], [102, 90]] }
    ] },
    { nama: "mobil", ikon: "🚗", bangun: [
      { j: "panjang", x: 96, y: 58, w: 128, h: 56 },
      { j: "panjang", x: 36, y: 112, w: 248, h: 62 },
      { j: "persegi", x: 110, y: 68, w: 40, h: 40 },
      { j: "persegi", x: 170, y: 68, w: 40, h: 40 },
      { j: "lingkaran", cx: 96, cy: 178, r: 28 },
      { j: "lingkaran", cx: 224, cy: 178, r: 28 }
    ] },
    { nama: "roket", ikon: "🚀", bangun: [
      { j: "segitiga", p: [[140, 186], [180, 186], [160, 230]] },
      { j: "segitiga", p: [[130, 132], [130, 186], [94, 186]] },
      { j: "segitiga", p: [[190, 132], [190, 186], [226, 186]] },
      { j: "panjang", x: 130, y: 66, w: 60, h: 120 },
      { j: "segitiga", p: [[130, 66], [160, 14], [190, 66]] },
      { j: "lingkaran", cx: 160, cy: 108, r: 17 }
    ] }
  ];
  var susun = { gambar: null, slot: [], selesai: false };
  var papan = $("papanSusun"), baki = $("baki"), umpanSusun = $("umpanSusun");

  GAMBAR.forEach(function (g, i) {
    var lab = el("label");
    var inp = el("input");
    inp.type = "radio"; inp.name = "gambar"; inp.value = String(i);
    if (i === 0) inp.checked = true;
    inp.addEventListener("change", function () { mulaiSusun(i); GK.bunyi.klik(); });
    lab.append(inp, el("span", null, g.ikon + " " + BD.kapital(g.nama)));
    $("pilihGambar").append(lab);
  });

  function mulaiSusun(i) {
    var g = GAMBAR[i];
    susun.gambar = g;
    susun.selesai = false;
    susun.slot = [];
    umpanSusun.hidden = true;
    papan.innerHTML = "";
    var s = BD.svg("svg", { viewBox: "0 0 320 240", role: "img", "aria-label": "Gambar " + g.nama + " yang belum jadi" });
    s.setAttribute("class", "susun-svg");
    s.append(BD.svg("path", { d: "M8 222h304", "class": "garis-tanah" }));
    g.bangun.forEach(function (b, n) {
      var e = BD.elSpek(b);
      e.setAttribute("class", "slot-susun");
      e.setAttribute("data-i", n);
      e.setAttribute("data-j", b.j);
      s.append(e);
      susun.slot.push(e);
    });
    papan.append(s);

    baki.innerHTML = "";
    GK.kocok(g.bangun.map(function (b) { return b.j; })).forEach(function (j) {
      var k = el("button", "kepingan");
      k.type = "button";
      k.setAttribute("data-j", j);
      k.setAttribute("aria-label", BD.BENTUK[j].nama);
      k.append(BD.gambarBentuk(j, { skala: 0.84 }), el("span", "nama", BD.BENTUK[j].nama));
      GK.seret(k, {
        sasaran: ".slot-susun",
        boleh: function () { return !susun.selesai; },
        ketuk: function () {
          var kosong = susun.slot.filter(function (sl) { return !sl.classList.contains("terisi") && sl.getAttribute("data-j") === j; });
          if (kosong.length) pasang(k, kosong[0]);
        },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanSusun"), "Taruh bangunnya di atas gambar ya.", null); return; }
          if (tujuan.classList.contains("terisi")) { GK.pesan($("pesanSusun"), "Tempat itu sudah terisi. Cari tempat lain.", null); return; }
          if (tujuan.getAttribute("data-j") !== j) {
            GK.pesan($("pesanSusun"), "Belum cocok. Ini " + BD.BENTUK[j].nama + ". Cari tempat yang bentuknya sama.", null);
            GK.getar(papan);
            return;
          }
          pasang(k, tujuan);
        }
      });
      baki.append(k);
    });
  }

  function pasang(kepingan, slot) {
    kepingan.remove();
    slot.classList.add("terisi", "pasang");
    setTimeout(function () { slot.classList.remove("pasang"); }, 500);
    GK.bunyi.taruh();
    GK.bicara(BD.BENTUK[slot.getAttribute("data-j")].nama, 20);
    if (susun.slot.every(function (sl) { return sl.classList.contains("terisi"); })) {
      susun.selesai = true;
      var ringkas = BD.ringkasJenis(BD.hitungJenis(susun.gambar.bangun));
      umpanSusun.hidden = false;
      umpanSusun.className = "gk-umpan gk-oke";
      umpanSusun.textContent = "🎉 " + BD.kapital(susun.gambar.nama) + " selesai! Gambar ini dari " + ringkas + ".";
      setTimeout(function () {
        GK.bunyi.benar();
        GK.kembangApi();
        GK.bicara("Hebat! " + BD.kapital(susun.gambar.nama) + " selesai. Gambar ini dari " + ringkas + ".", 600);
      }, 250);
    }
  }
  $("ulangSusun").addEventListener("click", function () {
    var c = document.querySelector('input[name="gambar"]:checked');
    mulaiSusun(c ? Number(c.value) : 0);
    GK.bunyi.klik();
  });

  // ---------- Mulai ----------
  pilihBangun("persegi", false);
  mulaiSusun(0);
  try {
    var simpan = localStorage.getItem("bd-tab");
    var t = simpan && document.getElementById(simpan);
    if (t && tabs.indexOf(t) >= 0) bukaTab(t);
  } catch (e) { /* abaikan */ }

  // Untuk uji otomatis
  window.__belajar = { kenali: kenali, pilihBangun: pilihBangun, hitung: hitung, susun: susun, mulaiSusun: mulaiSusun, bukaTab: bukaTab };
})();
