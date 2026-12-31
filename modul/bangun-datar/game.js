// Game Bangun Datar, 3 level:
// 1 Kelompokkan: seret bangun ke kotak A persegi, B persegi panjang, C segitiga, D lingkaran.
// 2 Sisi dan sudut: A nama bangun (pilih), B banyak sisi, C banyak sudut (ketik).
// 3 Gambar bangun: hitung bangun pada gambar. A persegi, B persegi panjang, C segitiga, D lingkaran.
// Semua bangun satu warna (aturan guru); yang berubah hanya ukuran dan putaran.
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
  function pilihAcak(arr) { return arr[GK.acak(0, arr.length - 1)]; }

  var state = { level: "kelompok", nomor: 1, skor: 0, sudahBenar: false };
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut");

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });
  document.querySelectorAll(".gbr-mini[data-bentuk]").forEach(function (s) {
    s.append(BD.gambarBentuk(s.getAttribute("data-bentuk"), { skala: 0.86 }));
  });

  // Putaran acak yang tetap mudah dikenali murid kelas 1–2
  function putarAcak(j) {
    if (j === "segitiga") return GK.acak(0, 359);
    if (j === "lingkaran") return 0;
    var miring = GK.acak(-25, 25);
    return j === "panjang" && Math.random() < 0.4 ? 90 + miring : miring;
  }
  function opsiAcak(j, min, maks) {
    return { skala: (GK.acak(min * 100, maks * 100) / 100), putar: putarAcak(j), varian: GK.acak(0, BD.SEGITIGA.length - 1) };
  }

  // =============== LEVEL 1: KELOMPOKKAN ===============
  var KOTAK = {};
  var kel = { bentuk: [], terpilih: null };
  var bank = $("bankBentuk");

  BD.URUT.forEach(function (j) {
    var info = BD.BENTUK[j];
    var k = el("div", "kotak-bangun");
    k.id = "kotak" + info.kode;
    k.setAttribute("data-kotak", info.kode);
    k.setAttribute("data-j", j);
    k.setAttribute("role", "button");
    k.tabIndex = 0;
    k.setAttribute("aria-label", "Kotak " + info.kode + ", " + info.nama);
    var kepala = el("p", "kepala-kotak");
    var mini = el("span", "gbr-mini");
    mini.append(BD.gambarBentuk(j, { skala: 0.86 }));
    kepala.append(el("span", "gk-kode", info.kode), mini, el("span", null, BD.kapital(info.nama)));
    k.append(kepala, el("div", "isi-kotak"));
    function pilih(e) {
      if (state.sudahBenar || !kel.terpilih) return;
      if (e.target.closest(".kartu-bentuk")) return;
      taruhBentuk(kel.terpilih, k);
    }
    k.addEventListener("click", pilih);
    k.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pilih(e); } });
    KOTAK[info.kode] = k;
    $("empatKotak").append(k);
  });

  function soalKelompok() {
    var jenis = BD.URUT.slice();
    for (var i = 0; i < 4; i++) jenis.push(pilihAcak(BD.URUT));
    kel.bentuk = GK.kocok(jenis);
    kel.terpilih = null;
    bank.innerHTML = "";
    Object.keys(KOTAK).forEach(function (k) { KOTAK[k].querySelector(".isi-kotak").innerHTML = ""; });
    kel.bentuk.forEach(function (j, n) {
      var kartu = el("button", "kartu-bentuk");
      kartu.type = "button";
      kartu.setAttribute("data-j", j);
      kartu.setAttribute("aria-label", "Bangun ke-" + (n + 1));
      kartu.append(BD.gambarBentuk(j, opsiAcak(j, 0.5, 0.92)));
      GK.seret(kartu, {
        sasaran: ".kotak-bangun, .bank",
        boleh: function () { return !state.sudahBenar; },
        ketuk: function () { ketukBentuk(kartu); },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanKelompok"), "Taruh bangunnya di kotak A, B, C, atau D ya.", null); return; }
          taruhBentuk(kartu, tujuan);
        }
      });
      bank.append(kartu);
    });
  }

  function taruhBentuk(kartu, tujuan) {
    kartu.classList.remove("terpilih", "salah-kotak");
    kel.terpilih = null;
    var wadah = tujuan.classList.contains("bank") ? bank : tujuan.querySelector(".isi-kotak");
    if (kartu.parentNode === wadah) return;
    wadah.append(kartu);
    Object.keys(KOTAK).forEach(function (k) { KOTAK[k].classList.remove("gk-salah", "gk-benar"); });
    if (wadah === bank) GK.bunyi.ambil();
    else { GK.bunyi.taruh(); GK.bicara(BD.BENTUK[tujuan.getAttribute("data-j")].nama, 20); }
    GK.animasi(kartu, [{ transform: "scale(.7)" }, { transform: "scale(1.08)" }, { transform: "scale(1)" }], { duration: 260 });
  }

  function ketukBentuk(kartu) {
    if (state.sudahBenar) return;
    if (kartu.parentNode !== bank) { taruhBentuk(kartu, bank); return; }
    var sudah = kel.terpilih === kartu;
    bank.querySelectorAll(".kartu-bentuk").forEach(function (x) { x.classList.remove("terpilih"); });
    kel.terpilih = sudah ? null : kartu;
    if (!sudah) { kartu.classList.add("terpilih"); GK.bunyi.klik(); }
  }

  function cekKelompok() {
    var hasil = {}, nama = {};
    BD.URUT.forEach(function (j) {
      var kode = BD.BENTUK[j].kode, isi = KOTAK[kode].querySelectorAll(".kartu-bentuk");
      var semua = kel.bentuk.filter(function (x) { return x === j; }).length;
      hasil[kode] = isi.length === semua && Array.prototype.every.call(isi, function (k) { return k.getAttribute("data-j") === j; });
      nama[kode] = "kotak " + BD.BENTUK[j].nama;
    });
    document.querySelectorAll(".kotak-bangun .kartu-bentuk").forEach(function (k) {
      k.classList.toggle("salah-kotak", k.getAttribute("data-j") !== k.closest(".kotak-bangun").getAttribute("data-j"));
    });
    var n = {};
    BD.URUT.forEach(function (j) { n[j] = kel.bentuk.filter(function (x) { return x === j; }).length; });
    var ringkas = BD.ringkasJenis(n);
    return GK.nilai({
      hasil: hasil, el: KOTAK, nama: nama, umpan: umpan,
      pesanBenar: "🎉 Benar! Ada " + ringkas + ".",
      ucapBenar: "Hebat! Ada " + ringkas + ".",
      pesanSalah: bank.children.length ? "Masih ada bangun yang belum ditaruh. Yang belum tepat: " : null
    });
  }

  // =============== LEVEL 2: SISI DAN SUDUT ===============
  var hit = { jenis: "persegi", opsi: null, pilih: null, tanda: 0 };
  var inSisi = $("inSisi"), inSudut = $("inSudut"), pilihNama = $("pilihNama");
  GK.isianAngka([inSisi, inSudut], cek);

  BD.URUT.forEach(function (j) {
    var c = el("button", "chip chip-nama");
    c.type = "button";
    c.setAttribute("role", "radio");
    c.setAttribute("aria-checked", "false");
    c.setAttribute("data-j", j);
    var mini = el("span", "gbr-mini");
    mini.append(BD.gambarBentuk(j, { skala: 0.86 }));
    c.append(mini, el("span", null, BD.kapital(BD.BENTUK[j].nama)));
    c.addEventListener("click", function () { pilihNamaBangun(j); });
    pilihNama.append(c);
  });

  function pilihNamaBangun(j) {
    if (state.sudahBenar) return;
    hit.pilih = j;
    pilihNama.classList.remove("gk-salah", "gk-benar");
    pilihNama.querySelectorAll(".chip-nama").forEach(function (x) { x.setAttribute("aria-checked", String(x.getAttribute("data-j") === j)); });
    GK.bunyi.taruh();
    GK.bicara(BD.BENTUK[j].nama, 20);
  }

  function soalHitung() {
    var j = pilihAcak(["persegi", "panjang", "segitiga", "segitiga", "persegi", "panjang"]);
    if (j === hit.jenis && Math.random() < 0.6) j = pilihAcak(["persegi", "panjang", "segitiga"].filter(function (x) { return x !== hit.jenis; }));
    hit.jenis = j;
    hit.opsi = opsiAcak(j, 0.62, 0.92);
    hit.pilih = null;
    hit.tanda = 0;
    var wadah = $("gambarHitung");
    wadah.innerHTML = "";
    var s = BD.gambarBentuk(j, hit.opsi);
    s.setAttribute("class", "bentuk-svg bentuk-soal");
    s.setAttribute("role", "button");
    s.setAttribute("tabindex", "0");
    s.setAttribute("aria-hidden", "false");
    s.setAttribute("aria-label", "Ketuk untuk menandai sisi");
    s.addEventListener("click", tandaiSisi);
    s.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); tandaiSisi(); } });
    wadah.append(s);
    GK.animasi(s, [{ transform: "scale(.5) rotate(-20deg)", opacity: 0 }, { transform: "scale(1) rotate(0)", opacity: 1 }], { duration: 420, easing: "cubic-bezier(.34,1.45,.64,1)" });
    pilihNama.querySelectorAll(".chip-nama").forEach(function (x) { x.setAttribute("aria-checked", "false"); });
    inSisi.value = ""; inSudut.value = "";
  }

  // Ketuk bangun: satu sisi disorot setiap ketukan (tanpa angka, murid yang menghitung)
  function tandaiSisi() {
    var s = $("gambarHitung").querySelector("svg"), g = s && s.querySelector("g");
    if (!g) return;
    var t = BD.titik(hit.jenis, hit.opsi.varian);
    if (hit.tanda >= t.length) {
      g.querySelectorAll(".tanda-sisi").forEach(function (x) { x.remove(); });
      hit.tanda = 0;
      GK.bunyi.ambil();
      return;
    }
    var a = t[hit.tanda], b = t[(hit.tanda + 1) % t.length];
    var garis = BD.svg("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], pathLength: 100, "class": "tanda-sisi sorot-garis" });
    g.append(garis);
    GK.bunyi.nada(520 + hit.tanda * 90, 0, 0.14, 0.2);
    hit.tanda++;
  }

  function cekHitung() {
    var info = BD.BENTUK[hit.jenis];
    var hasil = {
      A: hit.pilih === hit.jenis,
      B: inSisi.value !== "" && Number(inSisi.value) === info.sisi,
      C: inSudut.value !== "" && Number(inSudut.value) === info.sudut
    };
    var kalimat = BD.kapital(info.nama) + " punya " + info.sisi + " sisi dan " + info.sudut + " sudut.";
    return GK.nilai({
      hasil: hasil,
      el: { A: pilihNama, B: inSisi.closest(".gk-isian"), C: inSudut.closest(".gk-isian") },
      nama: { A: "nama bangun", B: "banyak sisi", C: "banyak sudut" },
      umpan: umpan,
      pesanBenar: "🎉 Benar! " + kalimat,
      ucapBenar: "Hebat! " + BD.kapital(info.nama) + " punya " + GK.terbilang(info.sisi) + " sisi dan " + GK.terbilang(info.sudut) + " sudut."
    });
  }

  // =============== LEVEL 3: GAMBAR BANGUN ===============
  // Setiap gambar dibuat dengan bagian acak, jadi jumlah bangunnya berubah-ubah.
  function ya() { return Math.random() < 0.5; }
  var GAMBAR = [
    { nama: "rumah", buat: function () {
      var b = [];
      if (ya()) b.push({ j: "lingkaran", cx: 274, cy: 46, r: 22 });
      b.push({ j: "segitiga", p: [[78, 100], [160, 34], [242, 100]] });
      b.push({ j: "persegi", x: 100, y: 100, w: 120, h: 120 });
      b.push({ j: "persegi", x: 114, y: 114, w: 36, h: 36 });
      if (ya()) b.push({ j: "persegi", x: 114, y: 164, w: 36, h: 36 });
      b.push({ j: "panjang", x: 172, y: 158, w: 32, h: 62 });
      if (ya()) { b.push({ j: "panjang", x: 42, y: 168, w: 16, h: 52 }); b.push({ j: "segitiga", p: [[20, 170], [50, 106], [80, 170]] }); }
      if (ya()) { b.push({ j: "panjang", x: 268, y: 168, w: 16, h: 52 }); b.push({ j: "segitiga", p: [[246, 170], [276, 106], [306, 170]] }); }
      return b;
    } },
    { nama: "kereta", buat: function () {
      var b = [];
      var gerbong = GK.acak(1, 2);
      if (gerbong === 1 || ya()) b.push({ j: "lingkaran", cx: 282, cy: 42, r: 20 });
      var asap = GK.acak(0, 2);
      if (asap > 0) b.push({ j: "lingkaran", cx: 109, cy: 98, r: 9 });
      if (asap > 1) b.push({ j: "lingkaran", cx: 126, cy: 76, r: 12 });
      b.push({ j: "persegi", x: 20, y: 92, w: 56, h: 56 });
      b.push({ j: "persegi", x: 34, y: 106, w: 28, h: 28 });
      b.push({ j: "panjang", x: 100, y: 112, w: 18, h: 36 });
      b.push({ j: "panjang", x: 20, y: 148, w: 112, h: 42 });
      b.push({ j: "lingkaran", cx: 46, cy: 204, r: 14 });
      b.push({ j: "lingkaran", cx: 106, cy: 204, r: 14 });
      for (var k = 0; k < gerbong; k++) {
        var x0 = 142 + k * 90;
        b.push({ j: "panjang", x: x0, y: 140, w: 80, h: 50 });
        b.push({ j: "persegi", x: x0 + 12, y: 152, w: 22, h: 22 });
        b.push({ j: "persegi", x: x0 + 46, y: 152, w: 22, h: 22 });
        b.push({ j: "lingkaran", cx: x0 + 20, cy: 204, r: 14 });
        b.push({ j: "lingkaran", cx: x0 + 60, cy: 204, r: 14 });
      }
      return b;
    } },
    { nama: "robot", buat: function () {
      var b = [];
      if (ya()) b.push({ j: "segitiga", p: [[146, 30], [174, 30], [160, 8]] });
      b.push({ j: "persegi", x: 120, y: 30, w: 80, h: 80 });
      if (ya()) {
        b.push({ j: "lingkaran", cx: 142, cy: 62, r: 10 }); b.push({ j: "lingkaran", cx: 178, cy: 62, r: 10 });
      } else {
        b.push({ j: "persegi", x: 132, y: 52, w: 20, h: 20 }); b.push({ j: "persegi", x: 168, y: 52, w: 20, h: 20 });
      }
      b.push({ j: "panjang", x: 140, y: 86, w: 40, h: 12 });
      b.push({ j: "panjang", x: 105, y: 112, w: 110, h: 62 });
      var tombol = GK.acak(1, 3);
      for (var i = 0; i < tombol; i++) b.push({ j: "lingkaran", cx: 160 + (i - (tombol - 1) / 2) * 24, cy: 143, r: 8 });
      b.push({ j: "panjang", x: 65, y: 116, w: 40, h: 16 });
      b.push({ j: "panjang", x: 215, y: 116, w: 40, h: 16 });
      if (ya()) { b.push({ j: "lingkaran", cx: 57, cy: 124, r: 10 }); b.push({ j: "lingkaran", cx: 263, cy: 124, r: 10 }); }
      b.push({ j: "panjang", x: 128, y: 174, w: 18, h: 46 });
      b.push({ j: "panjang", x: 174, y: 174, w: 18, h: 46 });
      return b;
    } },
    { nama: "roket", buat: function () {
      var b = [];
      if (ya()) b.push({ j: "lingkaran", cx: 52, cy: 56, r: 28 });
      if (ya()) b.push({ j: "lingkaran", cx: 268, cy: 150, r: 14 });
      if (ya()) b.push({ j: "segitiga", p: [[140, 186], [180, 186], [160, 228]] });
      b.push({ j: "segitiga", p: [[130, 132], [130, 186], [94, 186]] });
      b.push({ j: "segitiga", p: [[190, 132], [190, 186], [226, 186]] });
      b.push({ j: "panjang", x: 130, y: 66, w: 60, h: 120 });
      b.push({ j: "segitiga", p: [[130, 66], [160, 14], [190, 66]] });
      var jendela = GK.acak(1, 2);
      b.push({ j: "lingkaran", cx: 160, cy: 98, r: 15 });
      if (jendela > 1) b.push({ j: "lingkaran", cx: 160, cy: 144, r: 15 });
      else b.push({ j: "persegi", x: 146, y: 130, w: 28, h: 28 });
      return b;
    } },
    { nama: "perahu", buat: function () {
      var b = [];
      if (ya()) b.push({ j: "lingkaran", cx: 276, cy: 48, r: 22 });
      b.push({ j: "segitiga", p: [[164, 30], [194, 40], [164, 50]] });
      b.push({ j: "panjang", x: 156, y: 30, w: 8, h: 130 });
      b.push({ j: "segitiga", p: [[164, 60], [164, 150], [238, 150]] });
      if (ya()) b.push({ j: "segitiga", p: [[156, 74], [156, 150], [98, 150]] });
      b.push({ j: "panjang", x: 66, y: 160, w: 188, h: 38 });
      var lubang = GK.acak(1, 3);
      for (var i = 0; i < lubang; i++) b.push({ j: "lingkaran", cx: 160 + (i - (lubang - 1) / 2) * 34, cy: 179, r: 8 });
      return b;
    } },
    { nama: "mobil", buat: function () {
      var b = [];
      if (ya()) b.push({ j: "lingkaran", cx: 44, cy: 44, r: 22 });
      b.push({ j: "panjang", x: 96, y: 58, w: 128, h: 56 });
      b.push({ j: "panjang", x: 36, y: 112, w: 248, h: 62 });
      b.push({ j: "persegi", x: 110, y: 66, w: 40, h: 40 });
      b.push({ j: "persegi", x: 170, y: 66, w: 40, h: 40 });
      if (ya()) b.push({ j: "lingkaran", cx: 268, cy: 130, r: 8 });
      if (ya()) b.push({ j: "segitiga", p: [[48, 124], [48, 150], [70, 137]] });
      b.push({ j: "lingkaran", cx: 96, cy: 178, r: 28 });
      b.push({ j: "lingkaran", cx: 224, cy: 178, r: 28 });
      return b;
    } }
  ];
  var gam = { nama: "", bangun: [], jumlah: null, urut: GK.kocok(GAMBAR.slice()), pos: -1 };
  var isianGambar = {};
  document.querySelectorAll("#isianGambar .baris-hitung").forEach(function (lab) { isianGambar[lab.getAttribute("data-j")] = lab.querySelector("input"); });
  GK.isianAngka(BD.URUT.map(function (j) { return isianGambar[j]; }), cek);

  function soalGambar() {
    gam.pos = (gam.pos + 1) % gam.urut.length;
    var g = gam.urut[gam.pos];
    gam.nama = g.nama;
    gam.bangun = g.buat();
    gam.jumlah = BD.hitungJenis(gam.bangun);
    $("namaGambar").textContent = g.nama;
    var papan = $("papanGambar");
    papan.innerHTML = "";
    var s = BD.svg("svg", { viewBox: "0 0 320 240", role: "img", "aria-label": "Gambar " + g.nama + " dari bangun datar" });
    s.setAttribute("class", "gambar-l3");
    s.append(BD.svg("path", { d: "M8 222h304", "class": "garis-tanah" }));
    gam.bangun.forEach(function (b) {
      var e = BD.elSpek(b);
      e.setAttribute("class", "bentuk-isi bangun-l3");
      e.setAttribute("data-j", b.j);
      e.addEventListener("click", function () {
        if (state.sudahBenar) return;
        e.classList.toggle("ditandai");
        if (e.classList.contains("ditandai")) GK.bunyi.klik(); else GK.bunyi.ambil();
      });
      s.append(e);
    });
    papan.append(s);
    GK.animasi(s, [{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 400, easing: "ease-out" });
    BD.URUT.forEach(function (j) { isianGambar[j].value = ""; });
  }

  function cekGambar() {
    var hasil = {}, elmn = {}, nama = {};
    BD.URUT.forEach(function (j) {
      var kode = BD.BENTUK[j].kode, inp = isianGambar[j];
      hasil[kode] = inp.value !== "" && Number(inp.value) === gam.jumlah[j];
      elmn[kode] = inp.closest(".gk-isian");
      nama[kode] = "banyak " + BD.BENTUK[j].nama;
    });
    var ringkas = BD.ringkasJenis(gam.jumlah);
    var ok = GK.nilai({
      hasil: hasil, el: elmn, nama: nama, umpan: umpan,
      pesanBenar: "🎉 Benar! Gambar " + gam.nama + " ini dari " + ringkas + ".",
      ucapBenar: "Hebat! Gambar " + gam.nama + " ini dari " + ringkas + "."
    });
    if (ok) document.querySelectorAll(".bangun-l3").forEach(function (e) { e.classList.remove("ditandai"); });
    return ok;
  }

  // =============== Bersama ===============
  var SUB = {
    kelompok: "Kelompokkan bangun menurut bentuknya.",
    hitung: "Sebutkan nama bangun, lalu hitung sisi dan sudutnya.",
    gambar: "Hitung bangun datar yang menyusun gambar."
  };

  function soalBaru() {
    GK.diam();
    state.level = GK.levelAktif() || "kelompok";
    state.sudahBenar = false;
    ["kelompok", "hitung", "gambar"].forEach(function (l) { $("lv-" + l).hidden = l !== state.level; });
    $("subJudul").textContent = SUB[state.level];
    document.querySelectorAll(".nomor").forEach(function (n) { n.textContent = state.nomor; });
    GK.hapusTanda(document.querySelector("main"), umpan);
    if (state.level === "kelompok") soalKelompok();
    else if (state.level === "hitung") soalHitung();
    else soalGambar();
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
  }

  function cek() {
    if (state.sudahBenar) return true;
    var ok = state.level === "kelompok" ? cekKelompok() : state.level === "hitung" ? cekHitung() : cekGambar();
    if (!ok) return false;
    state.sudahBenar = true;
    state.skor++;
    $("skor").textContent = state.skor;
    tombolCek.hidden = true;
    tombolLanjut.hidden = false;
    tombolLanjut.focus({ preventScroll: true });
    return true;
  }

  function kosongkan() {
    if (state.sudahBenar) return;
    GK.hapusTanda(document.querySelector("main"), umpan);
    if (state.level === "kelompok") {
      document.querySelectorAll(".kotak-bangun .kartu-bentuk").forEach(function (k) { k.classList.remove("salah-kotak"); bank.append(k); });
    } else if (state.level === "hitung") {
      hit.pilih = null;
      pilihNama.querySelectorAll(".chip-nama").forEach(function (x) { x.setAttribute("aria-checked", "false"); });
      inSisi.value = ""; inSudut.value = "";
      var g = $("gambarHitung").querySelector("g");
      if (g) g.querySelectorAll(".tanda-sisi").forEach(function (x) { x.remove(); });
      hit.tanda = 0;
    } else {
      BD.URUT.forEach(function (j) { isianGambar[j].value = ""; });
      document.querySelectorAll(".bangun-l3").forEach(function (e) { e.classList.remove("ditandai"); });
    }
    GK.bunyi.klik();
  }

  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
  $("ulang").addEventListener("click", kosongkan);

  GK.level("bangun", function () { soalBaru(); });
  soalBaru();

  // Untuk uji otomatis
  window.__game = {
    state: state, cek: cek, soalBaru: soalBaru, kosongkan: kosongkan,
    kel: kel, KOTAK: KOTAK, taruhBentuk: taruhBentuk,
    hit: hit, pilihNamaBangun: pilihNamaBangun, tandaiSisi: tandaiSisi,
    gam: gam, isianGambar: isianGambar
  };
})();
