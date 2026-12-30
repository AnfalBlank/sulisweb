// Game Tata Surya: susun planet dari yang paling dekat dengan Matahari.
// Level 1: 4 planet dalam. Level 2: 8 planet. Level 3: 8 planet + 2 pertanyaan (planet terbesar, dll).
// Memakai GameKit (assets/game-kit.js) untuk seret-lepas, suara, bunyi, kembang api, dan penilaian berkode.
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var GK = window.GameKit;
  var KODE = "ABCDEFGHIJKL";

  // Nama planet sama dengan halaman belajar
  var PLANET = [
    { k: "merkurius", nama: "Merkurius" },
    { k: "venus", nama: "Venus" },
    { k: "bumi", nama: "Bumi" },
    { k: "mars", nama: "Mars" },
    { k: "jupiter", nama: "Jupiter" },
    { k: "saturnus", nama: "Saturnus" },
    { k: "uranus", nama: "Uranus" },
    { k: "neptunus", nama: "Neptunus" }
  ];
  var NAMA = {};
  PLANET.forEach(function (p) { NAMA[p.k] = p.nama; });

  // Fakta dari halaman belajar (kartu data planet)
  var FAKTA = [
    { tanya: "Planet terbesar?", singkat: "planet terbesar", j: "jupiter" },
    { tanya: "Planet terdekat dengan Matahari?", singkat: "planet terdekat", j: "merkurius" },
    { tanya: "Planet tempat kita tinggal?", singkat: "planet tempat kita tinggal", j: "bumi" },
    { tanya: "Planet yang punya cincin paling indah?", singkat: "planet bercincin indah", j: "saturnus" },
    { tanya: "Planet Merah?", singkat: "Planet Merah", j: "mars" },
    { tanya: "Planet terjauh dari Matahari?", singkat: "planet terjauh", j: "neptunus" },
    { tanya: "Planet terpanas?", singkat: "planet terpanas", j: "venus" },
    { tanya: "Planet terkecil?", singkat: "planet terkecil", j: "merkurius" }
  ];

  var state = {
    level: "1", nomor: 1, skor: 0, sudahBenar: false,
    jumlah: 4,          // banyak planet yang disusun
    bank: [],           // planet di tempat (belum ditaruh), urutan acak
    orbit: [],          // isi tiap orbit (kunci planet atau null)
    pertanyaan: [],     // level 3: 2 fakta
    jawab: [],          // isi kolom jawaban
    bank2: []           // pilihan planet langkah 2 (tidak habis)
  };

  var elBank = $("bank"), elOrbit = $("orbit"), elBank2 = $("bank2"), elTanya = $("tanyaDaftar");
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut"), pesanSeret = $("pesanSeret");
  var slotOrbit = [], slotJawab = [];

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara"), dengar: $("dengarSoal") });

  // ---------- Gambar ----------
  function buatToken(k) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "token";
    b.dataset.planet = k;
    var w = document.createElement("span"); w.className = "wadah-planet"; w.setAttribute("aria-hidden", "true");
    var p = document.createElement("span"); p.className = "planet p-" + k;
    w.appendChild(p);
    var n = document.createElement("span"); n.className = "nama"; n.textContent = NAMA[k];
    b.append(w, n);
    return b;
  }

  function buatSlot(kode, label, jenis) {
    var s = document.createElement("div");
    s.className = "slot " + jenis;
    s.dataset.kode = kode;
    var atas = document.createElement("div"); atas.className = "slot-atas";
    var kd = document.createElement("span"); kd.className = "gk-kode"; kd.textContent = kode;
    atas.appendChild(kd);
    if (label) { var ke = document.createElement("span"); ke.className = "slot-ke"; ke.textContent = label; atas.appendChild(ke); }
    var isi = document.createElement("div"); isi.className = "slot-isi";
    s.append(atas, isi);
    return s;
  }

  function lubang() { var l = document.createElement("span"); l.className = "lubang"; l.setAttribute("aria-hidden", "true"); return l; }

  function boleh() { return !state.sudahBenar; }

  function gambar() {
    // Tempat planet (langkah 1)
    elBank.innerHTML = "";
    state.bank.forEach(function (k) {
      var t = buatToken(k);
      t.setAttribute("aria-label", NAMA[k] + ", taruh di orbit");
      GK.seret(t, {
        sasaran: ".slot-orbit", boleh: boleh,
        ketuk: function () { taruhOrbit(k, kosongPertama(state.orbit)); },
        lepas: function (tujuan) { if (tujuan) taruhOrbit(k, Number(tujuan.dataset.i)); }
      });
      elBank.appendChild(t);
    });
    if (!state.bank.length) {
      var p = document.createElement("p"); p.className = "kosong"; p.textContent = "Semua planet sudah di orbit.";
      elBank.appendChild(p);
    }
    // Orbit
    slotOrbit.forEach(function (s, i) {
      var isi = s.querySelector(".slot-isi"), k = state.orbit[i];
      isi.innerHTML = "";
      s.classList.toggle("terisi", !!k);
      if (!k) { isi.appendChild(lubang()); s.setAttribute("aria-label", "Orbit " + s.dataset.kode + ", urutan ke-" + (i + 1) + ", kosong"); return; }
      s.setAttribute("aria-label", "Orbit " + s.dataset.kode + ", urutan ke-" + (i + 1) + ": " + NAMA[k]);
      var t = buatToken(k);
      t.setAttribute("aria-label", NAMA[k] + " di orbit " + s.dataset.kode + ", ketuk untuk mengambil");
      GK.seret(t, {
        sasaran: ".slot-orbit, .bank", boleh: boleh,
        ketuk: function () { ambilOrbit(i); },
        lepas: function (tujuan) {
          if (tujuan && tujuan.classList.contains("slot-orbit")) tukarOrbit(i, Number(tujuan.dataset.i));
          else ambilOrbit(i);
        }
      });
      isi.appendChild(t);
    });
    // Jawaban (langkah 2)
    slotJawab.forEach(function (s, i) {
      var isi = s.querySelector(".slot-isi"), k = state.jawab[i];
      isi.innerHTML = "";
      s.classList.toggle("terisi", !!k);
      if (!k) { isi.appendChild(lubang()); return; }
      var t = buatToken(k);
      t.setAttribute("aria-label", NAMA[k] + " di jawaban " + s.dataset.kode + ", ketuk untuk mengambil");
      GK.seret(t, {
        sasaran: ".slot-jawab", boleh: boleh,
        ketuk: function () { ubahJawab(i, null); },
        lepas: function (tujuan) {
          if (tujuan) tukarJawab(i, Number(tujuan.dataset.i));
          else ubahJawab(i, null);
        }
      });
      isi.appendChild(t);
    });
  }

  function kosongPertama(daftar) {
    for (var i = 0; i < daftar.length; i++) if (!daftar[i]) return i;
    return -1;
  }

  function bersihkanTanda(slot) { if (slot) slot.classList.remove("gk-salah", "gk-benar"); }

  // ---------- Aksi langkah 1 ----------
  function taruhOrbit(k, i) {
    if (state.sudahBenar) return;
    if (i < 0 || i >= state.orbit.length) {
      GK.pesan(pesanSeret, "Semua orbit sudah terisi. Ketuk planet di orbit untuk mengambilnya.");
      return;
    }
    var lama = state.orbit[i];
    state.bank = state.bank.filter(function (x) { return x !== k; });
    if (lama) state.bank.push(lama);
    state.orbit[i] = k;
    bersihkanTanda(slotOrbit[i]);
    GK.bunyi.taruh();
    GK.bicara(NAMA[k]);
    gambar();
  }
  function ambilOrbit(i) {
    if (state.sudahBenar || !state.orbit[i]) return;
    state.bank.push(state.orbit[i]);
    state.orbit[i] = null;
    bersihkanTanda(slotOrbit[i]);
    GK.bunyi.ambil();
    gambar();
  }
  function tukarOrbit(i, j) {
    if (state.sudahBenar || i === j) return;
    var t = state.orbit[i]; state.orbit[i] = state.orbit[j]; state.orbit[j] = t;
    bersihkanTanda(slotOrbit[i]); bersihkanTanda(slotOrbit[j]);
    GK.bunyi.taruh();
    gambar();
  }

  // ---------- Aksi langkah 2 ----------
  function ubahJawab(i, k) {
    if (state.sudahBenar || i < 0 || i >= state.jawab.length) return;
    state.jawab[i] = k;
    bersihkanTanda(slotJawab[i]);
    if (k) { GK.bunyi.taruh(); GK.bicara(NAMA[k]); } else GK.bunyi.ambil();
    gambar();
  }
  function tukarJawab(i, j) {
    if (state.sudahBenar || i === j) return;
    var t = state.jawab[i]; state.jawab[i] = state.jawab[j]; state.jawab[j] = t;
    bersihkanTanda(slotJawab[i]); bersihkanTanda(slotJawab[j]);
    GK.bunyi.taruh();
    gambar();
  }
  function gambarBank2() {
    elBank2.innerHTML = "";
    state.bank2.forEach(function (k) {
      var t = buatToken(k);
      t.setAttribute("aria-label", NAMA[k] + ", jadikan jawaban");
      GK.seret(t, {
        sasaran: ".slot-jawab", boleh: boleh,
        ketuk: function () {
          var i = kosongPertama(state.jawab);
          if (i < 0) { GK.pesan(pesanSeret, "Semua jawaban sudah terisi. Ketuk jawaban untuk mengambilnya."); return; }
          ubahJawab(i, k);
        },
        lepas: function (tujuan) { if (tujuan) ubahJawab(Number(tujuan.dataset.i), k); }
      });
      elBank2.appendChild(t);
    });
  }

  // ---------- Soal ----------
  function teksSoal() {
    return "Susun " + state.jumlah + " planet dari yang paling dekat dengan Matahari";
  }
  function ucapSoal() {
    var t = "Susun " + GK.terbilang(state.jumlah) + " planet, dari yang paling dekat dengan Matahari.";
    if (state.pertanyaan.length) t += " Lalu jawab: " + state.pertanyaan.map(function (f) { return f.tanya; }).join(" ");
    GK.bicara(t);
  }

  function pilihPertanyaan() {
    var hasil = [], dipakai = {};
    GK.kocok(FAKTA).forEach(function (f) {
      if (hasil.length < 2 && !dipakai[f.j]) { hasil.push(f); dipakai[f.j] = true; }
    });
    return hasil;
  }

  function soalBaru() {
    state.level = GK.levelAktif() || "1";
    state.jumlah = state.level === "1" ? 4 : 8;
    state.sudahBenar = false;
    var urut = PLANET.slice(0, state.jumlah).map(function (p) { return p.k; });
    var bank;
    do { bank = GK.kocok(urut); } while (bank.join() === urut.join());
    state.bank = bank;
    state.orbit = urut.map(function () { return null; });
    state.pertanyaan = state.level === "3" ? pilihPertanyaan() : [];
    state.jawab = state.pertanyaan.map(function () { return null; });
    state.bank2 = GK.kocok(PLANET.map(function (p) { return p.k; }));

    $("nomor").textContent = state.nomor;
    $("soalTeks").textContent = teksSoal();

    // Orbit A, B, C, ...
    elOrbit.innerHTML = "";
    elOrbit.style.setProperty("--n", state.jumlah);
    slotOrbit = state.orbit.map(function (_, i) {
      var s = buatSlot(KODE[i], "ke-" + (i + 1), "slot-orbit");
      s.dataset.i = i;
      elOrbit.appendChild(s);
      return s;
    });
    // Pertanyaan: kode lanjutan
    elTanya.innerHTML = "";
    slotJawab = state.pertanyaan.map(function (f, i) {
      var baris = document.createElement("div"); baris.className = "tanya";
      var teks = document.createElement("p"); teks.className = "tanya-teks"; teks.style.margin = "0";
      teks.textContent = f.tanya;
      var s = buatSlot(KODE[state.jumlah + i], "", "slot-jawab");
      s.dataset.i = i;
      s.setAttribute("aria-label", "Jawaban " + KODE[state.jumlah + i] + ": " + f.tanya);
      baris.append(teks, s);
      elTanya.appendChild(baris);
      return s;
    });
    $("langkah2").hidden = !state.pertanyaan.length;
    gambarBank2();

    GK.hapusTanda(document, umpan);
    pesanSeret.hidden = true;
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
    gambar();
  }

  function kosongkan() {
    if (state.sudahBenar) return;
    state.orbit.forEach(function (k) { if (k) state.bank.push(k); });
    state.orbit = state.orbit.map(function () { return null; });
    state.jawab = state.jawab.map(function () { return null; });
    GK.hapusTanda(document, umpan);
    GK.bunyi.ambil();
    gambar();
  }

  // ---------- Cek ----------
  function cek() {
    if (state.sudahBenar) return;
    var hasil = {}, el = {}, nama = {};
    state.orbit.forEach(function (k, i) {
      var kd = KODE[i];
      hasil[kd] = k === PLANET[i].k;
      el[kd] = slotOrbit[i];
      nama[kd] = "urutan ke-" + (i + 1);
    });
    state.pertanyaan.forEach(function (f, i) {
      var kd = KODE[state.jumlah + i];
      hasil[kd] = state.jawab[i] === f.j;
      el[kd] = slotJawab[i];
      nama[kd] = f.singkat;
    });
    var urutanNama = PLANET.slice(0, state.jumlah).map(function (p) { return p.nama; });
    var ucap = "Hebat, benar! Urutannya: " + urutanNama.join(", ") + ".";
    var pesan = "🎉 Hebat! Urutan planet sudah benar.";
    if (state.pertanyaan.length) {
      pesan = "🎉 Hebat! Urutan planet dan jawabannya benar.";
      ucap += " " + state.pertanyaan.map(function (f) { return f.singkat.charAt(0).toUpperCase() + f.singkat.slice(1) + " adalah " + NAMA[f.j] + "."; }).join(" ");
    }
    var benar = GK.nilai({ hasil: hasil, el: el, nama: nama, umpan: umpan, pesanBenar: pesan, ucapBenar: ucap });
    if (benar) {
      state.sudahBenar = true;
      state.skor++;
      $("skor").textContent = state.skor;
      tombolCek.hidden = true;
      tombolLanjut.hidden = false;
      tombolLanjut.focus({ preventScroll: true });
    }
    return benar;
  }

  // ---------- Tombol ----------
  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    ucapSoal();
  });
  $("ulang").addEventListener("click", kosongkan);
  $("dengarSoal").addEventListener("click", ucapSoal);
  GK.level("tata-surya", function () { soalBaru(); ucapSoal(); });

  soalBaru();

  // Untuk uji otomatis
  window.__game = {
    state: state, cek: cek, soalBaru: soalBaru, kosongkan: kosongkan,
    taruhOrbit: taruhOrbit, ambilOrbit: ambilOrbit, tukarOrbit: tukarOrbit, ubahJawab: ubahJawab,
    urutanBenar: function () { return PLANET.slice(0, state.jumlah).map(function (p) { return p.k; }); }
  };
})();
