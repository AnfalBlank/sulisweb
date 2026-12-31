// Halaman belajar Makhluk Hidup: Menyimak, Membaca, Menulis.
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

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });

  // ---------- Tab ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  function bukaTab(tab) {
    MH.hentikanBacaan();
    selesaiBaca();
    tabs.forEach(function (t) {
      var aktif = t === tab;
      t.setAttribute("aria-selected", String(aktif));
      t.tabIndex = aktif ? 0 : -1;
      $(t.getAttribute("aria-controls")).hidden = !aktif;
    });
    try { localStorage.setItem("mh-tab", tab.id); } catch (e) { /* abaikan */ }
    if (tab.id === "tab-tulis") requestAnimationFrame(gambarGaris);
  }
  tabs.forEach(function (t, i) {
    t.addEventListener("click", function () { bukaTab(t); GK.bunyi.klik(); });
    t.addEventListener("keydown", function (e) {
      var arah = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
      if (!arah) return;
      var n = tabs[(i + arah + tabs.length) % tabs.length];
      n.focus(); bukaTab(n);
    });
  });

  // Kalimat dipecah menjadi kata yang bisa diketuk, tanda baca diberi warna
  function isiKalimat(span, kalimat) {
    kalimat.split(" ").forEach(function (kata, i) {
      if (i) span.append(" ");
      var m = kata.match(/^(.*?)([.,?!]*)$/);
      var k = el("span", "kata", m[1]);
      k.setAttribute("data-kata", m[1]);
      span.append(k);
      if (m[2]) {
        var tb = el("span", "tb-teks tb-" + ({ ".": "titik", ",": "koma", "?": "tanya", "!": "seru" })[m[2].charAt(0)], m[2]);
        span.append(tb);
      }
    });
  }

  // ================= MENYIMAK =================
  var teksSimak = $("teksSimak"), titikSimak = $("titikSimak");
  $("judulSimak").textContent = "“" + MH.TEKS_SIMAK.judul + "”";
  var kalSimak = MH.TEKS_SIMAK.kalimat.map(function (k) {
    var s = el("span", "kalimat");
    isiKalimat(s, k);
    teksSimak.append(s, " ");
    titikSimak.append(el("i"));
    return s;
  });

  function sorot(daftar, i, titik) {
    daftar.forEach(function (s, j) { s.classList.toggle("sorot", j === i); s.classList.toggle("sudah", j < i); });
    if (titik) Array.prototype.forEach.call(titik.children, function (t, j) { t.className = j === i ? "sorot" : j < i ? "sudah" : ""; });
  }

  var sedangSimak = false;
  $("dengarSimak").addEventListener("click", function () {
    var tombol = this;
    if (sedangSimak) { MH.hentikanBacaan(); sedangSimak = false; tombol.textContent = "🔊 Dengarkan"; sorot(kalSimak, -1, titikSimak); return; }
    sedangSimak = true;
    tombol.textContent = "⏹ Berhenti";
    MH.bacakanUrut(MH.TEKS_SIMAK.kalimat, function (i) { sorot(kalSimak, i, titikSimak); }, function () {
      sedangSimak = false;
      tombol.textContent = "🔊 Dengarkan lagi";
      sorot(kalSimak, kalSimak.length, titikSimak);
    });
  });
  $("lihatSimak").addEventListener("click", function () {
    var lihat = teksSimak.hidden;
    teksSimak.hidden = !lihat;
    this.setAttribute("aria-pressed", String(lihat));
    this.textContent = lihat ? "🙈 Sembunyikan teks" : "👀 Lihat teks";
  });

  // Pertanyaan menyimak
  MH.TEKS_SIMAK.soal.forEach(function (s, n) {
    var kotak = el("div", "soal-item");
    kotak.append(el("p", "tanya", (n + 1) + ". " + s.tanya));
    var baris = el("div", "opsi-baris");
    var hasil = el("p", "hasil-soal");
    hasil.setAttribute("aria-live", "polite");
    s.pilihan.forEach(function (p, i) {
      var b = el("button", "opsi", p);
      b.type = "button";
      b.addEventListener("click", function () {
        if (kotak.classList.contains("selesai")) return;
        if (i === s.benar) {
          b.classList.add("benar");
          kotak.classList.add("selesai");
          hasil.textContent = "✔ Benar!";
          GK.bunyi.benar();
          GK.bicara("Benar! " + p + ".");
        } else {
          b.classList.add("salah");
          GK.getar(b);
          GK.bunyi.salah();
          hasil.textContent = "Belum tepat. Dengarkan lagi teksnya, lalu coba pilihan lain.";
        }
      });
      baris.append(b);
    });
    kotak.append(baris, hasil);
    $("soalSimak").append(kotak);
  });

  // Ciri-ciri makhluk hidup
  MH.CIRI.forEach(function (c) {
    var b = el("button", "kartu-ciri");
    b.type = "button";
    b.append(el("span", "ikon-ciri", c.ikon), el("span", "", c.nama));
    b.addEventListener("click", function () {
      document.querySelectorAll(".kartu-ciri").forEach(function (x) { x.classList.toggle("aktif", x === b); });
      $("contohCiri").textContent = c.contoh;
      GK.bunyi.klik();
      GK.bicara("Makhluk hidup " + c.nama.toLowerCase() + ". " + c.contoh);
    });
    $("ciri").append(b);
  });

  // Tebak: makhluk hidup atau bukan
  var DAFTAR_TEBAK = ["kucing", "batu", "pohon", "bola", "ayam", "kursi", "ikan", "mobil", "bunga", "boneka", "kupu-kupu", "buku"];
  DAFTAR_TEBAK.forEach(function (k) {
    var b = MH.BENDA[k];
    var t = el("button", "kartu-tebak");
    t.type = "button";
    t.setAttribute("aria-label", b.nama + ", ketuk untuk melihat jawaban");
    t.append(MH.gambar(k), el("span", "nama", b.nama), el("span", "label-tebak", b.hidup ? "Makhluk hidup" : "Bukan makhluk hidup"));
    t.addEventListener("click", function () {
      t.classList.add("terbuka", b.hidup ? "hidup" : "tidak");
      t.setAttribute("aria-label", b.nama + ": " + (b.hidup ? "makhluk hidup" : "bukan makhluk hidup"));
      $("jawabTebak").textContent = MH.kalimatTebak(k);
      if (b.hidup) GK.bunyi.benar(); else GK.bunyi.taruh();
      GK.bicara(MH.kalimatTebak(k));
    });
    $("tebak").append(t);
  });
  $("ulangTebak").addEventListener("click", function () {
    document.querySelectorAll(".kartu-tebak").forEach(function (t) {
      t.classList.remove("terbuka", "hidup", "tidak");
    });
    $("jawabTebak").textContent = "";
    GK.bunyi.ambil();
  });

  // ================= MEMBACA =================
  var bacaanAktif = 0, kalBaca = [], posBersama = -1;
  var teksBaca = $("teksBaca");

  MH.BACAAN.forEach(function (b, i) {
    var lab = el("label", "");
    var r = el("input");
    r.type = "radio"; r.name = "bacaan"; r.value = i; r.checked = i === 0;
    var s = el("span", "");
    var g = el("span", "gbr-kecil");
    if (b.svg) g.innerHTML = b.svg; else g.textContent = b.ikon;
    s.append(g, " " + b.judul);
    lab.append(r, s);
    r.addEventListener("change", function () { tampilBacaan(i); GK.bunyi.klik(); });
    $("pilihBacaan").append(lab);
  });

  function tampilBacaan(i) {
    MH.hentikanBacaan();
    selesaiBaca();
    bacaanAktif = i;
    var b = MH.BACAAN[i];
    $("judulBacaan").textContent = b.judul;
    var ikon = $("ikonBacaan");
    if (b.svg) ikon.innerHTML = b.svg; else ikon.textContent = b.ikon;
    teksBaca.innerHTML = "";
    kalBaca = b.kalimat.map(function (k) {
      var s = el("span", "kalimat");
      isiKalimat(s, k);
      teksBaca.append(s, " ");
      return s;
    });
  }

  teksBaca.addEventListener("click", function (e) {
    var k = e.target.closest(".kata");
    if (!k) return;
    GK.animasi(k, [{ transform: "scale(1)" }, { transform: "scale(1.15)" }, { transform: "scale(1)" }], { duration: 300 });
    GK.bicara(k.getAttribute("data-kata"), 20, { rate: 0.8 });
  });

  function selesaiBaca() {
    posBersama = -1;
    if (!kalBaca.length) return;
    sorot(kalBaca, -1);
    $("barisBersama").hidden = true;
    $("berhentiBaca").hidden = true;
    $("contohBaca").hidden = false;
    $("bacaBersama").hidden = false;
  }

  $("contohBaca").addEventListener("click", function () {
    $("berhentiBaca").hidden = false;
    $("contohBaca").hidden = true;
    $("bacaBersama").hidden = true;
    MH.bacakanUrut(MH.BACAAN[bacaanAktif].kalimat, function (i) { sorot(kalBaca, i); }, selesaiBaca);
  });
  $("berhentiBaca").addEventListener("click", function () { MH.hentikanBacaan(); selesaiBaca(); });

  function langkahBersama() {
    posBersama++;
    if (posBersama >= kalBaca.length) {
      selesaiBaca();
      GK.bunyi.naikLevel();
      GK.kembangApi(2);
      GK.bicara("Hebat! Kamu sudah membaca semuanya.");
      return;
    }
    sorot(kalBaca, posBersama);
    kalBaca[posBersama].scrollIntoView({ behavior: "smooth", block: "nearest" });
    $("kalimatLanjut").textContent = posBersama === kalBaca.length - 1 ? "Selesai ✓" : "Kalimat berikutnya →";
    GK.bunyi.klik();
  }
  $("bacaBersama").addEventListener("click", function () {
    MH.hentikanBacaan();
    $("barisBersama").hidden = false;
    $("berhentiBaca").hidden = false;
    $("contohBaca").hidden = true;
    $("bacaBersama").hidden = true;
    posBersama = -1;
    langkahBersama();
    $("kalimatLanjut").focus({ preventScroll: true });
  });
  $("kalimatLanjut").addEventListener("click", langkahBersama);

  tampilBacaan(0);

  // ================= MENULIS =================
  var isian = $("isianTulis"), soalTulis = null, hurufBesar = false;
  var urutTulis = GK.kocok(MH.TULIS.slice()), posTulis = 0;

  function tampilTulis() {
    soalTulis = urutTulis[posTulis % urutTulis.length];
    var g = $("gbrTulis");
    g.innerHTML = "";
    g.append(MH.gambar(soalTulis.kunci));
    $("kataTulis").textContent = soalTulis.kunci;
    document.querySelector(".kata-c").textContent = soalTulis.kunci;
    isian.value = "";
    hurufBesar = false;
    $("pesanTulis").textContent = "";
    $("pesanTulis").className = "pesan";
    $("kartuSalin").hidden = true;
    tandaiSyarat(null);
    buatKataBantu();
  }

  function buatKataBantu() {
    var wadah = $("kataBantu");
    wadah.innerHTML = "";
    var besar = el("button", "chip chip-alat", "⇧ Huruf besar");
    besar.type = "button";
    besar.setAttribute("aria-pressed", "false");
    besar.addEventListener("click", function () {
      hurufBesar = !hurufBesar;
      besar.setAttribute("aria-pressed", String(hurufBesar));
      GK.bunyi.klik();
    });
    wadah.append(besar);
    GK.kocok(soalTulis.kata.slice()).forEach(function (k) {
      var c = el("button", "chip", k);
      c.type = "button";
      c.addEventListener("click", function () {
        var kata = hurufBesar ? MH.kapital(k) : k;
        var v = isian.value.replace(/\s+$/, "");
        isian.value = (v ? v + " " : "") + kata;
        hurufBesar = false;
        besar.setAttribute("aria-pressed", "false");
        GK.bunyi.taruh();
        GK.bicara(k, 20);
        ubahIsian();
      });
      wadah.append(c);
    });
    var titik = el("button", "chip chip-alat", ".");
    titik.type = "button";
    titik.setAttribute("aria-label", "Tanda titik");
    titik.addEventListener("click", function () {
      isian.value = isian.value.replace(/\s+$/, "") + ".";
      GK.bunyi.taruh();
      ubahIsian();
    });
    var hapus = el("button", "chip chip-alat", "⌫ Hapus kata");
    hapus.type = "button";
    hapus.addEventListener("click", function () {
      isian.value = isian.value.replace(/\s*\S+\s*$/, "");
      GK.bunyi.ambil();
      ubahIsian();
    });
    wadah.append(titik, hapus);
  }

  function tandaiSyarat(hasil) {
    document.querySelectorAll("#syarat li").forEach(function (li) {
      var k = li.getAttribute("data-k");
      li.classList.remove("ok", "belum");
      if (hasil) li.classList.add(hasil[k] ? "ok" : "belum");
    });
  }

  function ubahIsian() {
    tandaiSyarat(null);
    $("pesanTulis").textContent = "";
    isian.classList.remove("gk-salah", "gk-benar");
  }
  isian.addEventListener("input", ubahIsian);
  isian.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); periksa(); } });

  function periksa() {
    var hasil = MH.periksaKalimat(isian.value, soalTulis.kunci);
    tandaiSyarat(hasil);
    var pesan = $("pesanTulis");
    var semua = hasil.A && hasil.B && hasil.C && hasil.D;
    isian.classList.remove("gk-salah", "gk-benar");
    if (semua) {
      isian.classList.add("gk-benar");
      pesan.className = "pesan benar";
      pesan.textContent = "🎉 Kalimatmu sudah benar!";
      GK.bunyi.benar();
      GK.kembangApi(2);
      GK.bicara("Bagus! " + isian.value.trim(), 600);
      tampilSalin(isian.value.trim());
    } else {
      isian.classList.add("gk-salah");
      GK.getar(isian);
      GK.bunyi.salah();
      GK.getarHP([90, 50, 90]);
      pesan.className = "pesan salah";
      var saran = !hasil.A ? "Awali kalimat dengan huruf kapital." :
        !hasil.B ? "Akhiri kalimat dengan tanda titik." :
        !hasil.C ? "Pakai kata “" + soalTulis.kunci + "” di kalimatmu." :
        "Tambah kata lagi, paling sedikit 3 kata.";
      pesan.textContent = "Hampir! " + saran;
      $("kartuSalin").hidden = true;
    }
  }
  $("periksa").addEventListener("click", periksa);
  $("contohTulis").addEventListener("click", function () {
    $("pesanTulis").className = "pesan";
    $("pesanTulis").textContent = "Contoh: " + soalTulis.contoh + " Sekarang buat kalimatmu sendiri.";
    GK.bicara("Contoh. " + soalTulis.contoh);
  });
  $("gantiTulis").addEventListener("click", function () { posTulis++; tampilTulis(); GK.bunyi.klik(); });

  var teksSalin = "";
  function tampilSalin(teks) {
    teksSalin = teks;
    $("kartuSalin").hidden = false;
    $("garisTulis").textContent = teks;
    gambarGaris();
  }
  function gambarGaris() {
    if (!teksSalin || $("kartuSalin").hidden || $("panel-tulis").hidden) return;
    MH.garisTulis($("garisTulis"));
  }
  window.addEventListener("resize", gambarGaris);

  tampilTulis();

  // Buka tab terakhir
  try {
    var t = localStorage.getItem("mh-tab");
    if (t && $(t)) bukaTab($(t));
  } catch (e) { /* abaikan */ }

  window.__belajar = { periksa: periksa, isian: isian, tampilTulis: tampilTulis };
})();
