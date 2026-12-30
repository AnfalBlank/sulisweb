// Game Tambang Bilangan
// Soal ditulis dengan kata ("8 tambah 5 sama dengan berapa?"). Murid mengubahnya menjadi kalimat matematika:
// A bilangan pertama, B tanda + atau − (seret balok tanda), C bilangan kedua, = , D hasil.
// Memakai perangkat bersama assets/game-kit.js (suara, seret-lepas, penilaian berkode, kembang api).
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var LAMBANG = { tambah: "+", kurang: "−" };
  var NAMA = { A: "bilangan pertama", B: "tanda operasi", C: "bilangan kedua", D: "hasil" };

  var state = { level: "1", op: "tambah", a: 0, b: 0, jawaban: 0, tanda: null, nomor: 1, skor: 0, selesai: false, kunci: "" };

  var inA = $("inA"), inC = $("inC"), inD = $("inD"), slotB = $("slotB");
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut");
  var baris = $("kalimatBaris"), kalimatHasil = $("kalimatHasil");

  GameKit.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara"), dengar: $("dengarSoal") });

  // ---------- Membuat soal (hasil tidak pernah negatif) ----------
  function buatSoal(level) {
    var op = level === "1" ? "tambah" : level === "2" ? "kurang" : (Math.random() < 0.5 ? "tambah" : "kurang");
    var a, b;
    if (level === "1") {            // tambah, hasil sampai 10
      a = GameKit.acak(1, 9);
      b = GameKit.acak(1, 10 - a);
    } else if (op === "tambah") {   // tambah, hasil sampai 20
      a = GameKit.acak(1, 12);
      b = GameKit.acak(1, Math.min(10, 20 - a));
    } else {                        // kurang, bilangan sampai 20
      a = GameKit.acak(3, 20);
      b = GameKit.acak(1, Math.min(10, a - 1));
    }
    return { op: op, a: a, b: b, jawaban: op === "tambah" ? a + b : a - b };
  }

  function kalimatKata() {
    return GameKit.terbilang(state.a) + " " + state.op + " " + GameKit.terbilang(state.b);
  }
  function ucapSoal() { GameKit.bicara(kalimatKata() + " sama dengan berapa?"); }

  function soalBaru() {
    var s, coba = 0;
    do { s = buatSoal(state.level); coba++; } while (s.op + s.a + "-" + s.b === state.kunci && coba < 20);
    state.op = s.op; state.a = s.a; state.b = s.b; state.jawaban = s.jawaban;
    state.kunci = s.op + s.a + "-" + s.b;
    state.selesai = false;
    $("nomor").textContent = state.nomor;
    $("soal").innerHTML = "<b>" + s.a + "</b> " + s.op + " <b>" + s.b + "</b> sama dengan berapa?";
    gambarBalok();
    kosongkan();
    baris.classList.remove("selesai");
    [inA, inC, inD].forEach(function (inp) { inp.readOnly = false; });
    kalimatHasil.hidden = true;
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
  }

  // ---------- Balok rumput untuk dihitung (sama dengan halaman belajar) ----------
  var tumpukan = $("tumpukan");
  function buatGrup(jumlah, diambilMulai) {
    var grup = document.createElement("div");
    grup.className = "grup";
    for (var i = 0; i < jumlah; i++) {
      var b = document.createElement("span");
      b.className = "balok" + (diambilMulai !== undefined && i >= diambilMulai ? " diambil" : "");
      grup.appendChild(b);
    }
    return grup;
  }
  function label(teks) {
    var l = document.createElement("span");
    l.className = "grup-label";
    l.textContent = teks;
    return l;
  }
  function gambarBalok() {
    tumpukan.innerHTML = "";
    if (state.op === "tambah") {
      tumpukan.append(buatGrup(state.a), label("tambah"), buatGrup(state.b));
    } else {
      tumpukan.append(buatGrup(state.a, state.a - state.b), label(state.b + " diambil"));
    }
    tumpukan.querySelectorAll(".balok").forEach(function (b, i) {
      GameKit.animasi(b, [
        { transform: "translateY(-60px)", opacity: 0 },
        { transform: "translateY(4px)", opacity: 1, offset: 0.7 },
        { transform: "none", opacity: 1 }
      ], { duration: 340, delay: i * 30, easing: "cubic-bezier(.5,0,.75,.4)", fill: "backwards" });
    });
  }

  // ---------- Kotak B: balok tanda ----------
  function pasangTanda(op) {
    if (state.selesai) return;
    state.tanda = op;
    slotB.innerHTML = '<span class="lambang">' + LAMBANG[op] + "</span>";
    slotB.classList.add("terisi");
    slotB.dataset.op = op;
    slotB.setAttribute("aria-label", "B, kotak tanda berisi tanda " + op + ". Ketuk untuk mengosongkan");
    slotB.closest(".gk-isian").classList.remove("gk-salah", "gk-benar");
    umpan.hidden = true;
    GameKit.animasi(slotB, [{ transform: "translateY(-14px) scale(1.15)" }, { transform: "none" }], { duration: 240, easing: "cubic-bezier(.3,1.5,.5,1)" });
    GameKit.bunyi.taruh();
  }
  function kosongkanTanda() {
    state.tanda = null;
    slotB.innerHTML = '<span class="kosong" aria-hidden="true">?</span>';
    slotB.classList.remove("terisi");
    delete slotB.dataset.op;
    slotB.setAttribute("aria-label", "B, kotak tanda. Masih kosong");
  }

  document.querySelectorAll(".blok-tanda").forEach(function (el) {
    GameKit.seret(el, {
      sasaran: ".slot-tanda",
      boleh: function () { return !state.selesai; },
      lepas: function (tujuan) { if (tujuan) pasangTanda(el.dataset.op); },
      ketuk: function () { pasangTanda(el.dataset.op); }
    });
  });

  slotB.addEventListener("click", function () {
    if (state.selesai) return;
    if (state.tanda) {
      kosongkanTanda();
      GameKit.bunyi.ambil();
    } else {
      GameKit.pesan($("pesanSeret"), "Seret tanda + atau − ke kotak B ya.", slotB.closest(".gk-isian"));
    }
  });

  // ---------- Isian angka ----------
  GameKit.isianAngka([inA, inC, inD], cek);
  [inA, inC, inD].forEach(function (inp) { inp.addEventListener("input", function () { umpan.hidden = true; }); });

  function kosongkan() {
    inA.value = ""; inC.value = ""; inD.value = "";
    kosongkanTanda();
    GameKit.hapusTanda(document.querySelector("main"), umpan);
    $("pesanSeret").hidden = true;
  }

  // ---------- Cek ----------
  function angka(inp) { return inp.value === "" ? NaN : Number(inp.value); }

  function cek() {
    if (state.selesai) return false;
    var hasil = {
      A: angka(inA) === state.a,
      B: state.tanda === state.op,
      C: angka(inC) === state.b,
      D: angka(inD) === state.jawaban
    };
    var kalimat = state.a + " " + LAMBANG[state.op] + " " + state.b + " = " + state.jawaban;
    var benar = GameKit.nilai({
      hasil: hasil,
      el: { A: inA.closest(".gk-isian"), B: slotB.closest(".gk-isian"), C: inC.closest(".gk-isian"), D: inD.closest(".gk-isian") },
      nama: NAMA,
      umpan: umpan,
      pesanBenar: "🎉 Benar! Kamu dapat 1 permata.",
      ucapBenar: "Hebat, benar! " + kalimatKata() + " sama dengan " + GameKit.terbilang(state.jawaban) + "."
    });
    if (!benar) return false;

    state.selesai = true;
    state.skor++;
    $("skor").textContent = state.skor;
    var skorEl = document.querySelector(".skor-permata");
    skorEl.classList.remove("naik"); void skorEl.offsetWidth; skorEl.classList.add("naik");
    baris.classList.add("selesai");
    [inA, inC, inD].forEach(function (inp) { inp.readOnly = true; inp.blur(); });
    kalimatHasil.textContent = kalimat;
    kalimatHasil.setAttribute("aria-label", kalimatKata() + " sama dengan " + GameKit.terbilang(state.jawaban));
    kalimatHasil.hidden = false;
    GameKit.animasi(kalimatHasil, [{ transform: "scale(.7)", opacity: 0 }, { transform: "scale(1.05)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }],
      { duration: 380, easing: "ease-out" });
    tombolCek.hidden = true;
    tombolLanjut.hidden = false;
    tombolLanjut.focus({ preventScroll: true });
    return true;
  }

  // ---------- Tombol ----------
  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    GameKit.diam();
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    ucapSoal();
  });
  $("ulang").addEventListener("click", function () { if (!state.selesai) { kosongkan(); GameKit.bunyi.ambil(); } });
  $("dengarSoal").addEventListener("click", ucapSoal);

  state.level = GameKit.level("tambang-bilangan", function (v) {
    state.level = v;
    soalBaru();
    ucapSoal();
  }) || "1";

  soalBaru();

  // Untuk uji otomatis
  window.__game = { state: state, cek: cek, soalBaru: soalBaru, buatSoal: buatSoal, pasangTanda: pasangTanda, kosongkan: kosongkan };
})();
