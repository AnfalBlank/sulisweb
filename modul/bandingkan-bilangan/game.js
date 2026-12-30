// Game Bandingkan Bilangan: baca dua bilangan (kata), tulis lambangnya (A, B),
// lalu taruh kalimat matematika yang benar di kotak C. Hanya kata, tanpa simbol.
(function () {
  "use strict";

  var GK = window.GameKit;
  var $ = function (id) { return document.getElementById(id); };

  var KALIMAT = { besar: "lebih besar dari", kecil: "lebih kecil dari", sama: "sama dengan" };
  var NAMA = { A: "lambang bilangan kiri", B: "lambang bilangan kanan", C: "kalimat matematika" };

  var state = { a: 0, b: 0, level: 20, nomor: 1, skor: 0, pilihan: null, sudahBenar: false };

  var inA = $("inA"), inB = $("inB");
  var slot = $("slot"), slotIsi = $("slotIsi");
  var bilKiri = $("bilKiri"), bilKanan = $("bilKanan");
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut");
  var kartuKiri = $("kartuKiri"), kartuKanan = $("kartuKanan");
  var kartuKalimat = Array.prototype.slice.call(document.querySelectorAll(".kartu-kalimat"));

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara"), dengar: $("dengarSoal") });

  // ---------- Soal ----------
  function jawabanBenar(a, b) { return a > b ? "besar" : a < b ? "kecil" : "sama"; }

  function buatPasangan(maks) {
    var r = Math.random();
    if (r < 0.15) { var n = GK.acak(1, maks); return [n, n]; }
    // Level 3: sekitar 40% soal punya puluhan yang sama (satuan berbeda)
    if (maks >= 99 && r < 0.55) {
      var p = GK.acak(1, 9), s = GK.kocok([0, 1, 2, 3, 4, 5, 6, 7, 8, 9]);
      return [p * 10 + s[0], p * 10 + s[1]];
    }
    var a = GK.acak(1, maks), b;
    do { b = GK.acak(1, maks); } while (b === a);
    return [a, b];
  }

  function soalBaru() {
    state.level = Number(GK.levelAktif()) || 20;
    var p, coba = 0;
    do { p = buatPasangan(state.level); coba++; }
    while (coba < 20 && p[0] === state.a && p[1] === state.b);
    state.a = p[0]; state.b = p[1];
    state.sudahBenar = false;
    $("nomor").textContent = state.nomor;
    $("kataKiri").textContent = GK.terbilang(state.a);
    $("kataKanan").textContent = GK.terbilang(state.b);
    kartuKiri.classList.remove("unggul");
    kartuKanan.classList.remove("unggul");
    kosongkan();
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
  }

  function ucapSoal() {
    GK.bicara("Bandingkan " + GK.terbilang(state.a) + ", dan, " + GK.terbilang(state.b) + ".");
  }

  // ---------- Isian A dan B, ditampilkan juga di kalimat ----------
  function tulisBilKalimat() {
    bilKiri.textContent = inA.value || "…";
    bilKanan.textContent = inB.value || "…";
  }
  GK.isianAngka([inA, inB], cek);
  [inA, inB].forEach(function (inp) { inp.addEventListener("input", tulisBilKalimat); });

  // ---------- Kotak C: kalimat matematika ----------
  function taruhKalimat(k) {
    if (state.sudahBenar) return;
    state.pilihan = k;
    slot.classList.remove("gk-salah", "gk-benar");
    slot.classList.toggle("terisi", !!k);
    slotIsi.textContent = k ? KALIMAT[k] : "Seret kalimat ke sini";
    slot.setAttribute("aria-label", k ? "Kalimat matematika: " + KALIMAT[k] + ". Ketuk untuk mengosongkan." : "Tempat kalimat matematika, kosong");
    kartuKalimat.forEach(function (el) {
      var dipakai = el.getAttribute("data-k") === k;
      el.classList.toggle("dipakai", dipakai);
      el.setAttribute("aria-pressed", String(dipakai));
    });
    if (k) {
      GK.bunyi.taruh();
      GK.animasi(slot, [{ transform: "scale(.92)" }, { transform: "scale(1.04)" }, { transform: "scale(1)" }], { duration: 260 });
    }
  }

  kartuKalimat.forEach(function (el) {
    var k = el.getAttribute("data-k");
    GK.seret(el, {
      sasaran: ".slot-kalimat",
      boleh: function () { return !state.sudahBenar; },
      ketuk: function () { taruhKalimat(k); },
      lepas: function (tujuan) {
        if (tujuan) taruhKalimat(k);
        else GK.pesan($("pesanSeret"), "Taruh kalimatnya di kotak C, di antara dua bilangan.", slot);
      }
    });
  });

  slot.addEventListener("click", function () {
    if (state.sudahBenar || !state.pilihan) return;
    taruhKalimat(null);
    GK.bunyi.ambil();
  });

  // ---------- Kosongkan ----------
  function kosongkan() {
    inA.value = ""; inB.value = "";
    inA.disabled = false; inB.disabled = false;
    tulisBilKalimat();
    state.pilihan = null;
    taruhKalimat(null);
    GK.hapusTanda(document.querySelector("main"), umpan);
  }

  // ---------- Cek ----------
  function cek() {
    if (state.sudahBenar) return;
    var benarC = jawabanBenar(state.a, state.b);
    var hasil = {
      A: inA.value !== "" && Number(inA.value) === state.a,
      B: inB.value !== "" && Number(inB.value) === state.b,
      C: state.pilihan === benarC
    };
    var kalimat = state.a + " " + KALIMAT[benarC] + " " + state.b;
    var ok = GK.nilai({
      hasil: hasil,
      el: { A: inA.closest(".gk-isian"), B: inB.closest(".gk-isian"), C: slot },
      nama: NAMA,
      umpan: umpan,
      pesanBenar: "🎉 Benar! " + kalimat + ".",
      ucapBenar: "Hebat! " + GK.terbilang(state.a) + " " + KALIMAT[benarC] + " " + GK.terbilang(state.b) + "."
    });
    if (!ok) return false;
    state.sudahBenar = true;
    state.skor++;
    $("skor").textContent = state.skor;
    inA.disabled = true; inB.disabled = true;
    // Kartu bilangan yang lebih besar (atau keduanya bila sama) disorot
    if (benarC !== "kecil") kartuKiri.classList.add("unggul");
    if (benarC !== "besar") kartuKanan.classList.add("unggul");
    tombolCek.hidden = true;
    tombolLanjut.hidden = false;
    tombolLanjut.focus({ preventScroll: true });
    return true;
  }

  // ---------- Tombol ----------
  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    ucapSoal();
  });
  $("ulang").addEventListener("click", function () { if (!state.sudahBenar) { kosongkan(); GK.bunyi.klik(); } });
  $("dengarSoal").addEventListener("click", ucapSoal);
  $("kataKiri").addEventListener("click", function () { GK.bicara(GK.terbilang(state.a)); });
  $("kataKanan").addEventListener("click", function () { GK.bicara(GK.terbilang(state.b)); });

  GK.level("bandingkan", function () { soalBaru(); ucapSoal(); });

  soalBaru();

  // Untuk uji otomatis
  window.__game = {
    state: state,
    cek: cek,
    soalBaru: soalBaru,
    taruhKalimat: taruhKalimat,
    kosongkan: kosongkan,
    jawabanBenar: jawabanBenar,
    buatPasangan: buatPasangan
  };
})();
