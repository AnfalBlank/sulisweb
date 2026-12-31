// Data dan alat bersama untuk modul Mengenal Jam (halaman belajar dan game).
// Isinya: jam jarum SVG yang jarumnya bisa diputar (mouse, sentuh, keyboard), cara membaca jam, dan data kegiatan.
(function () {
  "use strict";

  var NS = "http://www.w3.org/2000/svg";
  var tenang = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };
  var GK = function () { return window.GameKit; };

  function mod(a, b) { return ((a % b) + b) % b; }
  function bungkus(d, rentang) { // d dibuat berada di antara -rentang/2 dan rentang/2
    d = mod(d, rentang);
    return d >= rentang / 2 ? d - rentang : d;
  }
  function kapital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // ---------- Cara membaca jam ----------
  // jam: 1..12, menit: 0 atau 30
  function berikut(jam) { return jam % 12 + 1; }
  function dariT(t) { // t = menit sejak pukul 12.00 (0..719)
    t = mod(Math.round(t), 720);
    var j = Math.floor(t / 60);
    return { jam: j === 0 ? 12 : j, menit: t % 60, t: t };
  }
  function keT(jam, menit) { return mod(jam, 12) * 60 + menit; }
  // "pukul 7" atau "pukul setengah 8" (7.30 dibaca setengah 8)
  function teks(jam, menit) {
    if (menit === 30) return "pukul setengah " + berikut(jam);
    return "pukul " + jam;
  }
  // Untuk dibacakan: "pukul tujuh tepat" atau "pukul setengah delapan"
  function ucap(jam, menit) {
    var T = GK().terbilang;
    if (menit === 30) return "pukul setengah " + T(berikut(jam));
    return "pukul " + T(jam) + " tepat";
  }
  function dua(n) { return (n < 10 ? "0" : "") + n; }
  function digital(jam, menit) { return dua(jam) + "." + dua(menit); }
  // Penjelasan posisi jarum
  function posisiJarum(jam, menit) {
    if (menit === 30) return "Jarum panjang di angka 6. Jarum pendek di antara angka " + jam + " dan " + berikut(jam) + ".";
    return "Jarum panjang di angka 12. Jarum pendek di angka " + jam + ".";
  }
  // Waktu dalam sehari (jam24 0..23) -> "pagi", "siang", "sore", "malam"
  function bagianHari(jam24) {
    if (jam24 < 11 && jam24 >= 3) return "pagi";
    if (jam24 < 15 && jam24 >= 11) return "siang";
    if (jam24 < 18 && jam24 >= 15) return "sore";
    return "malam";
  }
  function jam12(jam24) { var j = jam24 % 12; return j === 0 ? 12 : j; }

  // ---------- Jam jarum (SVG) ----------
  function svg(tag, attr, induk) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attr || {}).forEach(function (k) { e.setAttribute(k, attr[k]); });
    if (induk) induk.appendChild(e);
    return e;
  }

  // JAM.buatJam({
  //   mode: "terkait" (jarum pendek ikut bergerak saat jarum panjang diputar, seperti jam asli)
  //       | "bebas"   (kedua jarum diatur sendiri-sendiri; jarum pendek berhenti di angka atau di tengah dua angka),
  //   seret: true/false, boleh: function () { return true }, kelas: "jam-besar",
  //   padaUbah: function (info, sedangSeret) {}, padaLepas: function (info) {}
  // })
  function buatJam(opsi) {
    opsi = opsi || {};
    var bebas = opsi.mode === "bebas";
    var s = svg("svg", { viewBox: "-110 -110 220 220", "class": "jam-svg " + (opsi.kelas || ""), role: "img" });
    svg("circle", { r: 106, "class": "jam-bingkai" }, s);
    svg("circle", { r: 95, "class": "jam-muka" }, s);
    for (var i = 0; i < 60; i++) {
      var besar = i % 5 === 0, a = i * Math.PI / 30;
      var r1 = besar ? 84 : 88, r2 = 92;
      svg("line", {
        x1: (Math.sin(a) * r1).toFixed(2), y1: (-Math.cos(a) * r1).toFixed(2),
        x2: (Math.sin(a) * r2).toFixed(2), y2: (-Math.cos(a) * r2).toFixed(2),
        "class": besar ? "jam-garis tebal" : "jam-garis"
      }, s);
    }
    for (var n = 1; n <= 12; n++) {
      var b = n * Math.PI / 6;
      var tx = svg("text", { x: (Math.sin(b) * 70).toFixed(2), y: (-Math.cos(b) * 70 + 1).toFixed(2), "class": "jam-angka" }, s);
      tx.textContent = n;
    }
    function jarum(jenis, panjang, lebar) {
      var g = svg("g", { "class": "jarum jarum-" + jenis, "data-jarum": jenis }, s);
      svg("line", { x1: 0, y1: 12, x2: 0, y2: -(panjang + 6), "class": "jarum-raih" }, g);
      svg("path", {
        d: "M" + (-lebar / 2) + " 12 L" + (-lebar / 2) + " " + (-panjang + lebar) + " L0 " + (-panjang) + " L" + (lebar / 2) + " " + (-panjang + lebar) + " L" + (lebar / 2) + " 12 Z",
        "class": "jarum-bentuk"
      }, g);
      return g;
    }
    var gPanjang = jarum("panjang", 82, 8);
    var gPendek = jarum("pendek", 52, 13);
    svg("circle", { r: 8, "class": "jam-poros" }, s);
    svg("circle", { r: 3, "class": "jam-poros-dalam" }, s);

    // Keadaan: terkait memakai t (menit 0..720), bebas memakai sudut tiap jarum
    var t = 0, sP = 0, sQ = 0, putarAnim = 0;

    function sudut() {
      if (bebas) return { pendek: sP, panjang: sQ };
      return { pendek: t / 2, panjang: mod(t, 60) * 6 };
    }
    function info() {
      var u = sudut();
      if (bebas) {
        return { pendek: mod(Math.round(u.pendek / 15), 24), panjang: mod(Math.round(u.panjang / 30), 12) };
      }
      return dariT(t);
    }
    function gambar() {
      var u = sudut();
      gPendek.setAttribute("transform", "rotate(" + u.pendek.toFixed(2) + ")");
      gPanjang.setAttribute("transform", "rotate(" + u.panjang.toFixed(2) + ")");
      var x = info();
      if (bebas) s.setAttribute("aria-label", "Jam. Jarum pendek dan jarum panjang bisa diputar.");
      else s.setAttribute("aria-label", "Jam menunjukkan " + (x.menit % 30 === 0 ? teks(x.jam, x.menit) : "pukul " + digital(x.jam, x.menit)));
    }

    function animasiKe(tujuan, lama, selesai) { // tujuan: {t} atau {p, q}
      var id = ++putarAnim;
      var awal = bebas ? { p: sP, q: sQ } : { t: t };
      if (tenang() || !lama) {
        if (bebas) { sP = mod(tujuan.p, 360); sQ = mod(tujuan.q, 360); } else t = mod(tujuan.t, 720);
        gambar(); if (selesai) selesai(); return;
      }
      var mulai = null;
      function langkah(w) {
        if (id !== putarAnim) return;
        if (mulai === null) mulai = w;
        var k = Math.min(1, (w - mulai) / lama);
        var e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        if (bebas) { sP = awal.p + (tujuan.p - awal.p) * e; sQ = awal.q + (tujuan.q - awal.q) * e; }
        else t = awal.t + (tujuan.t - awal.t) * e;
        if (k >= 1) {
          if (bebas) { sP = mod(tujuan.p, 360); sQ = mod(tujuan.q, 360); } else t = mod(tujuan.t, 720);
        }
        gambar();
        if (opsi.padaUbah) opsi.padaUbah(info(), k < 1);
        if (k < 1) requestAnimationFrame(langkah); else if (selesai) selesai();
      }
      requestAnimationFrame(langkah);
    }

    // Jarum terkait: atur ke jam:menit. maju = jarum selalu berputar searah jarum jam
    function atur(jam, menit, o) {
      o = o || {};
      var tuju = keT(jam, menit);
      var d = o.maju ? mod(tuju - t, 720) : bungkus(tuju - t, 720);
      var lama = o.animasi === false ? 0 : (o.lama || Math.min(2600, 450 + Math.abs(d) * 9));
      animasiKe({ t: t + d }, lama, function () {
        if (opsi.padaUbah) opsi.padaUbah(info(), false);
        if (o.selesai) o.selesai(info());
      });
    }
    function tambah(menit, o) {
      o = o || {};
      var lama = o.animasi === false ? 0 : Math.min(2600, 450 + Math.abs(menit) * 9);
      animasiKe({ t: t + menit }, lama, function () {
        if (opsi.padaUbah) opsi.padaUbah(info(), false);
        if (opsi.padaLepas) opsi.padaLepas(info());
      });
    }
    // Jarum bebas: pendek 0..23 (langkah setengah jam), panjang 0..11 (angka jam)
    function aturPosisi(p, q, animasi) {
      var tp = sP + bungkus(p * 15 - sP, 360), tq = sQ + bungkus(q * 30 - sQ, 360);
      animasiKe({ p: tp, q: tq }, animasi ? 300 : 0, function () { if (opsi.padaUbah) opsi.padaUbah(info(), false); });
    }
    function geserJarum(jenis, langkah) {
      if (opsi.boleh && !opsi.boleh()) return;
      if (bebas) {
        var x = info();
        if (jenis === "pendek") aturPosisi(mod(x.pendek + langkah, 24), x.panjang, true);
        else aturPosisi(x.pendek, mod(x.panjang + langkah, 12), true);
        GK().bunyi.klik();
        setTimeout(function () { if (opsi.padaLepas) opsi.padaLepas(info()); }, 320);
      } else {
        tambah(jenis === "pendek" ? langkah * 60 : langkah * 30);
        GK().bunyi.klik();
      }
    }

    // ---------- Putar jarum dengan mouse / sentuh ----------
    var seret = null;
    function titik(e) {
      var m = s.getScreenCTM();
      if (!m) return { x: 0, y: 0 };
      var p = s.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      p = p.matrixTransform(m.inverse());
      return { x: p.x, y: p.y };
    }
    function sudutTitik(p) { return mod(Math.atan2(p.x, -p.y) * 180 / Math.PI, 360); }
    function putarKe(jenis, a) {
      if (bebas) {
        if (jenis === "pendek") sP = a; else sQ = a;
      } else if (jenis === "panjang") {
        t = mod(t + bungkus(a / 6 - mod(t, 60), 60), 720);
      } else {
        t = mod(t + bungkus(a * 2 - t, 720), 720);
      }
      gambar();
      if (opsi.padaUbah) opsi.padaUbah(info(), true);
    }
    function pasDiAngka(o) {
      if (bebas) {
        var x = info();
        aturPosisi(x.pendek, x.panjang, true);
        setTimeout(function () { if (opsi.padaLepas) opsi.padaLepas(info()); if (o && o.selesai) o.selesai(); }, 320);
      } else {
        var tuju = Math.round(t / 30) * 30;
        animasiKe({ t: tuju }, 260, function () {
          if (opsi.padaUbah) opsi.padaUbah(info(), false);
          if (opsi.padaLepas) opsi.padaLepas(info());
        });
      }
    }
    if (opsi.seret) {
      s.classList.add("bisa-seret");
      s.style.touchAction = "none";
      s.addEventListener("pointerdown", function (e) {
        if (e.button > 0 || (opsi.boleh && !opsi.boleh())) return;
        var p = titik(e), r = Math.sqrt(p.x * p.x + p.y * p.y);
        var g = e.target.closest ? e.target.closest(".jarum") : null;
        var jenis = g ? g.getAttribute("data-jarum") : (r > 106 || r < 10 ? null : (r > 58 ? "panjang" : "pendek"));
        if (!jenis) return;
        e.preventDefault();
        putarAnim++;
        seret = { id: e.pointerId, jenis: jenis };
        try { s.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
        s.classList.add("menyeret");
        (jenis === "pendek" ? gPendek : gPanjang).classList.add("dipegang");
        GK().bunyi.ambil();
        putarKe(jenis, sudutTitik(p));
      });
      s.addEventListener("pointermove", function (e) {
        if (!seret || e.pointerId !== seret.id) return;
        e.preventDefault();
        putarKe(seret.jenis, sudutTitik(titik(e)));
      });
      var akhir = function (e) {
        if (!seret || e.pointerId !== seret.id) return;
        seret = null;
        s.classList.remove("menyeret");
        gPendek.classList.remove("dipegang"); gPanjang.classList.remove("dipegang");
        GK().bunyi.taruh();
        pasDiAngka();
      };
      s.addEventListener("pointerup", akhir);
      s.addEventListener("pointercancel", akhir);
      // Keyboard: jarum bisa difokus, panah kiri/kanan memutar
      [[gPendek, "pendek", "Jarum pendek (jam)"], [gPanjang, "panjang", "Jarum panjang (menit)"]].forEach(function (x) {
        x[0].setAttribute("tabindex", "0");
        x[0].setAttribute("role", "button");
        x[0].setAttribute("aria-label", x[2] + ". Tekan panah kiri atau kanan untuk memutar.");
        x[0].addEventListener("keydown", function (e) {
          var arah = (e.key === "ArrowRight" || e.key === "ArrowUp") ? 1 : (e.key === "ArrowLeft" || e.key === "ArrowDown") ? -1 : 0;
          if (!arah) return;
          e.preventDefault();
          geserJarum(x[1], arah);
        });
      });
    }

    gambar();
    return {
      el: s,
      atur: atur,
      tambah: tambah,
      aturPosisi: aturPosisi,
      geserJarum: geserJarum,
      info: info,
      sudut: sudut,
      jarumPendek: gPendek,
      jarumPanjang: gPanjang,
      // untuk uji: putar jarum ke sudut tertentu lalu lepaskan
      ujiPutar: function (jenis, a) { putarKe(jenis, a); pasDiAngka(); }
    };
  }

  // ---------- Kegiatan sehari-hari ----------
  // Cerita hari Rina (contoh, bukan aturan jam yang harus diikuti). jam24 dipakai untuk pagi/siang/sore/malam.
  var CERITA_RINA = [
    { emoji: "🛏️", nama: "Bangun tidur", jam24: 5, menit: 0, kalimat: "Rina bangun tidur" },
    { emoji: "🛁", nama: "Mandi", jam24: 5, menit: 30, kalimat: "Rina mandi" },
    { emoji: "🍳", nama: "Sarapan", jam24: 6, menit: 0, kalimat: "Rina sarapan bersama ibu" },
    { emoji: "🎒", nama: "Berangkat sekolah", jam24: 6, menit: 30, kalimat: "Rina berangkat ke sekolah" },
    { emoji: "📚", nama: "Belajar di kelas", jam24: 7, menit: 0, kalimat: "Rina mulai belajar di kelas" },
    { emoji: "🍛", nama: "Makan siang", jam24: 12, menit: 30, kalimat: "Rina makan siang" },
    { emoji: "⚽", nama: "Bermain", jam24: 16, menit: 0, kalimat: "Rina bermain bersama teman" },
    { emoji: "📖", nama: "Belajar di rumah", jam24: 19, menit: 0, kalimat: "Rina belajar di rumah" },
    { emoji: "😴", nama: "Tidur", jam24: 20, menit: 30, kalimat: "Rina tidur" }
  ];

  // Untuk game level 3. pilihan = waktu yang masuk akal sebagai contoh [jam24, menit]
  var KEGIATAN = [
    { emoji: "🛏️", isi: "bangun tidur", pilihan: [[5, 0], [5, 30], [6, 0]] },
    { emoji: "🛁", isi: "mandi pagi", pilihan: [[5, 30], [6, 0]] },
    { emoji: "🍳", isi: "sarapan", pilihan: [[6, 0], [6, 30]] },
    { emoji: "🎒", isi: "berangkat ke sekolah", pilihan: [[6, 30], [7, 0]] },
    { emoji: "🏠", isi: "pulang sekolah", pilihan: [[10, 0], [10, 30], [11, 0]] },
    { emoji: "🍛", isi: "makan siang", pilihan: [[12, 0], [12, 30], [13, 0]] },
    { emoji: "⚽", isi: "bermain bola", pilihan: [[15, 30], [16, 0], [16, 30]] },
    { emoji: "🌱", isi: "menyiram tanaman", pilihan: [[16, 0], [17, 0]] },
    { emoji: "🍽️", isi: "makan malam", pilihan: [[18, 30], [19, 0]] },
    { emoji: "📖", isi: "belajar", pilihan: [[19, 0], [19, 30]] },
    { emoji: "😴", isi: "tidur malam", pilihan: [[20, 0], [20, 30], [21, 0]] }
  ];
  var NAMA = ["Rina", "Dodi", "Sinta", "Bima", "Ayu", "Raka", "Lina", "Tono"];

  // "Rina bangun tidur pukul 5 pagi."
  function kalimatKegiatan(subjek, jam24, menit) {
    return subjek + " " + teks(jam12(jam24), menit) + " " + bagianHari(jam24) + ".";
  }

  window.JAM = {
    buatJam: buatJam,
    dariT: dariT,
    keT: keT,
    teks: teks,
    ucap: ucap,
    digital: digital,
    posisiJarum: posisiJarum,
    berikut: berikut,
    bagianHari: bagianHari,
    jam12: jam12,
    kapital: kapital,
    kalimatKegiatan: kalimatKegiatan,
    CERITA_RINA: CERITA_RINA,
    KEGIATAN: KEGIATAN,
    NAMA: NAMA,
    mod: mod
  };
})();
