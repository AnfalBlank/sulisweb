// Game Mengenal Jam, 3 level:
// 1 Baca jam tepat: A tulis jamnya, B pilih jam digital yang sama.
// 2 Atur jarum (jam tepat dan setengah): A jarum pendek, B jarum panjang.
// 3 Kegiatan: seret 3 kalimat kegiatan ke jam A, B, C yang cocok.
(function () {
  "use strict";

  var GK = window.GameKit, J = window.JAM;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }

  var state = { level: "baca", nomor: 1, skor: 0, sudahBenar: false };
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut");

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });

  // =============== LEVEL 1: BACA JAM TEPAT ===============
  var baca = { jam: 0, pilihan: [], pilih: null };
  var jamBaca = J.buatJam({ kelas: "jam-soal" });
  $("jamBaca").append(jamBaca.el);
  var jawabA = $("jawabA"), pilihB = $("pilihB");
  GK.isianAngka([jawabA], function () { cek(); });

  function soalBaca() {
    var lama = baca.jam;
    do { baca.jam = GK.acak(1, 12); } while (baca.jam === lama);
    jamBaca.atur(baca.jam, 0, { animasi: lama > 0, maju: true, lama: 1200 });
    jawabA.value = "";
    jawabA.disabled = false;
    // Pilihan: jawaban benar, jarum tertukar (jarum panjang dibaca sebagai jam), dan jam sebelah
    var benar = J.digital(baca.jam, 0);
    var calon = [];
    if (baca.jam !== 12) calon.push(J.digital(12, baca.jam * 5));
    calon.push(J.digital(J.berikut(baca.jam), 0));
    calon.push(J.digital(baca.jam === 1 ? 12 : baca.jam - 1, 0));
    calon = GK.kocok(calon).filter(function (c) { return c !== benar; }).slice(0, 2);
    baca.pilihan = GK.kocok([benar].concat(calon));
    baca.benar = benar;
    baca.pilih = null;
    pilihB.querySelectorAll(".chip").forEach(function (c) { c.remove(); });
    baca.pilihan.forEach(function (d) {
      var c = el("button", "chip chip-digital", d);
      c.type = "button";
      c.setAttribute("aria-pressed", "false");
      c.addEventListener("click", function () {
        if (state.sudahBenar) return;
        baca.pilih = d;
        pilihB.classList.remove("gk-salah", "gk-benar");
        pilihB.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
        GK.bunyi.taruh();
      });
      pilihB.append(c);
    });
  }

  function cekBaca() {
    var ok = GK.nilai({
      hasil: { A: +jawabA.value === baca.jam, B: baca.pilih === baca.benar },
      el: { A: $("isianA"), B: pilihB },
      nama: { A: "jamnya", B: "jam digital" },
      umpan: umpan,
      pesanBenar: "🎉 Benar! " + J.kapital(J.teks(baca.jam, 0)) + ", ditulis " + baca.benar + ".",
      ucapBenar: "Hebat! " + J.ucap(baca.jam, 0)
    });
    if (ok) jawabA.disabled = true;
    return ok;
  }

  // =============== LEVEL 2: ATUR JARUM ===============
  var atur = { jam: 7, menit: 0 };
  var kendaliA = $("kendaliA"), kendaliB = $("kendaliB");
  var jamAtur = J.buatJam({
    mode: "bebas",
    seret: true,
    kelas: "jam-soal",
    boleh: function () { return !state.sudahBenar; },
    padaUbah: function (x, sedang) { if (sedang) hapusTandaAtur(); },
    padaLepas: function () { hapusTandaAtur(); }
  });
  $("jamAtur").append(jamAtur.el);
  function hapusTandaAtur() { [kendaliA, kendaliB].forEach(function (k) { k.classList.remove("gk-salah", "gk-benar"); }); umpan.hidden = true; }
  function posisiBenar() { return { pendek: (atur.jam % 12) * 2 + (atur.menit === 30 ? 1 : 0), panjang: atur.menit === 30 ? 6 : 0 }; }

  document.querySelectorAll(".putar").forEach(function (b) {
    b.addEventListener("click", function () {
      if (state.sudahBenar) return;
      hapusTandaAtur();
      jamAtur.geserJarum(b.getAttribute("data-jarum"), +b.getAttribute("data-arah"));
    });
  });

  function soalAtur() {
    var lama = atur.jam * 60 + atur.menit, baru;
    do {
      atur.jam = GK.acak(1, 12);
      atur.menit = state.nomor === 1 ? 0 : (Math.random() < 0.6 ? 30 : 0);
      baru = atur.jam * 60 + atur.menit;
    } while (baru === lama);
    $("targetTeks").textContent = J.kapital(J.teks(atur.jam, atur.menit));
    $("targetDigital").textContent = J.digital(atur.jam, atur.menit);
    // Posisi awal acak yang tidak sama dengan jawaban
    var b = posisiBenar(), p, q;
    do { p = GK.acak(0, 23); q = GK.acak(0, 11); } while (p === b.pendek);
    jamAtur.aturPosisi(p, q, false);
  }
  function ucapAtur() { GK.bicara("Atur jarum jam menjadi " + J.ucap(atur.jam, atur.menit), 80); }
  $("dengarAtur").addEventListener("click", ucapAtur);

  function cekAtur() {
    var x = jamAtur.info(), b = posisiBenar();
    return GK.nilai({
      hasil: { A: x.pendek === b.pendek, B: x.panjang === b.panjang },
      el: { A: kendaliA, B: kendaliB },
      nama: { A: "jarum pendek", B: "jarum panjang" },
      umpan: umpan,
      pesanBenar: "🎉 Benar! " + J.kapital(J.teks(atur.jam, atur.menit)) + ". " + J.posisiJarum(atur.jam, atur.menit),
      ucapBenar: "Hebat! " + J.ucap(atur.jam, atur.menit)
    });
  }

  // =============== LEVEL 3: COCOKKAN KEGIATAN ===============
  var KODE = ["A", "B", "C"];
  var cocok = { kegiatan: [], slot: {}, terpilih: null, jam: [] };
  var bankKalimat = $("bankKalimat"), tigaJam = $("tigaJam");

  function soalCocok() {
    var nama = GK.kocok(J.NAMA.slice()), pakai = [];
    var dipilih;
    // Pilih 3 kegiatan dengan posisi jarum yang berbeda-beda
    for (var coba = 0; coba < 50; coba++) {
      dipilih = GK.kocok(J.KEGIATAN.slice()).slice(0, 3);
      pakai = [];
      var posisi = {};
      var aman = dipilih.every(function (k) {
        var w = GK.kocok(k.pilihan.slice()).filter(function (p) { return !posisi[J.keT(J.jam12(p[0]), p[1])]; })[0];
        if (!w) return false;
        posisi[J.keT(J.jam12(w[0]), w[1])] = true;
        pakai.push(w);
        return true;
      });
      if (aman) break;
    }
    cocok.kegiatan = dipilih.map(function (k, i) {
      return {
        id: "k" + i, emoji: k.emoji,
        jam: J.jam12(pakai[i][0]), menit: pakai[i][1],
        kalimat: J.kalimatKegiatan(nama[i] + " " + k.isi, pakai[i][0], pakai[i][1])
      };
    });
    // Jam A, B, C dalam urutan acak
    var urut = GK.kocok(cocok.kegiatan.slice());
    tigaJam.innerHTML = "";
    cocok.slot = {};
    cocok.jam = [];
    cocok.terpilih = null;
    urut.forEach(function (k, i) {
      var kode = KODE[i];
      cocok.slot[kode] = k.id;
      var kolom = el("div", "kolom-jam");
      var kepala = el("p", "kepala-jam");
      kepala.append(el("span", "gk-kode", kode));
      var wj = el("div", "jam-kecil");
      var jm = J.buatJam({ kelas: "jam-mini" });
      jm.atur(12, 0, { animasi: false });
      wj.append(jm.el);
      setTimeout(function () { jm.atur(k.jam, k.menit, { maju: true, lama: 1200 }); }, 150 + i * 200);
      cocok.jam.push(jm);
      var slot = el("div", "slot");
      slot.setAttribute("data-k", kode);
      slot.setAttribute("role", "button");
      slot.setAttribute("tabindex", "0");
      slot.setAttribute("aria-label", "Kotak " + kode);
      slot.append(el("span", "slot-kosong", "Taruh kalimat di sini"));
      function pilihSlot(e) {
        if (state.sudahBenar || !cocok.terpilih) return;
        if (e.target.closest(".kartu-kalimat")) return;
        taruhKalimat(cocok.terpilih, slot);
      }
      slot.addEventListener("click", pilihSlot);
      slot.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pilihSlot(e); } });
      kolom.append(kepala, wj, slot);
      tigaJam.append(kolom);
    });

    bankKalimat.innerHTML = "";
    GK.kocok(cocok.kegiatan.slice()).forEach(function (k) {
      var kartu = el("button", "kartu-kalimat");
      kartu.type = "button";
      kartu.setAttribute("data-id", k.id);
      kartu.append(el("span", "kartu-ikon", k.emoji), el("span", "kartu-teks", k.kalimat));
      GK.seret(kartu, {
        sasaran: ".slot, .bank-kalimat",
        boleh: function () { return !state.sudahBenar; },
        ketuk: function () { ketukKalimat(kartu); },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanCocok"), "Taruh kalimatnya di kotak bawah jam A, B, atau C ya.", null); return; }
          taruhKalimat(kartu, tujuan);
        }
      });
      bankKalimat.append(kartu);
    });
  }

  function taruhKalimat(kartu, tujuan) {
    kartu.classList.remove("terpilih");
    cocok.terpilih = null;
    var keBank = tujuan.classList.contains("bank-kalimat");
    if (kartu.parentNode === tujuan) return;
    if (!keBank) {
      var lama = tujuan.querySelector(".kartu-kalimat");
      if (lama) bankKalimat.append(lama);
      tujuan.classList.remove("gk-salah", "gk-benar");
    }
    var asal = kartu.parentNode;
    if (asal && asal.classList.contains("slot")) asal.classList.remove("gk-salah", "gk-benar");
    tujuan.append(kartu);
    perbaruiSlot();
    umpan.hidden = true;
    if (keBank) GK.bunyi.ambil(); else GK.bunyi.taruh();
    GK.animasi(kartu, [{ transform: "scale(.85)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 240 });
    if (!keBank) GK.bicara(kartu.querySelector(".kartu-teks").textContent, 20);
  }
  function perbaruiSlot() {
    tigaJam.querySelectorAll(".slot").forEach(function (s) { s.classList.toggle("terisi", !!s.querySelector(".kartu-kalimat")); });
  }
  function ketukKalimat(kartu) {
    if (state.sudahBenar) return;
    if (kartu.parentNode !== bankKalimat) { taruhKalimat(kartu, bankKalimat); return; }
    var sudah = cocok.terpilih === kartu;
    bankKalimat.querySelectorAll(".kartu-kalimat").forEach(function (x) { x.classList.remove("terpilih"); });
    cocok.terpilih = sudah ? null : kartu;
    if (!sudah) { kartu.classList.add("terpilih"); GK.bunyi.klik(); GK.bicara(kartu.querySelector(".kartu-teks").textContent, 20); }
  }
  function ucapCocok() {
    var kal = cocok.kegiatan.map(function (k) { return k.kalimat.replace(/pukul (setengah )?(\d+)/, function (m, s, n) { return "pukul " + (s || "") + GK.terbilang(+n); }); });
    GK.bicara(kal.join(" "), 60, { rate: 0.85 });
  }
  $("dengarCocok").addEventListener("click", ucapCocok);

  function cekCocok() {
    var hasil = {}, elemen = {}, nama = {};
    KODE.forEach(function (k) {
      var s = tigaJam.querySelector('.slot[data-k="' + k + '"]');
      var kartu = s.querySelector(".kartu-kalimat");
      hasil[k] = !!kartu && kartu.getAttribute("data-id") === cocok.slot[k];
      elemen[k] = s;
      nama[k] = "kalimat";
    });
    return GK.nilai({
      hasil: hasil, el: elemen, nama: nama, umpan: umpan,
      pesanBenar: "🎉 Benar! Semua kalimat cocok dengan jamnya.",
      ucapBenar: "Hebat! Semua cocok."
    });
  }

  // =============== Bersama ===============
  var SUB = {
    baca: "Lihat jarum pendek, lalu tulis jamnya.",
    atur: "Putar jarum pendek dan jarum panjang.",
    cocok: "Cocokkan kalimat kegiatan dengan jamnya."
  };

  function soalBaru() {
    GK.diam();
    state.level = GK.levelAktif() || "baca";
    state.sudahBenar = false;
    ["baca", "atur", "cocok"].forEach(function (l) { $("lv-" + l).hidden = l !== state.level; });
    $("subJudul").textContent = SUB[state.level];
    document.querySelectorAll(".nomor").forEach(function (n) { n.textContent = state.nomor; });
    GK.hapusTanda(document.querySelector("main"), umpan);
    if (state.level === "baca") soalBaca();
    else if (state.level === "atur") soalAtur();
    else soalCocok();
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
  }

  function cek() {
    if (state.sudahBenar) return true;
    var ok = state.level === "baca" ? cekBaca() : state.level === "atur" ? cekAtur() : cekCocok();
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
    if (state.level === "baca") {
      jawabA.value = "";
      baca.pilih = null;
      pilihB.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    } else if (state.level === "atur") {
      jamAtur.aturPosisi(0, 0, true);
    } else {
      tigaJam.querySelectorAll(".slot .kartu-kalimat").forEach(function (k) { bankKalimat.append(k); });
      cocok.terpilih = null;
      bankKalimat.querySelectorAll(".kartu-kalimat").forEach(function (x) { x.classList.remove("terpilih"); });
      perbaruiSlot();
    }
    GK.bunyi.klik();
  }

  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    if (state.level === "atur") setTimeout(ucapAtur, 400);
  });
  $("ulang").addEventListener("click", kosongkan);

  GK.level("jam", function () { state.nomor = 1; soalBaru(); if (state.level === "atur") ucapAtur(); });
  soalBaru();

  // Untuk uji otomatis
  window.__game = {
    state: state, cek: cek, soalBaru: soalBaru, kosongkan: kosongkan,
    baca: baca, atur: atur, cocok: cocok, jamBaca: jamBaca, jamAtur: jamAtur,
    posisiBenar: posisiBenar, taruhKalimat: taruhKalimat
  };
})();
