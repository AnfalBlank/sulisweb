// Data dan alat bersama untuk modul Mengenal Bangun Datar (halaman belajar dan game).
// Aturan guru: benda matematika konkret memakai SATU warna. Semua bangun diberi warna yang sama,
// jadi murid mengenali dari bentuknya, bukan dari warnanya. Yang berubah hanya ukuran dan putaran.
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";

  // kode = kode kolom di game (A persegi, B persegi panjang, C segitiga, D lingkaran)
  var BENTUK = {
    persegi:   { nama: "persegi", kode: "A", sisi: 4, sudut: 4, ciri: "Persegi punya 4 sisi yang sama panjang dan 4 sudut." },
    panjang:   { nama: "persegi panjang", kode: "B", sisi: 4, sudut: 4, ciri: "Persegi panjang punya 4 sisi dan 4 sudut. Sisi yang berhadapan sama panjang." },
    segitiga:  { nama: "segitiga", kode: "C", sisi: 3, sudut: 3, ciri: "Segitiga punya 3 sisi dan 3 sudut." },
    lingkaran: { nama: "lingkaran", kode: "D", sisi: 0, sudut: 0, ciri: "Lingkaran bentuknya bulat. Pinggirnya melengkung dan tidak punya sudut." }
  };
  var URUT = ["persegi", "panjang", "segitiga", "lingkaran"];

  // Titik sudut di kotak 100 x 100 (pusat 50, 50)
  var SEGITIGA = [
    [[50, 16], [88, 80], [12, 80]],   // sama sisi
    [[20, 18], [20, 82], [84, 82]],   // siku-siku
    [[50, 10], [76, 88], [24, 88]],   // tinggi
    [[10, 74], [90, 74], [36, 26]]    // landai
  ];
  function titik(jenis, varian) {
    if (jenis === "persegi") return [[22, 22], [78, 22], [78, 78], [22, 78]];
    if (jenis === "panjang") return [[8, 31], [92, 31], [92, 69], [8, 69]];
    if (jenis === "segitiga") return SEGITIGA[(varian || 0) % SEGITIGA.length];
    return [];
  }

  function kapital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  function svg(tag, attr) {
    var e = document.createElementNS(NS, tag);
    if (attr) Object.keys(attr).forEach(function (k) { e.setAttribute(k, attr[k]); });
    return e;
  }

  // Elemen bangun (tanpa <svg>) di kotak 100 x 100
  function bangunEl(jenis, varian, kelas) {
    var e;
    if (jenis === "lingkaran") e = svg("circle", { cx: 50, cy: 50, r: 38 });
    else e = svg("polygon", { points: titik(jenis, varian).map(function (p) { return p.join(","); }).join(" ") });
    e.setAttribute("class", kelas || "bentuk-isi");
    return e;
  }

  // Gambar satu bangun. opsi: { skala 0.5..0.95, putar (derajat), varian (segitiga), kelas }
  function gambarBentuk(jenis, opsi) {
    opsi = opsi || {};
    var s = svg("svg", { viewBox: "0 0 100 100", "aria-hidden": "true", focusable: "false" });
    s.setAttribute("class", "bentuk-svg" + (opsi.kelas ? " " + opsi.kelas : ""));
    var g = svg("g", { transform: "rotate(" + (opsi.putar || 0) + " 50 50) translate(50 50) scale(" + (opsi.skala || 0.9) + ") translate(-50 -50)" });
    var b = bangunEl(jenis, opsi.varian);
    b.setAttribute("vector-effect", "non-scaling-stroke");
    g.appendChild(b);
    s.appendChild(g);
    return s;
  }

  // Gambar dari daftar bangun (untuk susun gambar dan game level 3).
  // Bangun: { j: "persegi"|"panjang", x, y, w, h } · { j: "segitiga", p: [[x,y],..] } · { j: "lingkaran", cx, cy, r }
  function elSpek(b) {
    var e;
    if (b.j === "lingkaran") e = svg("circle", { cx: b.cx, cy: b.cy, r: b.r });
    else if (b.j === "segitiga") e = svg("polygon", { points: b.p.map(function (p) { return p.join(","); }).join(" ") });
    else e = svg("rect", { x: b.x, y: b.y, width: b.w, height: b.h });
    return e;
  }

  // Hitung banyak tiap jenis
  function hitungJenis(daftar) {
    var n = { persegi: 0, panjang: 0, segitiga: 0, lingkaran: 0 };
    daftar.forEach(function (b) { n[b.j]++; });
    return n;
  }

  function daftarKata(arr) {
    if (arr.length === 1) return arr[0];
    return arr.slice(0, -1).join(", ") + ", dan " + arr[arr.length - 1];
  }

  // "1 persegi, 2 segitiga, dan 1 lingkaran"
  function ringkasJenis(n) {
    var bag = [];
    URUT.forEach(function (j) { if (n[j]) bag.push(n[j] + " " + BENTUK[j].nama); });
    return daftarKata(bag);
  }

  window.BD = {
    NS: NS,
    BENTUK: BENTUK,
    URUT: URUT,
    SEGITIGA: SEGITIGA,
    titik: titik,
    kapital: kapital,
    svg: svg,
    bangunEl: bangunEl,
    gambarBentuk: gambarBentuk,
    elSpek: elSpek,
    hitungJenis: hitungJenis,
    daftarKata: daftarKata,
    ringkasJenis: ringkasJenis
  };
})();
