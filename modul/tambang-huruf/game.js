// Game Tambang Huruf: susun balok huruf menjadi suku kata atau kata.
// Langkah 1: seret/ketuk balok huruf ke kotak berkode A, B, C, ... (satu kotak satu huruf).
// Langkah 2 (level 2–3): isi banyak suku kata. Cek: benar = kembang api, salah = kotak merah dan bergetar.
// Memakai perangkat game bersama: ../../assets/game-kit.js (GameKit.*)
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var GK = window.GameKit;

  // Nama huruf, sama dengan halaman belajar (app.js): b dibaca "be", k dibaca "ka", dst.
  var NAMA = { a: "a", b: "be", c: "ce", d: "de", e: "e", f: "ef", g: "ge", h: "ha", i: "i", j: "je", k: "ka", l: "el",
    m: "em", n: "en", o: "o", p: "pe", q: "ki", r: "er", s: "es", t: "te", u: "u", v: "ve", w: "we", x: "eks", y: "ye", z: "zet" };
  var VOKAL = ["a", "i", "u", "e", "o"];
  var KONSONAN = ["b", "c", "d", "g", "h", "j", "k", "l", "m", "n", "p", "r", "s", "t", "w", "y"];
  var KODE = "ABCDEFGHIJ";

  // Kata dipisah per suku kata. Hanya kata sehari-hari yang dikenal anak.
  var KATA2 = [
    { suku: ["bu", "ku"], emoji: "📕" }, { suku: ["bo", "la"], emoji: "⚽" }, { suku: ["sa", "pi"], emoji: "🐄" },
    { suku: ["to", "pi"], emoji: "🧢" }, { suku: ["ku", "da"], emoji: "🐴" }, { suku: ["ro", "ti"], emoji: "🍞" },
    { suku: ["ma", "ta"], emoji: "👁️" }, { suku: ["ka", "ki"], emoji: "🦶" }, { suku: ["gi", "gi"], emoji: "🦷" },
    { suku: ["su", "su"], emoji: "🥛" }, { suku: ["na", "si"], emoji: "🍚" }, { suku: ["ba", "ju"], emoji: "👕" },
    { suku: ["ko", "pi"], emoji: "☕" }, { suku: ["ma", "du"], emoji: "🍯" }, { suku: ["pi", "sang"], emoji: "🍌" },
    { suku: ["to", "mat"], emoji: "🍅" }, { suku: ["i", "kan"], emoji: "🐟" }, { suku: ["bu", "lan"], emoji: "🌙" },
    { suku: ["je", "ruk"], emoji: "🍊" }, { suku: ["be", "bek"], emoji: "🦆" }
  ];
  var KATA3 = [
    { suku: ["ke", "la", "pa"], emoji: "🥥" }, { suku: ["se", "pa", "tu"], emoji: "👟" }, { suku: ["ke", "re", "ta"], emoji: "🚆" },
    { suku: ["je", "ra", "pah"], emoji: "🦒" }, { suku: ["bo", "ne", "ka"], emoji: "🧸" }, { suku: ["ke", "lin", "ci"], emoji: "🐇" },
    { suku: ["se", "mang", "ka"], emoji: "🍉" }, { suku: ["se", "pe", "da"], emoji: "🚲" }, { suku: ["ka", "me", "ra"], emoji: "📷" },
    { suku: ["gu", "ri", "ta"], emoji: "🐙" }, { suku: ["ke", "pi", "ting"], emoji: "🦀" }, { suku: ["ce", "la", "na"], emoji: "👖" },
    { suku: ["pe", "sa", "wat"], emoji: "✈️" }, { suku: ["bu", "a", "ya"], emoji: "🐊" }
  ];

  var state = {
    level: "1", nomor: 1, skor: 0, sudahBenar: false,
    soal: null,       // { kata: "buku", suku: ["bu","ku"], emoji }
    bank: [],         // [{ h: "b", el: tombol, di: indeks kotak atau -1 }]
    kotak: []         // indeks bank di tiap kotak, atau -1
  };

  var slotBaris = $("slotBaris"), bankEl = $("bank"), umpan = $("umpan"), inSuku = $("inSuku");
  var tombolCek = $("cek"), tombolLanjut = $("lanjut");

  function acakDari(a) { return a[Math.floor(Math.random() * a.length)]; }
  function adalahVokal(h) { return VOKAL.indexOf(h) >= 0; }

  // ---------- Membuat soal ----------
  var antrean = { "2": [], "3": [] };
  var terakhir = "";
  function ambilSoal(level) {
    if (level === "1") {
      var s;
      do { s = acakDari(KONSONAN) + acakDari(VOKAL); } while (s === terakhir);
      terakhir = s;
      return { kata: s, suku: [s], emoji: "" };
    }
    if (!antrean[level].length) {
      antrean[level] = GK.kocok(level === "2" ? KATA2 : KATA3);
      if (antrean[level][0].suku.join("") === terakhir) antrean[level].push(antrean[level].shift());
    }
    var d = antrean[level].shift();
    terakhir = d.suku.join("");
    return { kata: terakhir, suku: d.suku, emoji: d.emoji };
  }

  // Huruf pengecoh: 3 huruf yang tidak ada di kata. Di level 1 dibuat mirip (vokal lain, konsonan lain).
  function pengecoh(soal) {
    var ada = soal.kata.split("");
    var hasil = [];
    function tambah(h) { if (h && ada.indexOf(h) < 0 && hasil.indexOf(h) < 0) hasil.push(h); }
    var vokalLain = GK.kocok(VOKAL.filter(function (v) { return ada.indexOf(v) < 0; }));
    var konsonanLain = GK.kocok(KONSONAN.filter(function (k) { return ada.indexOf(k) < 0; }));
    tambah(vokalLain[0]);
    tambah(konsonanLain[0]);
    var semua = GK.kocok(vokalLain.concat(konsonanLain));
    for (var i = 0; hasil.length < 3 && i < semua.length; i++) tambah(semua[i]);
    return hasil;
  }

  function buatBalok(h) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "balok-huruf balok-game" + (adalahVokal(h) ? " bijih-huruf" : "");
    b.textContent = h;
    return b;
  }

  function soalBaru() {
    state.level = GK.levelAktif() || "1";
    state.soal = ambilSoal(state.level);
    state.sudahBenar = false;
    var soal = state.soal, huruf = soal.kata.split(""), n = huruf.length;
    var lv1 = state.level === "1";

    $("nomor").textContent = state.nomor;
    $("soalTeks").textContent = lv1 ? "Susun suku kata ini" : "Susun kata untuk gambar ini";
    $("soalGambar").hidden = lv1;
    $("soalGambar").textContent = soal.emoji;
    $("soalKartu").hidden = !lv1;
    $("soalKartu").textContent = soal.kata;
    var tulisan = $("soalTulisan");
    tulisan.hidden = true;
    tulisan.className = "soal-tulisan";
    tulisan.textContent = soal.kata;
    $("lihatTulisan").hidden = lv1;

    // Kotak A, B, C, ...
    slotBaris.innerHTML = "";
    state.kotak = [];
    huruf.forEach(function (h, i) {
      var k = document.createElement("div");
      k.className = "slot-huruf";
      k.dataset.i = i;
      k.setAttribute("aria-label", "Kotak " + KODE[i] + ", huruf ke-" + (i + 1) + ", masih kosong");
      k.innerHTML = '<span class="gk-kode">' + KODE[i] + "</span>";
      slotBaris.appendChild(k);
      state.kotak.push(-1);
      GK.seret(k, {
        sasaran: ".slot-huruf, .bank",
        boleh: function () { return !state.sudahBenar && state.kotak[i] >= 0; },
        hantu: function () { return buatBalok(state.bank[state.kotak[i]].h); },
        ketuk: function () { kembalikan(i, true); },
        lepas: function (tujuan) {
          if (tujuan && tujuan.classList.contains("slot-huruf")) {
            var j = Number(tujuan.dataset.i);
            if (j !== i) taruh(state.kotak[i], j);
          } else {
            kembalikan(i, true);
          }
        }
      });
    });

    // Bank balok huruf: huruf yang dibutuhkan + pengecoh, diacak
    bankEl.innerHTML = "";
    state.bank = GK.kocok(huruf.concat(pengecoh(soal))).map(function (h, idx) {
      var b = buatBalok(h);
      b.setAttribute("aria-label", "Balok huruf " + h + ", dibaca " + NAMA[h]);
      var item = { h: h, el: b, di: -1 };
      bankEl.appendChild(b);
      GK.seret(b, {
        sasaran: ".slot-huruf",
        boleh: function () { return !state.sudahBenar && item.di < 0; },
        ketuk: function () {
          var kosong = state.kotak.indexOf(-1);
          ucapHuruf(h);
          if (kosong < 0) { GK.pesan($("pesanSeret"), "Semua kotak sudah terisi. Ketuk huruf di kotak untuk mengambilnya.", slotBaris); return; }
          taruh(idx, kosong);
        },
        lepas: function (tujuan) {
          if (!tujuan) return;
          ucapHuruf(h);
          taruh(idx, Number(tujuan.dataset.i));
        }
      });
      return item;
    });

    // Langkah 2: banyak suku kata (level 2–3), kodenya huruf setelah kotak terakhir
    $("langkahSuku").hidden = lv1;
    $("kodeSuku").textContent = KODE[n];
    inSuku.value = "";

    GK.hapusTanda(document, umpan);
    $("pesanSeret").hidden = true;
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
    tulisTombol();
  }

  function ucapHuruf(h) { GK.bicara(NAMA[h], 0, { rate: 0.8 }); }

  // Taruh balok bank ke kotak j. Kotak yang sudah berisi: hurufnya kembali ke bank.
  function taruh(idx, j) {
    if (state.sudahBenar || idx < 0 || j < 0 || j >= state.kotak.length) return false;
    var item = state.bank[idx];
    if (item.di === j) return true;
    var lama = state.kotak[j];
    if (item.di >= 0) {
      // Pindah dari kotak lain: tukar isi
      var asal = item.di;
      state.kotak[asal] = lama;
      if (lama >= 0) state.bank[lama].di = asal;
    } else if (lama >= 0) {
      state.bank[lama].di = -1;
    }
    state.kotak[j] = idx;
    item.di = j;
    gambar();
    GK.hapusTanda(document, umpan);
    var el = slotBaris.children[j].querySelector(".balok-huruf");
    GK.animasi(el, [{ transform: "translateY(-18px) scale(1.12)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.3,1.5,.5,1)" });
    GK.bunyi.taruh();
    return true;
  }

  function kembalikan(j, bunyikan) {
    if (state.sudahBenar) return;
    var idx = state.kotak[j];
    if (idx < 0) return;
    state.kotak[j] = -1;
    state.bank[idx].di = -1;
    gambar();
    GK.hapusTanda(document, umpan);
    GK.animasi(state.bank[idx].el, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 200, easing: "ease-out" });
    if (bunyikan) GK.bunyi.ambil();
  }

  // Gambar ulang isi kotak dan bank sesuai state
  function gambar() {
    state.kotak.forEach(function (idx, j) {
      var k = slotBaris.children[j];
      var lama = k.querySelector(".balok-huruf");
      if (lama) lama.remove();
      k.classList.toggle("terisi", idx >= 0);
      if (idx >= 0) {
        var h = state.bank[idx].h;
        var b = buatBalok(h);
        b.tabIndex = -1;
        b.setAttribute("aria-hidden", "true");
        k.appendChild(b);
        k.setAttribute("aria-label", "Kotak " + KODE[j] + ": huruf " + h + ". Ketuk untuk mengambil");
      } else {
        k.setAttribute("aria-label", "Kotak " + KODE[j] + ", huruf ke-" + (j + 1) + ", masih kosong");
      }
    });
    state.bank.forEach(function (it) {
      it.el.classList.toggle("terpakai", it.di >= 0);
      it.el.disabled = it.di >= 0;
    });
    tulisTombol();
  }

  function tulisTombol() { $("ulang").disabled = state.sudahBenar; }

  function kosongkan() {
    if (state.sudahBenar) return;
    state.kotak.forEach(function (idx, j) { if (idx >= 0) { state.bank[idx].di = -1; state.kotak[j] = -1; } });
    inSuku.value = "";
    gambar();
    GK.hapusTanda(document, umpan);
    $("pesanSeret").hidden = true;
  }

  // ---------- Suara soal ----------
  function ucapSoal() {
    if (!state.soal) return;
    if (state.level === "1") GK.bicara(state.soal.kata, 60, { rate: 0.8 });
    else GK.bicara(state.soal.kata + ". " + state.soal.suku.join(", ") + ", " + state.soal.kata + ".", 60, { rate: 0.8 });
  }

  // ---------- Cek ----------
  function cek() {
    if (state.sudahBenar) return false;
    var soal = state.soal, huruf = soal.kata.split(""), n = huruf.length;
    var hasil = {}, el = {}, nama = {};
    huruf.forEach(function (h, i) {
      var idx = state.kotak[i];
      hasil[KODE[i]] = idx >= 0 && state.bank[idx].h === h;
      el[KODE[i]] = slotBaris.children[i];
      nama[KODE[i]] = "huruf ke-" + (i + 1);
    });
    if (state.level !== "1") {
      var k = KODE[n];
      hasil[k] = inSuku.value !== "" && Number(inSuku.value) === soal.suku.length;
      el[k] = $("isianSuku");
      nama[k] = "banyak suku kata";
    }
    var pisah = soal.suku.join("-");
    var ok = GK.nilai({
      hasil: hasil, el: el, nama: nama, umpan: umpan,
      pesanBenar: state.level === "1"
        ? "🎉 Benar! " + huruf.join(" + ") + " dibaca " + soal.kata + "."
        : "🎉 Benar! " + pisah + " dibaca " + soal.kata + ", ada " + soal.suku.length + " suku kata.",
      ucapBenar: state.level === "1"
        ? "Hebat, benar! " + NAMA[huruf[0]] + ", " + NAMA[huruf[1]] + ", dibaca " + soal.kata + "."
        : "Hebat, benar! " + soal.suku.join(", ") + ", " + soal.kata + "."
    });
    if (ok) {
      state.sudahBenar = true;
      state.skor++;
      $("skor").textContent = state.skor;
      var t = $("soalTulisan");
      t.textContent = state.level === "1" ? soal.kata : pisah;
      t.className = "soal-tulisan jelas";
      t.hidden = state.level === "1";
      $("lihatTulisan").hidden = true;
      tombolCek.hidden = true;
      tombolLanjut.hidden = false;
      tombolLanjut.focus({ preventScroll: true });
      tulisTombol();
    }
    return ok;
  }

  // ---------- Pasang ----------
  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara"), dengar: $("dengarSoal") });
  GK.isianAngka([inSuku], cek);
  GK.level("tambang-huruf", function () { soalBaru(); ucapSoal(); });
  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    ucapSoal();
  });
  $("ulang").addEventListener("click", kosongkan);
  $("dengarSoal").addEventListener("click", ucapSoal);
  $("lihatTulisan").addEventListener("click", function () {
    var t = $("soalTulisan");
    t.hidden = false;
    GK.animasi(t, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 240, easing: "ease-out" });
    GK.bunyi.klik();
  });
  // Beri tahu sejak awal bila tidak ada suara bahasa Indonesia
  setTimeout(function () { if (!GK.bisaBicara() && GK.suaraNyala() && "speechSynthesis" in window) $("infoSuara").hidden = false; }, 1500);

  soalBaru();

  // Untuk uji otomatis
  window.__game = {
    state: state, cek: cek, taruh: taruh, kembalikan: kembalikan, kosongkan: kosongkan, soalBaru: soalBaru,
    KATA2: KATA2, KATA3: KATA3,
    // Isi semua kotak dengan huruf yang benar (dan banyak suku kata)
    isiBenar: function () {
      state.soal.kata.split("").forEach(function (h, i) {
        for (var b = 0; b < state.bank.length; b++) {
          if (state.bank[b].h === h && state.bank[b].di < 0) { taruh(b, i); break; }
        }
      });
      inSuku.value = String(state.soal.suku.length);
    }
  };
})();
