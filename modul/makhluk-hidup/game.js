// Game Makhluk Hidup, 3 level:
// 1 Menyimak: dengarkan teks, kelompokkan gambar ke A (makhluk hidup) / B (bukan), pilih tempat di C.
// 2 Membaca: lengkapi bacaan, seret kata ke tempat kosong A, B, C.
// 3 Menulis: tulis kalimat dari gambar. A kapital, B titik, C kata dari gambar, D paling sedikit 3 kata.
(function () {
  "use strict";

  var GK = window.GameKit, MH = window.MH;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }

  var state = { level: "simak", nomor: 1, skor: 0, sudahBenar: false };
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut");

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });

  function daftarKata(arr) {
    if (arr.length === 1) return arr[0];
    return arr.slice(0, -1).join(", ") + ", dan " + arr[arr.length - 1];
  }

  // =============== LEVEL 1: MENYIMAK ===============
  var TEMPAT = ["taman", "halaman rumah", "kebun", "halaman sekolah"];
  var POOL_HIDUP = ["kucing", "ayam", "kupu-kupu", "burung", "kelinci", "semut", "pohon", "bunga", "rumput"];
  var POOL_TIDAK = ["batu", "bola", "sepeda", "kursi", "buku", "pensil", "payung", "tas", "boneka", "jam"];
  var simak = { tempat: "", benda: [], kalimat: [], pilihTempat: null, terpilih: null };
  var bankSimak = $("bankSimak"), kotakA = $("kotakA"), kotakB = $("kotakB");

  function soalSimak() {
    var nHidup = GK.acak(3, 4);
    var hidup = GK.kocok(POOL_HIDUP.slice()).slice(0, nHidup);
    var tidak = GK.kocok(POOL_TIDAK.slice()).slice(0, 6 - nHidup);
    var semua = GK.kocok(hidup.concat(tidak));
    simak.tempat = TEMPAT[GK.acak(0, TEMPAT.length - 1)];
    simak.benda = semua;
    var namaSemua = semua.map(function (k) { return MH.BENDA[k].nama; });
    simak.kalimat = [
      "Hari ini aku bermain di " + simak.tempat + ".",
      "Di sana ada " + daftarKata(namaSemua.slice(0, 3)) + ".",
      "Ada juga " + daftarKata(namaSemua.slice(3)) + ".",
      "Mana yang makhluk hidup?"
    ];
    $("teksSimak").textContent = simak.kalimat.join(" ");
    $("teksSimak").hidden = true;
    $("lihatSimak").setAttribute("aria-pressed", "false");
    $("lihatSimak").textContent = "👀 Lihat teks";

    bankSimak.innerHTML = "";
    kotakA.querySelector(".isi-kotak").innerHTML = "";
    kotakB.querySelector(".isi-kotak").innerHTML = "";
    simak.terpilih = null;
    semua.forEach(function (k) {
      var b = MH.BENDA[k];
      var kartu = el("button", "kartu-benda");
      kartu.type = "button";
      kartu.setAttribute("data-k", k);
      kartu.setAttribute("aria-label", b.nama);
      kartu.append(MH.gambar(k), el("span", "nama", b.nama));
      GK.seret(kartu, {
        sasaran: ".kotak-kelompok, .bank",
        boleh: function () { return !state.sudahBenar; },
        ketuk: function () { ketukBenda(kartu); },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanSimak"), "Taruh gambarnya di kotak A atau B ya.", null); return; }
          taruhBenda(kartu, tujuan);
        }
      });
      bankSimak.append(kartu);
    });

    simak.pilihTempat = null;
    var wadah = $("tempat");
    wadah.querySelectorAll(".chip").forEach(function (c) { c.remove(); });
    GK.kocok(TEMPAT.slice()).forEach(function (t) {
      var c = el("button", "chip chip-tempat", MH.kapital(t));
      c.type = "button";
      c.setAttribute("aria-pressed", "false");
      c.setAttribute("data-t", t);
      c.addEventListener("click", function () {
        if (state.sudahBenar) return;
        simak.pilihTempat = t;
        wadah.classList.remove("gk-salah", "gk-benar");
        wadah.querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", String(x === c)); });
        GK.bunyi.taruh();
      });
      wadah.append(c);
    });
  }

  function taruhBenda(kartu, tujuan) {
    kartu.classList.remove("terpilih");
    simak.terpilih = null;
    var wadah = tujuan.classList.contains("bank") ? bankSimak : tujuan.querySelector(".isi-kotak");
    if (kartu.parentNode === wadah) return;
    wadah.append(kartu);
    [kotakA, kotakB].forEach(function (k) { k.classList.remove("gk-salah", "gk-benar"); });
    if (wadah === bankSimak) GK.bunyi.ambil(); else GK.bunyi.taruh();
    GK.animasi(kartu, [{ transform: "scale(.8)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 240 });
    GK.bicara(MH.BENDA[kartu.getAttribute("data-k")].nama, 20);
  }

  function ketukBenda(kartu) {
    if (state.sudahBenar) return;
    if (kartu.parentNode !== bankSimak) { taruhBenda(kartu, bankSimak); return; }
    var sudah = simak.terpilih === kartu;
    bankSimak.querySelectorAll(".kartu-benda").forEach(function (x) { x.classList.remove("terpilih"); });
    simak.terpilih = sudah ? null : kartu;
    if (!sudah) { kartu.classList.add("terpilih"); GK.bunyi.klik(); }
  }

  [kotakA, kotakB].forEach(function (kotak) {
    function pilih(e) {
      if (state.sudahBenar || !simak.terpilih) return;
      if (e.target.closest(".kartu-benda")) return;
      taruhBenda(simak.terpilih, kotak);
    }
    kotak.addEventListener("click", pilih);
    kotak.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pilih(e); } });
  });

  function ucapSimak() { MH.bacakanUrut(simak.kalimat); }
  $("dengarSimak").addEventListener("click", ucapSimak);
  $("lihatSimak").addEventListener("click", function () {
    var t = $("teksSimak"), lihat = t.hidden;
    t.hidden = !lihat;
    this.setAttribute("aria-pressed", String(lihat));
    this.textContent = lihat ? "🙈 Sembunyikan teks" : "👀 Lihat teks";
  });

  function isiKotak(kotak) {
    return Array.prototype.map.call(kotak.querySelectorAll(".kartu-benda"), function (k) { return k.getAttribute("data-k"); });
  }

  function cekSimak() {
    var a = isiKotak(kotakA), b = isiKotak(kotakB);
    var semuaHidup = simak.benda.filter(function (k) { return MH.BENDA[k].hidup; });
    var semuaTidak = simak.benda.filter(function (k) { return !MH.BENDA[k].hidup; });
    var hasil = {
      A: a.length === semuaHidup.length && a.every(function (k) { return MH.BENDA[k].hidup; }),
      B: b.length === semuaTidak.length && b.every(function (k) { return !MH.BENDA[k].hidup; }),
      C: simak.pilihTempat === simak.tempat
    };
    // Gambar yang salah kotak ikut diberi tanda
    document.querySelectorAll(".kotak-kelompok .kartu-benda").forEach(function (k) {
      var hidup = MH.BENDA[k.getAttribute("data-k")].hidup;
      var diA = k.closest(".kotak-kelompok") === kotakA;
      k.classList.toggle("salah-kotak", hidup !== diA);
    });
    var namaHidup = daftarKata(semuaHidup.map(function (k) { return MH.BENDA[k].nama; }));
    var ok = GK.nilai({
      hasil: hasil,
      el: { A: kotakA, B: kotakB, C: $("tempat") },
      nama: { A: "kotak makhluk hidup", B: "kotak bukan makhluk hidup", C: "tempat" },
      umpan: umpan,
      pesanBenar: "🎉 Benar! Makhluk hidupnya: " + namaHidup + ".",
      ucapBenar: "Hebat! Makhluk hidupnya adalah " + namaHidup + ".",
      pesanSalah: bankSimak.children.length ? "Masih ada gambar yang belum ditaruh. Yang belum tepat: " : null
    });
    return ok;
  }

  // =============== LEVEL 2: MEMBACA ===============
  // [kata] = tempat kosong. lain = kata pengecoh.
  var RUMPANG = [
    { judul: "Kucing Rina", kunci: "kucing", teks: "Ini kucing Rina. Kucing itu makan [ikan]. Kucing itu juga [minum] air. Kucing [bernapas] dengan hidung. Kucing adalah makhluk hidup.", lain: ["batu", "berenang"] },
    { judul: "Pohon Mangga", kunci: "pohon", teks: "Ada pohon mangga di halaman sekolah. Pohon itu [tumbuh] tinggi. Daunnya [hijau] dan lebat. Pohon mangga juga butuh [air]. Pohon adalah makhluk hidup.", lain: ["berlari", "kursi"] },
    { judul: "Ayam Pak Budi", kunci: "ayam", teks: "Pak Budi memelihara ayam. Ayam makan [jagung]. Ayam [bertelur] di kandang. Telur itu menetas menjadi anak [ayam].", lain: ["batu", "berenang"] },
    { judul: "Ikan di Kolam", kunci: "ikan", teks: "Ikan hidup di dalam [air]. Ikan [berenang] dengan siripnya. Ikan bernapas dengan [insang].", lain: ["kaki", "berlari"] },
    { judul: "Bunga di Taman", kunci: "bunga", teks: "Bunga mawar tumbuh di taman. Bunga itu [harum]. Setiap pagi Ani [menyiram] bunga. Bunga butuh air dan [cahaya] matahari.", lain: ["berlari", "bola"] },
    { judul: "Kupu-kupu", kunci: "kupu-kupu", teks: "Kupu-kupu [terbang] di taman. Kupu-kupu hinggap di [bunga]. Kupu-kupu berasal dari [ulat].", lain: ["berenang", "meja"] },
    { judul: "Kelinci Dodi", kunci: "kelinci", teks: "Kelinci Dodi berbulu putih. Kelinci suka makan [wortel]. Kelinci [melompat] ke sana kemari. Kelinci tumbuh menjadi [besar].", lain: ["batu", "terbang"] },
    { judul: "Batu di Sungai", kunci: "batu", teks: "Di tepi sungai ada [batu] besar. Batu itu keras dan tidak [bernapas]. Batu bukan makhluk [hidup].", lain: ["kucing", "daun"] }
  ];
  var KODE = ["A", "B", "C", "D"];
  var baca = { soal: null, jawaban: [], isi: [], slot: [], urut: GK.kocok(RUMPANG.slice()), pos: -1 };
  var teksRumpang = $("teksRumpang"), bankKata = $("bankKata");

  function soalBaca() {
    baca.pos = (baca.pos + 1) % baca.urut.length;
    var s = baca.urut[baca.pos];
    baca.soal = s;
    baca.jawaban = [];
    baca.slot = [];
    $("judulBaca").textContent = s.judul;
    var ikon = $("ikonBaca");
    ikon.innerHTML = "";
    ikon.append(MH.gambar(s.kunci));
    teksRumpang.innerHTML = "";
    s.teks.split(/(\[[^\]]+\])/).forEach(function (bag) {
      var m = bag.match(/^\[(.+)\]$/);
      if (!m) { teksRumpang.append(bag); return; }
      var i = baca.jawaban.length;
      baca.jawaban.push(m[1]);
      var slot = el("button", "rumpang");
      slot.type = "button";
      slot.setAttribute("data-i", i);
      slot.append(el("span", "gk-kode", KODE[i]), el("span", "isi-rumpang", "……"));
      slot.addEventListener("click", function () {
        if (state.sudahBenar || baca.isi[i] == null) return;
        isiRumpang(i, null);
        GK.bunyi.ambil();
      });
      baca.slot.push(slot);
      teksRumpang.append(slot);
    });
    baca.isi = baca.jawaban.map(function () { return null; });

    bankKata.innerHTML = "";
    GK.kocok(baca.jawaban.concat(s.lain)).forEach(function (k, n) {
      var c = el("button", "chip kartu-kata", k);
      c.type = "button";
      c.setAttribute("data-id", n);
      GK.seret(c, {
        sasaran: ".rumpang",
        boleh: function () { return !state.sudahBenar && !c.classList.contains("dipakai"); },
        ketuk: function () {
          var kosong = baca.isi.indexOf(null);
          if (kosong < 0) { GK.pesan($("pesanBaca"), "Semua tempat sudah terisi. Ketuk tempat yang mau diganti.", null); return; }
          pasangKata(kosong, c);
        },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanBaca"), "Taruh kata di tempat kosong yang bertanda A, B, atau C.", null); return; }
          pasangKata(Number(tujuan.getAttribute("data-i")), c);
        }
      });
      bankKata.append(c);
    });
  }

  function pasangKata(i, chip) {
    if (state.sudahBenar || chip.classList.contains("dipakai")) return;
    isiRumpang(i, chip);
    GK.bunyi.taruh();
    GK.bicara(chip.textContent, 20);
  }

  function isiRumpang(i, chip) {
    var lama = baca.isi[i];
    if (lama) lama.classList.remove("dipakai");
    baca.isi[i] = chip;
    var slot = baca.slot[i];
    slot.classList.remove("gk-salah", "gk-benar");
    slot.classList.toggle("terisi", !!chip);
    slot.querySelector(".isi-rumpang").textContent = chip ? chip.textContent : "……";
    if (chip) {
      chip.classList.add("dipakai");
      GK.animasi(slot, [{ transform: "scale(.9)" }, { transform: "scale(1.05)" }, { transform: "scale(1)" }], { duration: 240 });
    }
  }

  function kalimatBaca(denganJawaban) {
    var i = 0;
    return baca.soal.teks.replace(/\[([^\]]+)\]/g, function (_, k) {
      var isi = baca.isi[i++];
      return denganJawaban ? k : (isi ? isi.textContent : "titik titik");
    });
  }
  $("dengarBaca").addEventListener("click", function () {
    MH.bacakanUrut(kalimatBaca(false).match(/[^.!?]+[.!?]/g).map(function (s) { return s.trim(); }));
  });

  function cekBaca() {
    var hasil = {}, elmn = {}, nama = {};
    baca.jawaban.forEach(function (j, i) {
      hasil[KODE[i]] = !!baca.isi[i] && baca.isi[i].textContent === j;
      elmn[KODE[i]] = baca.slot[i];
      nama[KODE[i]] = "tempat kosong ke-" + (i + 1);
    });
    var ok = GK.nilai({
      hasil: hasil, el: elmn, nama: nama, umpan: umpan,
      pesanBenar: "🎉 Benar! Sekarang baca bacaannya dengan suara keras.",
      ucapBenar: null
    });
    if (ok) setTimeout(function () {
      MH.bacakanUrut(kalimatBaca(true).match(/[^.!?]+[.!?]/g).map(function (s) { return s.trim(); }));
    }, 900);
    return ok;
  }

  // =============== LEVEL 3: MENULIS ===============
  var tulis = { soal: null, urut: GK.kocok(MH.TULIS.slice()), pos: -1, hurufBesar: false };
  var isian = $("isianTulis");

  function soalTulis() {
    tulis.pos = (tulis.pos + 1) % tulis.urut.length;
    var s = tulis.urut[tulis.pos];
    tulis.soal = s;
    var g = $("gbrTulis");
    g.innerHTML = "";
    g.append(MH.gambar(s.kunci));
    $("kataTulis").textContent = s.kunci;
    document.querySelector(".kata-c").textContent = s.kunci;
    isian.value = "";
    isian.disabled = false;
    $("kartuSalin").hidden = true;
    buatKataBantu();
  }

  function buatKataBantu() {
    var wadah = $("kataBantu");
    wadah.innerHTML = "";
    tulis.hurufBesar = false;
    var besar = el("button", "chip chip-alat", "⇧ Huruf besar");
    besar.type = "button";
    besar.setAttribute("aria-pressed", "false");
    besar.addEventListener("click", function () {
      tulis.hurufBesar = !tulis.hurufBesar;
      besar.setAttribute("aria-pressed", String(tulis.hurufBesar));
      GK.bunyi.klik();
    });
    wadah.append(besar);
    GK.kocok(tulis.soal.kata.slice()).forEach(function (k) {
      var c = el("button", "chip", k);
      c.type = "button";
      c.addEventListener("click", function () {
        if (state.sudahBenar) return;
        var kata = tulis.hurufBesar ? MH.kapital(k) : k;
        var v = isian.value.replace(/\s+$/, "");
        isian.value = (v ? v + " " : "") + kata;
        tulis.hurufBesar = false;
        besar.setAttribute("aria-pressed", "false");
        GK.bunyi.taruh();
        GK.bicara(k, 20);
        hapusTandaTulis();
      });
      wadah.append(c);
    });
    var titik = el("button", "chip chip-alat", ".");
    titik.type = "button";
    titik.setAttribute("aria-label", "Tanda titik");
    titik.addEventListener("click", function () {
      if (state.sudahBenar) return;
      isian.value = isian.value.replace(/\s+$/, "") + ".";
      GK.bunyi.taruh();
      hapusTandaTulis();
    });
    var hapus = el("button", "chip chip-alat", "⌫ Hapus kata");
    hapus.type = "button";
    hapus.addEventListener("click", function () {
      if (state.sudahBenar) return;
      isian.value = isian.value.replace(/\s*\S+\s*$/, "");
      GK.bunyi.ambil();
      hapusTandaTulis();
    });
    wadah.append(titik, hapus);
  }

  function hapusTandaTulis() {
    document.querySelectorAll("#syarat li, #isianTulis").forEach(function (x) { x.classList.remove("gk-salah", "gk-benar"); });
  }
  isian.addEventListener("input", hapusTandaTulis);
  isian.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); cek(); } });

  function cekTulis() {
    var hasil = MH.periksaKalimat(isian.value, tulis.soal.kunci);
    var li = function (k) { return document.querySelector('#syarat li[data-k="' + k + '"]'); };
    var teks = isian.value.trim();
    var ok = GK.nilai({
      hasil: hasil,
      el: { A: li("A"), B: li("B"), C: li("C"), D: li("D") },
      nama: { A: "huruf kapital di awal", B: "tanda titik di akhir", C: "kata “" + tulis.soal.kunci + "”", D: "paling sedikit 3 kata" },
      umpan: umpan,
      pesanBenar: "🎉 Benar! " + teks,
      ucapBenar: "Bagus! " + teks
    });
    isian.classList.toggle("gk-benar", ok);
    isian.classList.toggle("gk-salah", !ok);
    if (ok) {
      isian.disabled = true;
      $("kartuSalin").hidden = false;
      $("garisTulis").textContent = teks;
      MH.garisTulis($("garisTulis"));
    }
    return ok;
  }
  window.addEventListener("resize", function () {
    if (!$("kartuSalin").hidden && !$("lv-tulis").hidden) MH.garisTulis($("garisTulis"));
  });

  // =============== Bersama ===============
  var SUB = {
    simak: "Dengarkan teks, lalu kelompokkan makhluk hidup.",
    baca: "Lengkapi bacaan, lalu bacalah dengan suara keras.",
    tulis: "Tulis kalimat dari gambar dengan huruf kapital dan titik."
  };

  function soalBaru() {
    MH.hentikanBacaan();
    state.level = GK.levelAktif() || "simak";
    state.sudahBenar = false;
    ["simak", "baca", "tulis"].forEach(function (l) { $("lv-" + l).hidden = l !== state.level; });
    $("subJudul").textContent = SUB[state.level];
    document.querySelectorAll(".nomor").forEach(function (n) { n.textContent = state.nomor; });
    GK.hapusTanda(document.querySelector("main"), umpan);
    if (state.level === "simak") soalSimak();
    else if (state.level === "baca") soalBaca();
    else soalTulis();
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
  }

  function cek() {
    if (state.sudahBenar) return true;
    var ok = state.level === "simak" ? cekSimak() : state.level === "baca" ? cekBaca() : cekTulis();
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
    if (state.level === "simak") {
      document.querySelectorAll(".kotak-kelompok .kartu-benda").forEach(function (k) { k.classList.remove("salah-kotak"); bankSimak.append(k); });
      simak.pilihTempat = null;
      $("tempat").querySelectorAll(".chip").forEach(function (x) { x.setAttribute("aria-pressed", "false"); });
    } else if (state.level === "baca") {
      baca.isi.forEach(function (_, i) { isiRumpang(i, null); });
    } else {
      isian.value = "";
      hapusTandaTulis();
    }
    GK.bunyi.klik();
  }

  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    if (state.level === "simak") setTimeout(ucapSimak, 400);
  });
  $("ulang").addEventListener("click", kosongkan);

  GK.level("makhluk", function () { soalBaru(); if (state.level === "simak") ucapSimak(); });
  soalBaru();

  // Untuk uji otomatis
  window.__game = { state: state, cek: cek, soalBaru: soalBaru, simak: simak, baca: baca, tulis: tulis, taruhBenda: taruhBenda, pasangKata: pasangKata, kosongkan: kosongkan };
})();
