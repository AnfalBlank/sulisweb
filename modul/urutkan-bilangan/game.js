// Game Kereta Bilangan
// Lima kartu bilangan acak dimasukkan ke gerbong A–E sesuai urutan (terkecil dulu atau terbesar dulu),
// lalu murid menulis bilangan terkecil (F) dan terbesar (G). Memakai perangkat bersama GameKit.
(function () {
  "use strict";

  var K = window.GameKit;
  var $ = function (id) { return document.getElementById(id); };
  var JUMLAH = 5;
  var KODE = ["A", "B", "C", "D", "E"];

  var state = { angka: [], urut: "naik", level: "20", nomor: 1, skor: 0, sudahBenar: false };

  var tumpukan = $("tumpukan");
  var kereta = $("kereta");
  var inKecil = $("inKecil");
  var inBesar = $("inBesar");
  var umpan = $("umpan");
  var pesanSeret = $("pesanSeret");
  var tombolCek = $("cek");
  var tombolLanjut = $("lanjut");

  K.siapkan({ saklar: $("saklarSuara"), infoSuara: $("infoSuara"), dengar: $("dengarSoal") });

  // ---------- Gerbong A–E ----------
  var gerbong = [], slot = [];
  for (var g = 0; g < JUMLAH; g++) {
    var el = document.createElement("div");
    el.className = "gerbong";
    el.innerHTML = '<span class="gk-kode">' + KODE[g] + '</span>' +
      '<div class="slot" data-i="' + g + '" aria-label="Gerbong ' + (g + 1) + '"></div>' +
      '<div class="badan">' + (g + 1) + '</div>' +
      '<div class="roda-baris"><span class="roda"></span><span class="roda"></span></div>';
    kereta.appendChild(el);
    gerbong.push(el);
    slot.push(el.querySelector(".slot"));
  }

  function isi(i) { return slot[i].querySelector(".kartu"); }
  function semuaKartu() { return Array.prototype.slice.call(document.querySelectorAll("main .kartu")); }
  function gerbongKosong() { for (var i = 0; i < JUMLAH; i++) if (!isi(i)) return i; return -1; }

  // Pindah kartu dengan mulus: catat posisi lama, ubah DOM, lalu animasikan dari posisi lama
  function flip(ubah) {
    var kartu = semuaKartu();
    var awal = kartu.map(function (k) { return k.getBoundingClientRect(); });
    ubah();
    kartu.forEach(function (k, i) {
      var a = awal[i], b = k.getBoundingClientRect();
      var dx = a.left - b.left, dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      K.animasi(k, [{ transform: "translate(" + dx + "px," + dy + "px)" }, { transform: "none" }],
        { duration: 300, easing: "cubic-bezier(.4,0,.2,1)" });
    });
  }

  function hapusTandaKartu(k) {
    var s = k.closest(".slot");
    if (s) s.classList.remove("gk-salah", "gk-benar");
  }

  // Ke gerbong i (i = -1: kembali ke meja). Gerbong yang sudah terisi: kartunya bertukar tempat.
  function pindahKe(k, i) {
    if (state.sudahBenar) return;
    var asal = k.parentElement;
    if (i < 0 && asal === tumpukan) return;
    flip(function () {
      hapusTandaKartu(k);
      if (i < 0) {
        tumpukan.appendChild(k);
        urutkanMeja();
        return;
      }
      var lama = isi(i);
      if (lama === k) return;
      slot[i].classList.remove("gk-salah", "gk-benar");
      if (lama) {
        if (asal === tumpukan) tumpukan.appendChild(lama);
        else asal.appendChild(lama);
      }
      slot[i].appendChild(k);
      urutkanMeja();
    });
    if (i >= 0) {
      K.bunyi.taruh();
      K.animasi(gerbong[i], [{ transform: "none" }, { transform: "translateY(4px) scaleY(.96)", offset: 0.4 }, { transform: "none" }],
        { duration: 260, easing: "ease-out" });
    } else {
      K.bunyi.ambil();
    }
    if (!umpan.hidden && umpan.classList.contains("gk-ups")) { umpan.hidden = true; }
  }

  // Kartu di meja selalu tampil dalam urutan acak awal soal
  function urutkanMeja() {
    var ada = Array.prototype.slice.call(tumpukan.querySelectorAll(".kartu"));
    ada.sort(function (a, b) { return a.dataset.pos - b.dataset.pos; });
    ada.forEach(function (k) { tumpukan.appendChild(k); });
  }

  function buatKartu(n, pos) {
    var k = document.createElement("button");
    k.type = "button";
    k.className = "kartu";
    k.dataset.n = n;
    k.dataset.pos = pos;
    k.setAttribute("aria-label", "Kartu " + n);
    k.innerHTML = '<span class="angka">' + n + "</span>";
    K.seret(k, {
      sasaran: ".slot, .tumpukan",
      boleh: function () { return !state.sudahBenar; },
      ketuk: function () {
        if (k.parentElement === tumpukan) {
          var i = gerbongKosong();
          if (i < 0) { K.pesan(pesanSeret, "Semua gerbong sudah penuh. Ketuk kartu di gerbong untuk mengambilnya lagi."); return; }
          pindahKe(k, i);
        } else {
          pindahKe(k, -1);
        }
      },
      lepas: function (tujuan) {
        if (tujuan && tujuan.classList.contains("slot")) pindahKe(k, Number(tujuan.dataset.i));
        else if (k.parentElement !== tumpukan) pindahKe(k, -1); // diseret keluar gerbong = kembali ke meja
      }
    });
    return k;
  }

  // ---------- Soal ----------
  function ambilBeda(daftar, min, maks, banyak) {
    var coba = 0;
    while (banyak > 0 && coba++ < 500) {
      var n = K.acak(min, maks);
      if (daftar.indexOf(n) < 0) { daftar.push(n); banyak--; }
    }
    return daftar;
  }

  function buatAngka(level) {
    var maks = Number(level), a = [];
    if (maks === 99) {
      // Level 3: sering memakai puluhan yang sama, jadi murid harus melihat satuannya
      var p1 = K.acak(1, 9), banyak1 = Math.random() < 0.5 ? 3 : 4;
      ambilBeda(a, p1 * 10, p1 * 10 + 9, banyak1);
      if (banyak1 === 3 && Math.random() < 0.5) {
        var p2; do { p2 = K.acak(1, 9); } while (p2 === p1);
        ambilBeda(a, p2 * 10, p2 * 10 + 9, 2);
      } else {
        ambilBeda(a, 1, 99, JUMLAH - a.length);
      }
    } else if (maks === 50 && Math.random() < 0.5) {
      var p = K.acak(1, 4);
      ambilBeda(a, p * 10, p * 10 + 9, 2);
      ambilBeda(a, 1, 50, JUMLAH - a.length);
    } else {
      ambilBeda(a, 1, maks, JUMLAH);
    }
    return K.kocok(a);
  }

  function urutanBenar() {
    return state.angka.slice().sort(function (a, b) { return state.urut === "naik" ? a - b : b - a; });
  }

  function teksArah() {
    return state.urut === "naik"
      ? "Gerbong 1 <b>terkecil</b> → gerbong 5 <b>terbesar</b>"
      : "Gerbong 1 <b>terbesar</b> → gerbong 5 <b>terkecil</b>";
  }

  function soalBaru() {
    state.level = K.levelAktif() || "20";
    state.angka = buatAngka(state.level);
    state.urut = Math.random() < 0.5 ? "naik" : "turun";
    state.sudahBenar = false;
    $("nomor").textContent = state.nomor;
    $("soalKata").textContent = state.urut === "naik"
      ? "dari yang terkecil sampai yang terbesar"
      : "dari yang terbesar sampai yang terkecil";
    $("soalArah").innerHTML = teksArah();
    $("arah").innerHTML = teksArah();
    tumpukan.innerHTML = "";
    slot.forEach(function (s) { s.innerHTML = ""; });
    state.angka.forEach(function (n, i) { tumpukan.appendChild(buatKartu(n, i)); });
    inKecil.value = ""; inBesar.value = "";
    K.hapusTanda(document.querySelector("main"), umpan);
    pesanSeret.hidden = true;
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
    kereta.classList.remove("jalan");
  }

  function ucapSoal() {
    var urut = state.urut === "naik" ? "dari yang terkecil sampai yang terbesar" : "dari yang terbesar sampai yang terkecil";
    var awal = state.urut === "naik" ? "terkecil" : "terbesar";
    K.bicara("Urutkan bilangan " + urut + ". Gerbong satu diisi bilangan " + awal + ". Bilangannya: " +
      state.angka.map(K.terbilang).join(", ") + ".");
  }

  function kosongkan() {
    if (state.sudahBenar) return;
    flip(function () {
      slot.forEach(function (s) { var k = s.querySelector(".kartu"); if (k) tumpukan.appendChild(k); });
      urutkanMeja();
    });
    inKecil.value = ""; inBesar.value = "";
    K.hapusTanda(document.querySelector("main"), umpan);
    K.bunyi.ambil();
  }

  // ---------- Cek ----------
  var NAMA = { A: "gerbong 1", B: "gerbong 2", C: "gerbong 3", D: "gerbong 4", E: "gerbong 5", F: "bilangan terkecil", G: "bilangan terbesar" };

  function cek() {
    if (state.sudahBenar) return;
    var benar = urutanBenar();
    var kecil = Math.min.apply(null, state.angka), besar = Math.max.apply(null, state.angka);
    var hasil = {}, el = {};
    KODE.forEach(function (k, i) {
      var c = isi(i);
      hasil[k] = !!c && Number(c.dataset.n) === benar[i];
      el[k] = slot[i];
    });
    hasil.F = inKecil.value !== "" && Number(inKecil.value) === kecil;
    hasil.G = inBesar.value !== "" && Number(inBesar.value) === besar;
    el.F = inKecil.closest(".gk-isian");
    el.G = inBesar.closest(".gk-isian");

    var oke = K.nilai({
      hasil: hasil, el: el, nama: NAMA, umpan: umpan,
      pesanBenar: "🎉 Benar! Urutannya " + benar.join(", ") + ". Terkecil " + kecil + ", terbesar " + besar + ".",
      ucapBenar: "Hebat, benar! Urutannya " + benar.map(K.terbilang).join(", ") + "."
    });
    if (!oke) return;
    state.sudahBenar = true;
    state.skor++;
    $("skor").textContent = state.skor;
    tombolCek.hidden = true;
    tombolLanjut.hidden = false;
    tombolLanjut.focus({ preventScroll: true });
    kereta.classList.add("jalan");
    setTimeout(function () { kereta.classList.remove("jalan"); }, 2200);
  }

  // ---------- Tombol ----------
  K.isianAngka([inKecil, inBesar], cek);
  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    ucapSoal();
  });
  $("ulang").addEventListener("click", kosongkan);
  $("dengarSoal").addEventListener("click", ucapSoal);
  K.level("kereta", function () { soalBaru(); ucapSoal(); });

  soalBaru();

  // Untuk uji otomatis
  window.__game = { state: state, cek: cek, pindahKe: pindahKe, soalBaru: soalBaru, urutanBenar: urutanBenar, kosongkan: kosongkan, slot: slot };
})();
