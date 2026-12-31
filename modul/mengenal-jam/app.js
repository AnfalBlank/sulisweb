// Halaman belajar Mengenal Jam: jam besar yang jarumnya bisa diputar, jam tepat dan setengah,
// cerita hari Rina, serta jam jarum dan jam digital.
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

  GK.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara") });

  // ================= 1. JAM BESAR =================
  var bacaanBesar = $("bacaanBesar");
  var terakhirDiucap = "";
  function tulisBacaan(x, sedang) {
    var pas = x.menit % 30 === 0;
    // Saat jarum sedang diputar, tampilkan jam terdekat dengan warna samar
    var t = pas ? x : J.dariT(Math.round(x.t / 30) * 30);
    $("bacaAngka").textContent = J.kapital(J.teks(t.jam, t.menit));
    $("bacaKata").textContent = J.ucap(t.jam, t.menit);
    $("bacaDigital").textContent = J.digital(t.jam, t.menit);
    $("bacaPosisi").textContent = J.posisiJarum(t.jam, t.menit);
    bacaanBesar.classList.toggle("samar", !!sedang || !pas);
  }
  function ucapBesar(paksa) {
    var x = jamBesar.info();
    var kata = J.ucap(x.jam, x.menit);
    if (!paksa && kata === terakhirDiucap) return;
    terakhirDiucap = kata;
    GK.bicara(kata, 60);
    GK.animasi(bacaanBesar, [{ transform: "scale(1)" }, { transform: "scale(1.06)" }, { transform: "scale(1)" }], { duration: 320 });
  }
  var jamBesar = J.buatJam({
    mode: "terkait",
    seret: true,
    kelas: "jam-besar",
    padaUbah: tulisBacaan,
    padaLepas: function () { ucapBesar(true); }
  });
  $("wadahJamBesar").append(jamBesar.el);
  jamBesar.atur(7, 0, { animasi: false });
  tulisBacaan(jamBesar.info(), false);

  [["kurangJam", -60], ["kurangSetengah", -30], ["tambahSetengah", 30], ["tambahJam", 60]].forEach(function (x) {
    $(x[0]).addEventListener("click", function () { GK.bunyi.klik(); jamBesar.tambah(x[1]); });
  });
  $("bacakanBesar").addEventListener("click", function () { ucapBesar(true); });

  // ================= 2. TEPAT DAN SETENGAH =================
  var contohTepat = J.buatJam({ kelas: "jam-mini" });
  contohTepat.atur(7, 0, { animasi: false });
  $("contohTepat").append(contohTepat.el);
  var contohSetengah = J.buatJam({ kelas: "jam-mini" });
  contohSetengah.atur(7, 30, { animasi: false });
  $("contohSetengah").append(contohSetengah.el);

  document.querySelectorAll(".coba").forEach(function (b) {
    b.addEventListener("click", function () {
      var jam = +b.getAttribute("data-jam"), menit = +b.getAttribute("data-menit");
      GK.bunyi.klik();
      $("wadahJamBesar").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "center" });
      jamBesar.atur(jam, menit, { maju: true, selesai: function () { ucapBesar(true); } });
    });
  });

  // ================= 3. CERITA HARI RINA =================
  var jamCerita = J.buatJam({ kelas: "jam-sedang" });
  $("wadahJamCerita").append(jamCerita.el);
  jamCerita.atur(5, 0, { animasi: false });
  var tombolCerita = [];
  var putaranCerita = 0;

  function kalimatRina(k) {
    return k.kalimat + " " + J.teks(J.jam12(k.jam24), k.menit) + " " + J.bagianHari(k.jam24) + ".";
  }
  function ucapanRina(k) {
    return k.kalimat + " " + J.ucap(J.jam12(k.jam24), k.menit).replace(/ tepat$/, "") + " " + J.bagianHari(k.jam24) + ".";
  }

  J.CERITA_RINA.forEach(function (k, i) {
    var li = el("li");
    var b = el("button", "kegiatan");
    b.type = "button";
    b.append(el("span", "kegiatan-ikon", k.emoji));
    var isi = el("span", "kegiatan-isi");
    isi.append(el("span", "kegiatan-nama", k.nama), el("span", "kegiatan-waktu", J.kapital(J.teks(J.jam12(k.jam24), k.menit)) + " " + J.bagianHari(k.jam24)));
    b.append(isi);
    b.setAttribute("aria-label", kalimatRina(k));
    b.addEventListener("click", function () { hentikanCerita(); tampilKegiatan(i); });
    li.append(b);
    $("garisWaktu").append(li);
    tombolCerita.push(b);
  });

  function tampilKegiatan(i, selesai) {
    var k = J.CERITA_RINA[i];
    tombolCerita.forEach(function (b, j) { b.classList.toggle("aktif", j === i); b.setAttribute("aria-pressed", String(j === i)); });
    $("ceritaKalimat").textContent = k.emoji + " " + kalimatRina(k);
    GK.bunyi.klik();
    jamCerita.atur(J.jam12(k.jam24), k.menit, {
      maju: true,
      selesai: function () {
        var bisa = GK.bicara(ucapanRina(k), 60, { selesai: selesai ? function () { setTimeout(selesai, 500); } : null });
        if (!bisa && selesai) setTimeout(selesai, 2200);
      }
    });
  }

  function hentikanCerita() {
    putaranCerita++;
    $("putarCerita").hidden = false;
    $("berhentiCerita").hidden = true;
    GK.diam();
  }
  $("putarCerita").addEventListener("click", function () {
    var id = ++putaranCerita;
    $("putarCerita").hidden = true;
    $("berhentiCerita").hidden = false;
    jamCerita.atur(4, 30, { animasi: false });
    var i = 0;
    (function lanjut() {
      if (id !== putaranCerita) return;
      if (i >= J.CERITA_RINA.length) { hentikanCerita(); return; }
      tampilKegiatan(i++, lanjut);
    })();
  });
  $("berhentiCerita").addEventListener("click", hentikanCerita);

  // ================= 4. JAM JARUM DAN DIGITAL =================
  var jamBanding = J.buatJam({ kelas: "jam-sedang" });
  $("jamBanding").append(jamBanding.el);
  var banding = { jam: 7, menit: 0 };
  function tampilBanding(animasi) {
    $("digitalBanding").textContent = J.digital(banding.jam, banding.menit);
    jamBanding.atur(banding.jam, banding.menit, { animasi: animasi, maju: true });
    var p = $("bacaanBanding");
    p.innerHTML = "";
    p.append("Tebak dulu dalam hati, lalu ketuk ", el("b", null, "Lihat bacaan"), ".");
    p.classList.remove("terbuka");
  }
  $("gantiBanding").addEventListener("click", function () {
    var lama = banding.jam * 60 + banding.menit, baru;
    do {
      banding = { jam: GK.acak(1, 12), menit: Math.random() < 0.5 ? 0 : 30 };
      baru = banding.jam * 60 + banding.menit;
    } while (baru === lama);
    GK.bunyi.klik();
    tampilBanding(true);
  });
  $("lihatBanding").addEventListener("click", function () {
    var p = $("bacaanBanding");
    p.innerHTML = "";
    var b = el("b", null, J.kapital(J.teks(banding.jam, banding.menit)));
    p.append(J.digital(banding.jam, banding.menit) + " dibaca ", b, ". " + J.posisiJarum(banding.jam, banding.menit));
    p.classList.add("terbuka");
    GK.bunyi.taruh();
    GK.bicara("Dibaca " + J.ucap(banding.jam, banding.menit), 60);
  });
  tampilBanding(false);

  // Untuk uji otomatis
  window.__belajar = { jamBesar: jamBesar, jamCerita: jamCerita, jamBanding: jamBanding, tampilKegiatan: tampilKegiatan };
})();
