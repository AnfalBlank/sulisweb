// Game Puluhan & Satuan
// Soal berupa bilangan dalam kata. Murid menyeret batang (10) ke kotak Puluhan dan balok (1) ke kotak Satuan,
// mengisi banyak puluhan dan satuan, lalu menulis lambang bilangannya. Cek: benar = kembang api, salah = kolom bergetar.
(function () {
  "use strict";

  var $ = function (id) { return document.getElementById(id); };
  var MAKS = 9; // paling banyak 9 batang dan 9 balok: 10 balok harus jadi 1 batang

  var state = { angka: 0, nomor: 1, skor: 0, sudahBenar: false, salahSoalIni: false };

  // ---------- Suara ----------
  var suaraNyala = true;
  try { suaraNyala = localStorage.getItem("suara") !== "mati"; } catch (e) { /* abaikan */ }
  var saklar = $("saklarSuara");
  function pasangSaklar() {
    saklar.setAttribute("aria-pressed", String(suaraNyala));
    saklar.textContent = suaraNyala ? "🔊 Suara nyala" : "🔇 Suara mati";
  }
  pasangSaklar();
  saklar.addEventListener("click", function () {
    suaraNyala = !suaraNyala;
    if (!suaraNyala) diam();
    pasangSaklar();
    try { localStorage.setItem("suara", suaraNyala ? "nyala" : "mati"); } catch (e) { /* abaikan */ }
  });

  var audioCtx = null;
  function konteksAudio() {
    if (!audioCtx) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      audioCtx = new AC();
    }
    if (audioCtx.state === "suspended") audioCtx.resume();
    return audioCtx;
  }
  function nada(frek, mulai, lama, volume, jenis, frekAkhir) {
    if (!suaraNyala) return;
    var c = konteksAudio();
    if (!c) return;
    var t = c.currentTime + (mulai || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = jenis || "triangle";
    o.frequency.setValueAtTime(frek, t);
    if (frekAkhir) o.frequency.exponentialRampToValueAtTime(frekAkhir, t + lama);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume || 0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g); g.connect(c.destination);
    o.start(t); o.stop(t + lama + 0.03);
  }
  function bunyiTaruh() { nada(520, 0, 0.12, 0.25, "triangle", 780); }
  function bunyiAmbil() { nada(600, 0, 0.1, 0.2, "triangle", 380); }
  function bunyiTolak() { nada(220, 0, 0.18, 0.18, "square", 160); }
  function bunyiSalah() {
    nada(300, 0, 0.22, 0.22, "sawtooth", 200);
    nada(200, 0.2, 0.32, 0.22, "sawtooth", 120);
  }
  function bunyiBenar() {
    [523, 659, 784, 1047].forEach(function (f, i) { nada(f, i * 0.1, 0.3, 0.25); });
    nada(1568, 0.45, 0.5, 0.15, "sine");
  }
  function bunyiLetus(jeda) {
    // "dor" kecil untuk kembang api: desis turun
    nada(900 + Math.random() * 500, jeda, 0.25, 0.08, "sine", 120);
  }

  // Suara bahasa Indonesia saja (Android lama memakai kode "in")
  var bisaBicara = "speechSynthesis" in window;
  var suaraId = null;
  function pilihSuaraId() {
    if (!bisaBicara) return null;
    var terbaik = null, nilaiTerbaik = -1;
    speechSynthesis.getVoices().forEach(function (v) {
      if (!/^(id|in)([-_]|$)/i.test(v.lang) && !/indonesia/i.test(v.name)) return;
      var nilai = (/natural|online|google/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
      if (nilai > nilaiTerbaik) { terbaik = v; nilaiTerbaik = nilai; }
    });
    suaraId = terbaik;
    return suaraId;
  }
  if (bisaBicara) {
    pilihSuaraId();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pilihSuaraId);
  } else {
    $("dengarSoal").hidden = true;
  }
  function bicara(teks, jeda) {
    if (!suaraNyala || !bisaBicara) return;
    if (!suaraId && !pilihSuaraId()) { $("infoSuara").hidden = false; return; }
    $("infoSuara").hidden = true;
    speechSynthesis.cancel();
    setTimeout(function () {
      var u = new SpeechSynthesisUtterance(teks);
      u.lang = suaraId.lang; u.voice = suaraId; u.rate = 0.9; u.pitch = 1.1;
      speechSynthesis.speak(u);
    }, jeda || 60);
  }
  function diam() { if (bisaBicara) speechSynthesis.cancel(); }

  var KATA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  function terbilang(n) {
    if (n < 12) return KATA[n];
    if (n < 20) return KATA[n - 10] + " belas";
    var p = Math.floor(n / 10), s = n % 10;
    return KATA[p] + " puluh" + (s ? " " + KATA[s] : "");
  }

  // ---------- Soal ----------
  var isiPuluhan = $("isiPuluhan"), isiSatuan = $("isiSatuan");
  var inPuluhan = $("inPuluhan"), inSatuan = $("inSatuan"), inLambang = $("inLambang");
  var umpan = $("umpan"), tombolCek = $("cek"), tombolLanjut = $("lanjut");

  function batasLevel() {
    var r = document.querySelector('input[name="level"]:checked');
    return r ? Number(r.value) : 30;
  }
  function acak() {
    var maks = batasLevel(), n;
    do { n = 10 + Math.floor(Math.random() * (maks - 9)); } while (n === state.angka);
    return n;
  }
  function ucapSoal() { bicara("Susun bilangan " + terbilang(state.angka) + "."); }

  function soalBaru() {
    state.angka = acak();
    state.sudahBenar = false;
    state.salahSoalIni = false;
    $("nomor").textContent = state.nomor;
    $("soalKata").textContent = terbilang(state.angka);
    kosongkan();
    tombolCek.hidden = false;
    tombolLanjut.hidden = true;
  }

  function hapusTanda() {
    document.querySelectorAll(".salah, .benar").forEach(function (el) { el.classList.remove("salah", "benar"); });
    umpan.hidden = true;
    umpan.className = "umpan";
  }

  function kosongkan() {
    isiPuluhan.querySelectorAll(".batang").forEach(function (b) { b.remove(); });
    isiSatuan.querySelectorAll(".lepas").forEach(function (b) { b.remove(); });
    inPuluhan.value = ""; inSatuan.value = ""; inLambang.value = "";
    perbaruiKosong();
    hapusTanda();
    $("pesanSeret").hidden = true;
  }

  // ---------- Gambar: balok, permen, atau stik (sama dengan pilihan di halaman belajar) ----------
  // grup = kumpulan 10 benda (1 puluhan); kelas = tampilan kelompoknya di style.css modul
  var TEMA = {
    balok: { benda: "balok", grup: "batang", kelas: "" },
    permen: { benda: "permen", grup: "toples", kelas: "toples" },
    stik: { benda: "stik", grup: "ikat", kelas: "ikat" }
  };
  var tema = "balok";
  function besar(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function nama() { return TEMA[tema]; }

  function pasangTema(t) {
    tema = TEMA.hasOwnProperty(t) ? t : "balok";
    var n = nama();
    document.body.classList.remove("tema-balok", "tema-permen", "tema-stik");
    document.body.classList.add("tema-" + tema);
    document.querySelectorAll("[data-t]").forEach(function (el) {
      var k = el.dataset.t;
      var v = n[k.toLowerCase()];
      el.textContent = k.charAt(0) === k.charAt(0).toUpperCase() ? besar(v) : v;
    });
    document.querySelectorAll(".batang").forEach(function (b) {
      b.classList.remove("toples", "ikat");
      if (n.kelas) b.classList.add(n.kelas);
    });
    var sb = document.querySelector('.sumber[data-jenis="batang"]');
    var sk = document.querySelector('.sumber[data-jenis="balok"]');
    sb.setAttribute("aria-label", besar(n.grup) + " berisi 10 " + n.benda + ". Seret ke kotak Puluhan, atau ketuk untuk menambah");
    sk.setAttribute("aria-label", "1 " + n.benda + ". Seret ke kotak Satuan, atau ketuk untuk menambah");
    isiPuluhan.querySelectorAll(".batang").forEach(function (b) { b.setAttribute("aria-label", "1 " + n.grup + ", ketuk untuk mengambil"); });
    isiSatuan.querySelectorAll(".lepas").forEach(function (b) { b.setAttribute("aria-label", "1 " + n.benda + ", ketuk untuk mengambil"); });
  }

  function buatKeping() { var k = document.createElement("span"); k.className = "keping"; return k; }
  function buatBatang() {
    var b = document.createElement("span");
    b.className = "batang" + (nama().kelas ? " " + nama().kelas : "");
    for (var i = 0; i < 10; i++) b.appendChild(buatKeping());
    return b;
  }
  function buatBalok() {
    var b = document.createElement("span");
    b.className = "lepas";
    b.appendChild(buatKeping());
    return b;
  }
  document.querySelector(".contoh-batang").replaceWith((function () { var b = buatBatang(); b.classList.add("contoh-batang"); return b; })());

  function jumlah(jenis) {
    return jenis === "batang" ? isiPuluhan.querySelectorAll(".batang").length : isiSatuan.querySelectorAll(".lepas").length;
  }
  function perbaruiKosong() {
    isiPuluhan.querySelector(".kosong").hidden = jumlah("batang") > 0;
    isiSatuan.querySelector(".kosong").hidden = jumlah("balok") > 0;
  }

  function animasi(el, kf, opsi) {
    if (el.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) return el.animate(kf, opsi);
    return null;
  }
  function getar(el) {
    el.classList.remove("getar");
    void el.offsetWidth; // mulai ulang animasi
    el.classList.add("getar");
  }
  document.addEventListener("animationend", function (e) { if (e.animationName === "getar") e.target.classList.remove("getar"); });

  var timerPesan = 0;
  function pesanSeret(teks, kotak) {
    var p = $("pesanSeret");
    p.textContent = teks;
    p.hidden = false;
    clearTimeout(timerPesan);
    timerPesan = setTimeout(function () { p.hidden = true; }, 3200);
    if (kotak) {
      kotak.classList.add("tolak"); getar(kotak);
      setTimeout(function () { kotak.classList.remove("tolak"); }, 600);
    }
    bunyiTolak();
    if (navigator.vibrate) navigator.vibrate(60);
  }

  // Tambah balok ke kotak tujuan. Mengembalikan true jika berhasil.
  function taruh(jenis, kotak) {
    if (state.sudahBenar) return false;
    var tujuan = jenis === "batang" ? $("kotakPuluhan") : $("kotakSatuan");
    if (kotak && kotak !== tujuan) {
      pesanSeret(jenis === "batang"
        ? besar(nama().grup) + " berisi 10 " + nama().benda + ", taruh di kotak Puluhan ya."
        : besar(nama().benda) + " satuan ditaruh di kotak Satuan ya.", kotak);
      return false;
    }
    if (jumlah(jenis) >= MAKS) {
      pesanSeret(jenis === "batang"
        ? "Kotak Puluhan paling banyak 9 " + nama().grup + "."
        : "Sudah 9 " + nama().benda + ". Kalau ada 10 " + nama().benda + ", ganti dengan 1 " + nama().grup + " di kotak Puluhan.", tujuan);
      return false;
    }
    var el = jenis === "batang" ? buatBatang() : buatBalok();
    el.setAttribute("role", "button");
    el.setAttribute("tabindex", "0");
    el.setAttribute("aria-label", "1 " + (jenis === "batang" ? nama().grup : nama().benda) + ", ketuk untuk mengambil");
    (jenis === "batang" ? isiPuluhan : isiSatuan).appendChild(el);
    perbaruiKosong();
    hapusTanda();
    animasi(el, [{ transform: "translateY(-18px) scale(1.12)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 260, easing: "cubic-bezier(.3,1.5,.5,1)" });
    bunyiTaruh();
    return true;
  }

  function ambil(el) {
    if (state.sudahBenar) return;
    var a = animasi(el, [{ transform: "none", opacity: 1 }, { transform: "translateY(-14px) scale(.8)", opacity: 0 }], { duration: 160, easing: "ease-in" });
    var hapus = function () { el.remove(); perbaruiKosong(); };
    if (a) a.finished.then(hapus, hapus); else hapus();
    hapusTanda();
    bunyiAmbil();
  }

  // ---------- Seret (mouse & sentuh) ----------
  var seret = null;
  function kotakDi(x, y) {
    var el = document.elementFromPoint(x, y);
    return el ? el.closest(".kotak") : null;
  }
  function mulaiSeret(e, jenis, asal) {
    if (state.sudahBenar || e.button > 0) return;
    seret = { jenis: jenis, asal: asal, x0: e.clientX, y0: e.clientY, hantu: null, kotak: null, id: e.pointerId };
    try { e.currentTarget.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
  }
  function geserSeret(e) {
    if (!seret || e.pointerId !== seret.id) return;
    var dx = e.clientX - seret.x0, dy = e.clientY - seret.y0;
    if (!seret.hantu) {
      if (Math.abs(dx) + Math.abs(dy) < 8) return;
      seret.hantu = seret.jenis === "batang" ? buatBatang() : buatBalok();
      seret.hantu.classList.add("hantu");
      document.body.appendChild(seret.hantu);
      if (seret.asal) seret.asal.style.opacity = ".3";
    }
    e.preventDefault();
    var r = seret.hantu.getBoundingClientRect();
    seret.hantu.style.transform = "translate(" + (e.clientX - r.width / 2) + "px," + (e.clientY - r.height / 2) + "px) rotate(-6deg)";
    var k = kotakDi(e.clientX, e.clientY);
    if (k !== seret.kotak) {
      if (seret.kotak) seret.kotak.classList.remove("siap");
      if (k) k.classList.add("siap");
      seret.kotak = k;
    }
  }
  function akhiriSeret(e, batal) {
    if (!seret || e.pointerId !== seret.id) return;
    var s = seret; seret = null;
    if (s.kotak) s.kotak.classList.remove("siap");
    if (!s.hantu) {
      // Tidak bergeser: dianggap ketukan
      if (!batal) { if (s.asal) ambil(s.asal); else taruh(s.jenis); }
      return;
    }
    s.hantu.remove();
    if (s.asal) {
      s.asal.style.opacity = "";
      // Diseret keluar dari kotaknya = diambil kembali
      if (!batal && s.kotak !== s.asal.closest(".kotak")) ambil(s.asal);
      return;
    }
    if (!batal && s.kotak) taruh(s.jenis, s.kotak);
  }

  function pasangSeret(el, jenis, asal) {
    el.addEventListener("pointerdown", function (e) { mulaiSeret(e, jenis, asal ? el : null); });
    el.addEventListener("pointermove", geserSeret);
    el.addEventListener("pointerup", function (e) { akhiriSeret(e, false); });
    el.addEventListener("pointercancel", function (e) { akhiriSeret(e, true); });
    var aksi = function () { if (asal) ambil(el); else taruh(jenis); };
    // Tombol: Enter/Spasi dan pembaca layar memicu klik tanpa pointer (detail 0)
    el.addEventListener("click", function (e) { if (e.detail === 0) aksi(); });
    if (el.tagName !== "BUTTON") {
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        aksi();
      });
    }
  }
  document.querySelectorAll(".sumber").forEach(function (b) { pasangSeret(b, b.dataset.jenis, false); });

  // Balok yang sudah di kotak: pasang saat ditambahkan
  new MutationObserver(function (daftar) {
    daftar.forEach(function (m) {
      m.addedNodes.forEach(function (n) {
        if (n.nodeType === 1 && (n.classList.contains("batang") || n.classList.contains("lepas"))) {
          pasangSeret(n, n.classList.contains("batang") ? "batang" : "balok", true);
        }
      });
    });
  }).observe($("kotakPuluhan").parentNode, { childList: true, subtree: true });

  // ---------- Isian: hanya angka ----------
  [inPuluhan, inSatuan, inLambang].forEach(function (inp) {
    inp.addEventListener("input", function () {
      var bersih = inp.value.replace(/\D/g, "").slice(0, inp.maxLength);
      if (bersih !== inp.value) inp.value = bersih;
      var lab = inp.closest(".isian");
      lab.classList.remove("salah", "benar");
      // Lanjut otomatis ke kolom berikutnya
      if (bersih.length >= inp.maxLength) {
        if (inp === inPuluhan) inSatuan.focus();
        else if (inp === inSatuan) inLambang.focus();
      }
    });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); cek(); } });
  });

  // ---------- Cek ----------
  function namaKode(k) {
    return { A: nama().grup + " puluhan", B: nama().benda + " satuan", C: "isian puluhan", D: "isian satuan", E: "lambang bilangan" }[k];
  }

  function cek() {
    if (state.sudahBenar) return;
    var n = state.angka, p = Math.floor(n / 10), s = n % 10;
    var hasil = {
      A: jumlah("batang") === p,
      B: jumlah("balok") === s,
      C: inPuluhan.value !== "" && Number(inPuluhan.value) === p,
      D: inSatuan.value !== "" && Number(inSatuan.value) === s,
      E: inLambang.value === String(n)
    };
    var el = {
      A: $("kotakPuluhan"), B: $("kotakSatuan"),
      C: inPuluhan.closest(".isian"), D: inSatuan.closest(".isian"), E: inLambang.closest(".isian")
    };
    var salah = [];
    Object.keys(hasil).forEach(function (k) {
      el[k].classList.remove("salah", "benar");
      el[k].classList.add(hasil[k] ? "benar" : "salah");
      if (!hasil[k]) { salah.push(k); getar(el[k]); }
    });

    umpan.hidden = false;
    setTimeout(function () { umpan.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 520);
    if (!salah.length) {
      state.sudahBenar = true;
      state.skor++;
      $("skor").textContent = state.skor;
      umpan.className = "umpan oke";
      umpan.textContent = "🎉 Benar! " + n + " terdiri dari " + p + " puluhan dan " + s + " satuan.";
      tombolCek.hidden = true;
      tombolLanjut.hidden = false;
      tombolLanjut.focus({ preventScroll: true });
      bunyiBenar();
      kembangApi();
      bicara("Hebat, benar! " + terbilang(n) + " terdiri dari " + terbilang(p) + " puluhan dan " + terbilang(s) + " satuan.", 700);
      return;
    }

    state.salahSoalIni = true;
    umpan.className = "umpan ups";
    umpan.innerHTML = "";
    umpan.append("Coba lagi! Yang belum tepat: ");
    salah.forEach(function (k, i) {
      var b = document.createElement("span"); b.className = "kode"; b.textContent = k;
      umpan.append(b, " " + namaKode(k) + (i < salah.length - 1 ? ", " : "."));
    });
    bunyiSalah();
    if (navigator.vibrate) navigator.vibrate([90, 50, 90]);
    var pertama = el[salah[0]];
    if (pertama.getBoundingClientRect().top < 0) pertama.scrollIntoView({ behavior: "smooth", block: "center" });
  }

  // ---------- Kembang api ----------
  var kanvas = $("kembangApi"), ctx = kanvas.getContext("2d"), partikel = [], jalan = false;
  var WARNA = ["#ff5d8f", "#ffd23f", "#24ecf0", "#7bd389", "#ff9f1c", "#a78bfa", "#ffffff"];
  function ukurKanvas() {
    var d = Math.min(window.devicePixelRatio || 1, 2);
    kanvas.width = innerWidth * d; kanvas.height = innerHeight * d;
    ctx.setTransform(d, 0, 0, d, 0, 0);
  }
  function letus(x, y) {
    var warna = WARNA[Math.floor(Math.random() * WARNA.length)], jumlahP = 90;
    for (var i = 0; i < jumlahP; i++) {
      var sudut = (Math.PI * 2 * i) / jumlahP, laju = 3 + Math.random() * 6;
      partikel.push({ x: x, y: y, vx: Math.cos(sudut) * laju, vy: Math.sin(sudut) * laju, umur: 0, maks: 70 + Math.random() * 35,
        warna: Math.random() < 0.25 ? "#ffffff" : warna, r: 2 + Math.random() * 2 });
    }
  }
  function langkahApi() {
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    partikel = partikel.filter(function (p) { return p.umur < p.maks; });
    partikel.forEach(function (p) {
      p.umur++; p.vx *= 0.97; p.vy = p.vy * 0.97 + 0.08; p.x += p.vx; p.y += p.vy;
      ctx.globalAlpha = Math.max(0, 1 - p.umur / p.maks);
      ctx.fillStyle = p.warna;
      ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalAlpha = 1;
    if (partikel.length) requestAnimationFrame(langkahApi);
    else { jalan = false; ctx.clearRect(0, 0, innerWidth, innerHeight); }
  }
  function kembangApi() {
    ukurKanvas();
    var tenang = matchMedia("(prefers-reduced-motion: reduce)").matches;
    var kali = tenang ? 1 : 6;
    for (var i = 0; i < kali; i++) {
      (function (i) {
        setTimeout(function () {
          letus(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.15 + Math.random() * 0.4));
          bunyiLetus(0);
          if (!jalan) { jalan = true; requestAnimationFrame(langkahApi); }
        }, i * 260);
      })(i);
    }
  }
  window.addEventListener("resize", function () { if (jalan) ukurKanvas(); });

  // ---------- Tombol ----------
  tombolCek.addEventListener("click", cek);
  tombolLanjut.addEventListener("click", function () {
    state.nomor++;
    soalBaru();
    window.scrollTo({ top: 0, behavior: "smooth" });
    ucapSoal();
  });
  $("ulang").addEventListener("click", function () { if (!state.sudahBenar) kosongkan(); });
  $("dengarSoal").addEventListener("click", ucapSoal);
  // Ganti gambar: susunan murid tetap, hanya tampilannya yang berubah. Pilihan disimpan bersama halaman belajar.
  try {
    var simpanTema = localStorage.getItem("tema");
    if (TEMA.hasOwnProperty(simpanTema)) document.querySelector('input[name="tema"][value="' + simpanTema + '"]').checked = true;
  } catch (e) { /* penyimpanan tidak tersedia */ }
  pasangTema(document.querySelector('input[name="tema"]:checked').value);
  document.querySelectorAll('input[name="tema"]').forEach(function (r) {
    r.addEventListener("change", function () {
      pasangTema(r.value);
      try { localStorage.setItem("tema", r.value); } catch (e) { /* abaikan */ }
    });
  });

  document.querySelectorAll('input[name="level"]').forEach(function (r) {
    r.addEventListener("change", function () { soalBaru(); ucapSoal(); });
  });

  soalBaru();

  // Untuk uji otomatis
  window.__gamePS = { state: state, taruh: taruh, cek: cek, kembangApi: kembangApi };
})();
