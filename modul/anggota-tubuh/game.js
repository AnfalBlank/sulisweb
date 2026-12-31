// Game Anggota Tubuh & Pancaindra, 3 level:
// 1 Nama tubuh: seret nama ke kotak A–E yang menunjuk bagian tubuh di gambar.
// 2 Pancaindra: seret gambar benda ke alat indranya. A mata, B telinga, C hidung, D lidah, E kulit.
// 3 Kalimat: lengkapi tiga kalimat dengan nama bagian tubuh di tempat kosong A, B, C.
(function () {
  "use strict";

  var GK = window.GameKit, TB = window.TB;
  var $ = function (id) { return document.getElementById(id); };
  function el(tag, kelas, teks) {
    var e = document.createElement(tag);
    if (kelas) e.className = kelas;
    if (teks != null) e.textContent = teks;
    return e;
  }

  var KODE = ["A", "B", "C", "D", "E"];
  var state = { level: "tubuh", nomor: 1, skor: 0, sudahBenar: false };
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut");

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });

  function daftarKata(arr) {
    if (arr.length === 1) return arr[0];
    return arr.slice(0, -1).join(", ") + ", dan " + arr[arr.length - 1];
  }

  // =============== LEVEL 1: NAMA ANGGOTA TUBUH ===============
  var gambar = TB.buatTubuh();
  var wadahGambar = $("tubuhGame");
  wadahGambar.append(gambar.svg);
  var tubuh = { bagian: [], isi: [], slot: [], tanda: [], terpilih: null };
  var slotDaftar = $("slotDaftar"), bankNama = $("bankNama");
  var JARAK_MIN = 42; // agar huruf di gambar tidak bertumpuk

  function pilihBagian() {
    var calon = GK.kocok(TB.URUT.filter(function (b) { return b !== "lidah"; }));
    var hasil = [];
    calon.forEach(function (b) {
      if (hasil.length >= 5) return;
      var p = TB.BAGIAN[b];
      var jauh = hasil.every(function (h) {
        var q = TB.BAGIAN[h];
        return Math.hypot(p.ax - q.ax, p.ay - q.ay) >= JARAK_MIN;
      });
      if (jauh) hasil.push(b);
    });
    // Urut dari atas ke bawah supaya A di atas
    return hasil.sort(function (a, b) { return TB.BAGIAN[a].ay - TB.BAGIAN[b].ay; });
  }

  function soalTubuh() {
    tubuh.bagian = pilihBagian();
    tubuh.isi = tubuh.bagian.map(function () { return null; });
    tubuh.slot = []; tubuh.tanda = []; tubuh.terpilih = null;
    gambar.padam();
    wadahGambar.querySelectorAll(".tanda-tubuh").forEach(function (t) { t.remove(); });
    slotDaftar.innerHTML = "";
    bankNama.innerHTML = "";

    tubuh.bagian.forEach(function (bag, i) {
      var b = TB.BAGIAN[bag];
      var tanda = el("button", "tanda-tubuh", KODE[i]);
      tanda.type = "button";
      tanda.setAttribute("data-i", i);
      tanda.setAttribute("aria-label", "Huruf " + KODE[i] + " di gambar");
      tanda.style.left = (b.ax / 300 * 100) + "%";
      tanda.style.top = (b.ay / 400 * 100) + "%";
      tanda.addEventListener("click", function () { ketukSlot(i); });
      wadahGambar.append(tanda);
      tubuh.tanda.push(tanda);

      var slot = el("button", "slot-nama");
      slot.type = "button";
      slot.setAttribute("data-i", i);
      slot.setAttribute("aria-label", "Kotak " + KODE[i]);
      slot.append(el("span", "gk-kode", KODE[i]), el("span", "isi-slot", "……"));
      slot.addEventListener("click", function () { ketukSlot(i); });
      slotDaftar.append(slot);
      tubuh.slot.push(slot);
    });

    var lain = GK.kocok(TB.URUT.filter(function (b) { return tubuh.bagian.indexOf(b) < 0; })).slice(0, 2);
    GK.kocok(tubuh.bagian.concat(lain)).forEach(function (bag) {
      var c = el("button", "chip kartu-kata", TB.BAGIAN[bag].nama);
      c.type = "button";
      c.setAttribute("data-bag", bag);
      GK.seret(c, {
        sasaran: ".slot-nama, .tanda-tubuh",
        boleh: function () { return !state.sudahBenar && !c.classList.contains("dipakai"); },
        ketuk: function () { pilihNama(c); },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanTubuh"), "Taruh nama di kotak A sampai E, atau di huruf pada gambar.", null); return; }
          pasangNama(Number(tujuan.getAttribute("data-i")), c);
        }
      });
      bankNama.append(c);
    });
  }

  function pilihNama(chip) {
    if (state.sudahBenar || chip.classList.contains("dipakai")) return;
    var sudah = tubuh.terpilih === chip;
    bankNama.querySelectorAll(".kartu-kata").forEach(function (x) { x.classList.remove("terpilih"); });
    tubuh.terpilih = sudah ? null : chip;
    if (!sudah) { chip.classList.add("terpilih"); GK.bunyi.klik(); GK.bicara(chip.textContent, 20); }
  }

  function ketukSlot(i) {
    if (state.sudahBenar) return;
    if (tubuh.terpilih) { pasangNama(i, tubuh.terpilih); return; }
    if (tubuh.isi[i]) { isiSlot(i, null); GK.bunyi.ambil(); return; }
    GK.pesan($("pesanTubuh"), "Ketuk dulu salah satu nama, lalu ketuk kotaknya.", null);
  }

  function pasangNama(i, chip) {
    if (state.sudahBenar || chip.classList.contains("dipakai")) return;
    isiSlot(i, chip);
    GK.bunyi.taruh();
    GK.bicara(chip.textContent, 20);
  }

  function isiSlot(i, chip) {
    var lama = tubuh.isi[i];
    if (lama) lama.classList.remove("dipakai");
    tubuh.isi[i] = chip;
    if (chip) { chip.classList.remove("terpilih"); chip.classList.add("dipakai"); }
    if (tubuh.terpilih === chip) tubuh.terpilih = null;
    var slot = tubuh.slot[i], tanda = tubuh.tanda[i];
    [slot, tanda].forEach(function (x) { x.classList.remove("gk-salah", "gk-benar"); x.classList.toggle("terisi", !!chip); });
    slot.querySelector(".isi-slot").textContent = chip ? chip.textContent : "……";
    if (chip) GK.animasi(slot, [{ transform: "scale(.9)" }, { transform: "scale(1.05)" }, { transform: "scale(1)" }], { duration: 240 });
  }

  function cekTubuh() {
    var hasil = {}, elmn = {}, nama = {};
    tubuh.bagian.forEach(function (bag, i) {
      hasil[KODE[i]] = !!tubuh.isi[i] && tubuh.isi[i].getAttribute("data-bag") === bag;
      elmn[KODE[i]] = tubuh.slot[i];
      nama[KODE[i]] = tubuh.isi[i] ? "bukan " + tubuh.isi[i].textContent.toLowerCase() : "masih kosong";
    });
    var namaSemua = tubuh.bagian.map(function (b) { return TB.BAGIAN[b].nama.toLowerCase(); });
    var ok = GK.nilai({
      hasil: hasil, el: elmn, nama: nama, umpan: umpan,
      pesanBenar: "🎉 Benar! Itu " + daftarKata(namaSemua) + ".",
      ucapBenar: "Hebat! Itu " + daftarKata(namaSemua) + ".",
      pesanSalah: tubuh.isi.indexOf(null) >= 0 ? "Masih ada kotak yang kosong. Yang belum tepat: " : null
    });
    // Huruf di gambar ikut berwarna hijau/merah (tanpa getar, agar tetap di tempatnya)
    tubuh.tanda.forEach(function (t, i) {
      t.classList.remove("gk-salah", "gk-benar");
      t.classList.add(hasil[KODE[i]] ? "gk-benar" : "gk-salah");
    });
    if (ok) tubuh.bagian.forEach(function (b) { gambar.nyalakan(b, { tambah: true }); });
    return ok;
  }

  // =============== LEVEL 2: PANCAINDRA ===============
  var URUT_INDRA = ["mata", "telinga", "hidung", "lidah", "kulit"];
  var indra = { benda: [], terpilih: null, kotak: {} };
  var bankBenda = $("bankBenda"), wadahKotak = $("kotakIndra");

  URUT_INDRA.forEach(function (k, i) {
    var d = TB.indra(k);
    var kotak = el("div", "kotak-alat");
    kotak.setAttribute("data-indra", k);
    kotak.setAttribute("role", "button");
    kotak.setAttribute("tabindex", "0");
    kotak.setAttribute("aria-label", "Kotak " + KODE[i] + ", " + k + " untuk " + d.kerja);
    var kepala = el("p", "kepala-alat");
    kepala.append(el("span", "gk-kode", KODE[i]), el("span", "em", d.emoji), el("span", null, TB.kapital(k)), el("small", null, "untuk " + d.kerja));
    kotak.append(kepala, el("div", "isi-alat"));
    function pilih(e) {
      if (state.sudahBenar || !indra.terpilih) return;
      if (e.target.closest(".kartu-benda")) return;
      taruhBenda(indra.terpilih, kotak);
    }
    kotak.addEventListener("click", pilih);
    kotak.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pilih(e); } });
    indra.kotak[k] = kotak;
    wadahKotak.append(kotak);
  });

  function soalIndra() {
    var pilih = URUT_INDRA.map(function (k) {
      return GK.kocok(TB.BENDA.filter(function (b) { return b.indra === k; }))[0];
    });
    var sisa = TB.BENDA.filter(function (b) { return pilih.indexOf(b) < 0; });
    pilih.push(GK.kocok(sisa)[0]);
    indra.benda = GK.kocok(pilih);
    indra.terpilih = null;
    bankBenda.innerHTML = "";
    URUT_INDRA.forEach(function (k) { indra.kotak[k].querySelector(".isi-alat").innerHTML = ""; });
    indra.benda.forEach(function (b) {
      var kartu = el("button", "kartu-benda");
      kartu.type = "button";
      kartu.setAttribute("data-k", b.k);
      kartu.setAttribute("aria-label", b.nama);
      kartu.append(el("span", "em", b.emoji), el("span", "nama", b.nama));
      GK.seret(kartu, {
        sasaran: ".kotak-alat, #bankBenda",
        boleh: function () { return !state.sudahBenar; },
        ketuk: function () { ketukBenda(kartu); },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanIndra"), "Taruh gambarnya di kotak A sampai E ya.", null); return; }
          taruhBenda(kartu, tujuan);
        }
      });
      bankBenda.append(kartu);
    });
  }

  function bendaDari(kartu) {
    var k = kartu.getAttribute("data-k");
    return TB.BENDA.filter(function (b) { return b.k === k; })[0];
  }

  function taruhBenda(kartu, tujuan) {
    kartu.classList.remove("terpilih", "salah-kotak");
    indra.terpilih = null;
    var wadah = tujuan === bankBenda ? bankBenda : tujuan.querySelector(".isi-alat");
    if (kartu.parentNode === wadah) return;
    wadah.append(kartu);
    URUT_INDRA.forEach(function (k) { indra.kotak[k].classList.remove("gk-salah", "gk-benar"); });
    if (wadah === bankBenda) GK.bunyi.ambil(); else GK.bunyi.taruh();
    GK.animasi(kartu, [{ transform: "scale(.8)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 240 });
    GK.bicara(bendaDari(kartu).nama, 20);
  }

  function ketukBenda(kartu) {
    if (state.sudahBenar) return;
    if (kartu.parentNode !== bankBenda) { taruhBenda(kartu, bankBenda); return; }
    var sudah = indra.terpilih === kartu;
    bankBenda.querySelectorAll(".kartu-benda").forEach(function (x) { x.classList.remove("terpilih"); });
    indra.terpilih = sudah ? null : kartu;
    if (!sudah) { kartu.classList.add("terpilih"); GK.bunyi.klik(); GK.bicara(bendaDari(kartu).nama, 20); }
  }

  function cekIndra() {
    var hasil = {}, elmn = {}, nama = {};
    URUT_INDRA.forEach(function (k, i) {
      var kotak = indra.kotak[k];
      var isi = Array.prototype.map.call(kotak.querySelectorAll(".kartu-benda"), bendaDari);
      var harus = indra.benda.filter(function (b) { return b.indra === k; });
      hasil[KODE[i]] = isi.length === harus.length && isi.every(function (b) { return b.indra === k; });
      elmn[KODE[i]] = kotak;
      nama[KODE[i]] = k;
    });
    document.querySelectorAll(".kotak-alat .kartu-benda").forEach(function (kartu) {
      kartu.classList.toggle("salah-kotak", bendaDari(kartu).indra !== kartu.closest(".kotak-alat").getAttribute("data-indra"));
    });
    return GK.nilai({
      hasil: hasil, el: elmn, nama: nama, umpan: umpan,
      pesanBenar: "🎉 Benar! Semua gambar sudah di alat indra yang tepat.",
      ucapBenar: "Hebat! Semua sudah tepat.",
      pesanSalah: bankBenda.children.length ? "Masih ada gambar yang belum ditaruh. Yang belum tepat: " : null
    });
  }

  // =============== LEVEL 3: LENGKAPI KALIMAT ===============
  var kalimat = { soal: [], jawaban: [], isi: [], slot: [] };
  var daftarKalimat = $("daftarKalimat"), bankKalimat = $("bankKalimat");
  var SEMUA_KATA = TB.URUT.concat("kulit");

  function soalKalimat() {
    var dipakai = {};
    kalimat.soal = [];
    GK.kocok(TB.KALIMAT).forEach(function (t) {
      if (kalimat.soal.length >= 3) return;
      var j = t.match(/\[([^\]]+)\]/)[1];
      if (dipakai[j]) return;
      dipakai[j] = true;
      kalimat.soal.push(t);
    });
    kalimat.jawaban = []; kalimat.slot = [];
    daftarKalimat.innerHTML = "";
    kalimat.soal.forEach(function (t, i) {
      var li = el("li");
      t.split(/(\[[^\]]+\])/).forEach(function (bag) {
        var m = bag.match(/^\[(.+)\]$/);
        if (!m) { if (bag) li.append(bag); return; }
        kalimat.jawaban.push(m[1]);
        var slot = el("button", "rumpang");
        slot.type = "button";
        slot.setAttribute("data-i", i);
        slot.setAttribute("aria-label", "Tempat kosong " + KODE[i]);
        slot.append(el("span", "gk-kode", KODE[i]), el("span", "isi-rumpang", "……"));
        slot.addEventListener("click", function () {
          if (state.sudahBenar || kalimat.isi[i] == null) return;
          isiRumpang(i, null);
          GK.bunyi.ambil();
        });
        kalimat.slot.push(slot);
        li.append(slot);
      });
      daftarKalimat.append(li);
    });
    kalimat.isi = kalimat.jawaban.map(function () { return null; });
    tandaiSoalAktif();

    var lain = GK.kocok(SEMUA_KATA.filter(function (k) { return !dipakai[k]; })).slice(0, 2);
    bankKalimat.innerHTML = "";
    GK.kocok(kalimat.jawaban.concat(lain)).forEach(function (k) {
      var c = el("button", "chip kartu-kata", k);
      c.type = "button";
      GK.seret(c, {
        sasaran: ".rumpang",
        boleh: function () { return !state.sudahBenar && !c.classList.contains("dipakai"); },
        ketuk: function () {
          var kosong = kalimat.isi.indexOf(null);
          if (kosong < 0) { GK.pesan($("pesanKalimat"), "Semua tempat sudah terisi. Ketuk tempat yang mau diganti.", null); return; }
          pasangKata(kosong, c);
        },
        lepas: function (tujuan) {
          if (!tujuan) { GK.pesan($("pesanKalimat"), "Taruh kata di tempat kosong yang bertanda A, B, atau C.", null); return; }
          pasangKata(Number(tujuan.getAttribute("data-i")), c);
        }
      });
      bankKalimat.append(c);
    });
  }

  function pasangKata(i, chip) {
    if (state.sudahBenar || chip.classList.contains("dipakai")) return;
    isiRumpang(i, chip);
    GK.bunyi.taruh();
    GK.bicara(chip.textContent, 20);
  }

  function isiRumpang(i, chip) {
    var lama = kalimat.isi[i];
    if (lama) lama.classList.remove("dipakai");
    kalimat.isi[i] = chip;
    var slot = kalimat.slot[i];
    slot.classList.remove("gk-salah", "gk-benar");
    slot.classList.toggle("terisi", !!chip);
    slot.querySelector(".isi-rumpang").textContent = chip ? chip.textContent : "……";
    if (chip) {
      chip.classList.add("dipakai");
      GK.animasi(slot, [{ transform: "scale(.9)" }, { transform: "scale(1.05)" }, { transform: "scale(1)" }], { duration: 240 });
    }
    tandaiSoalAktif();
  }

  function teksKalimat(denganJawaban) {
    return kalimat.soal.map(function (t, i) {
      return t.replace(/\[([^\]]+)\]/, function (_, k) {
        var isi = kalimat.isi[i];
        return denganJawaban ? k : (isi ? isi.textContent : "titik titik");
      });
    });
  }
  // Soal dibacakan satu per satu: hanya kalimat pertama yang belum dijawab.
  // Kalimat berikutnya baru dibacakan setelah kalimat ini diisi.
  function soalAktif() { return kalimat.isi.indexOf(null); }
  function tandaiSoalAktif() {
    var i = soalAktif();
    Array.prototype.forEach.call(daftarKalimat.children, function (li, j) { li.classList.toggle("aktif", j === i); });
    $("dengarKalimat").textContent = i < 0 ? "🔊 Semua sudah diisi" : "🔊 Dengarkan soal " + KODE[i];
  }
  $("dengarKalimat").addEventListener("click", function () {
    var i = soalAktif();
    TB.hentikanBacaan();
    if (i < 0) { GK.bicara("Semua kalimat sudah diisi. Tekan cek."); return; }
    tandaiSoalAktif();
    GK.bicara(teksKalimat(false)[i], 60, { rate: 0.85 });
  });

  function cekKalimat() {
    var hasil = {}, elmn = {}, nama = {};
    kalimat.jawaban.forEach(function (j, i) {
      hasil[KODE[i]] = !!kalimat.isi[i] && kalimat.isi[i].textContent === j;
      elmn[KODE[i]] = kalimat.slot[i];
      nama[KODE[i]] = "kalimat " + (i + 1) + (kalimat.isi[i] ? "" : " (masih kosong)");
    });
    var ok = GK.nilai({
      hasil: hasil, el: elmn, nama: nama, umpan: umpan,
      pesanBenar: "🎉 Benar! Sekarang baca kalimatnya dengan suara keras.",
      ucapBenar: null
    });
    if (ok) setTimeout(function () { TB.bacakanUrut(teksKalimat(true)); }, 900);
    return ok;
  }

  // =============== Bersama ===============
  var SUB = {
    tubuh: "Beri nama bagian tubuh yang ditunjuk huruf.",
    indra: "Benda ini dikenali dengan indra apa?",
    kalimat: "Lengkapi kalimat dengan nama bagian tubuh."
  };
  var UCAP_SOAL = {
    tubuh: "Seret nama ke kotak A sampai E.",
    indra: "Pakai indra apa? Seret gambar ke alat indranya.",
    kalimat: "Lengkapi kalimatnya. Tekan dengarkan soal untuk mendengar soal satu per satu."
  };

  function soalBaru() {
    TB.hentikanBacaan();
    state.level = GK.levelAktif() || "tubuh";
    state.sudahBenar = false;
    ["tubuh", "indra", "kalimat"].forEach(function (l) { $("lv-" + l).hidden = l !== state.level; });
    $("subJudul").textContent = SUB[state.level];
    document.querySelectorAll(".nomor").forEach(function (n) { n.textContent = state.nomor; });
    GK.hapusTanda(document.querySelector("main"), umpan);
    if (state.level === "tubuh") soalTubuh();
    else if (state.level === "indra") soalIndra();
    else soalKalimat();
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
  }

  function cek() {
    if (state.sudahBenar) return true;
    var ok = state.level === "tubuh" ? cekTubuh() : state.level === "indra" ? cekIndra() : cekKalimat();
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
    if (state.level === "tubuh") {
      tubuh.isi.forEach(function (_, i) { isiSlot(i, null); });
      tubuh.terpilih = null;
      bankNama.querySelectorAll(".kartu-kata").forEach(function (x) { x.classList.remove("terpilih"); });
    } else if (state.level === "indra") {
      document.querySelectorAll(".kotak-alat .kartu-benda").forEach(function (k) { k.classList.remove("salah-kotak"); bankBenda.append(k); });
      indra.terpilih = null;
      bankBenda.querySelectorAll(".kartu-benda").forEach(function (x) { x.classList.remove("terpilih"); });
    } else {
      kalimat.isi.forEach(function (_, i) { isiRumpang(i, null); });
    }
    GK.bunyi.klik();
  }

  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    GK.bicara(UCAP_SOAL[state.level], 300);
  });
  $("ulang").addEventListener("click", kosongkan);

  GK.level("tubuh", function () { soalBaru(); GK.bicara(UCAP_SOAL[state.level], 200); });
  soalBaru();

  // Untuk uji otomatis: isi semua jawaban benar (atau salah) pada level yang aktif
  function isiOtomatis(benar) {
    kosongkan();
    if (state.level === "tubuh") {
      var chips = Array.prototype.slice.call(bankNama.querySelectorAll(".kartu-kata"));
      tubuh.bagian.forEach(function (bag, i) {
        var cari = benar ? bag : tubuh.bagian[(i + 1) % tubuh.bagian.length];
        var c = chips.filter(function (x) { return x.getAttribute("data-bag") === cari && !x.classList.contains("dipakai"); })[0];
        if (c) pasangNama(i, c);
      });
    } else if (state.level === "indra") {
      Array.prototype.slice.call(bankBenda.querySelectorAll(".kartu-benda")).forEach(function (k, n) {
        var b = bendaDari(k);
        var tujuan = benar ? b.indra : URUT_INDRA[(URUT_INDRA.indexOf(b.indra) + (n === 0 ? 1 : 0)) % 5];
        taruhBenda(k, indra.kotak[tujuan]);
      });
    } else {
      var kata = Array.prototype.slice.call(bankKalimat.querySelectorAll(".kartu-kata"));
      kalimat.jawaban.forEach(function (j, i) {
        var cari = benar ? j : kalimat.jawaban[(i + 1) % kalimat.jawaban.length];
        var c = kata.filter(function (x) { return x.textContent === cari && !x.classList.contains("dipakai"); })[0];
        if (c) pasangKata(i, c);
      });
    }
  }
  window.__game = {
    state: state, cek: cek, soalBaru: soalBaru, kosongkan: kosongkan, isiOtomatis: isiOtomatis,
    tubuh: tubuh, indra: indra, kalimat: kalimat,
    pasangNama: pasangNama, taruhBenda: taruhBenda, pasangKata: pasangKata
  };
})();
