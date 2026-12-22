(function () {
  "use strict";

  // Nama huruf dalam bahasa Indonesia dan contoh kata yang dikenal anak
  var HURUF = [
    { h: "a", nama: "a", kata: "ayam", emoji: "🐔" },
    { h: "b", nama: "be", kata: "bola", emoji: "⚽" },
    { h: "c", nama: "ce", kata: "cicak", emoji: "🦎" },
    { h: "d", nama: "de", kata: "domba", emoji: "🐑" },
    { h: "e", nama: "e", kata: "ember", emoji: "🪣" },
    { h: "f", nama: "ef", kata: "foto", emoji: "📷" },
    { h: "g", nama: "ge", kata: "gajah", emoji: "🐘" },
    { h: "h", nama: "ha", kata: "harimau", emoji: "🐯" },
    { h: "i", nama: "i", kata: "ikan", emoji: "🐟" },
    { h: "j", nama: "je", kata: "jeruk", emoji: "🍊" },
    { h: "k", nama: "ka", kata: "kucing", emoji: "🐱" },
    { h: "l", nama: "el", kata: "lampu", emoji: "💡" },
    { h: "m", nama: "em", kata: "mata", emoji: "👁️" },
    { h: "n", nama: "en", kata: "nanas", emoji: "🍍" },
    { h: "o", nama: "o", kata: "obor", emoji: "🔥" },
    { h: "p", nama: "pe", kata: "payung", emoji: "☂️" },
    { h: "q", nama: "ki", kata: "Quran", emoji: "📖" },
    { h: "r", nama: "er", kata: "rumah", emoji: "🏠" },
    { h: "s", nama: "es", kata: "sapi", emoji: "🐄" },
    { h: "t", nama: "te", kata: "tomat", emoji: "🍅" },
    { h: "u", nama: "u", kata: "ular", emoji: "🐍" },
    { h: "v", nama: "ve", kata: "vas", emoji: "🏺" },
    { h: "w", nama: "we", kata: "wortel", emoji: "🥕" },
    { h: "x", nama: "eks", kata: "xilofon", emoji: "🎵" },
    { h: "y", nama: "ye", kata: "yoyo", emoji: "🪀" },
    { h: "z", nama: "zet", kata: "zebra", emoji: "🦓" }
  ];
  var VOKAL = ["a", "i", "u", "e", "o"];
  var KONSONAN = ["b", "c", "d", "f", "g", "h", "j", "k", "l", "m", "n", "p", "r", "s", "t", "w", "y", "z"];
  var KATA = [
    { suku: ["bo", "la"], emoji: "⚽" }, { suku: ["bu", "ku"], emoji: "📖" }, { suku: ["ma", "ta"], emoji: "👁️" },
    { suku: ["sa", "pi"], emoji: "🐄" }, { suku: ["ku", "da"], emoji: "🐴" }, { suku: ["to", "pi"], emoji: "🎩" },
    { suku: ["ba", "ju"], emoji: "👕" }, { suku: ["ka", "ki"], emoji: "🦶" }, { suku: ["ro", "ti"], emoji: "🍞" },
    { suku: ["gi", "gi"], emoji: "🦷" }, { suku: ["su", "su"], emoji: "🥛" }, { suku: ["na", "si"], emoji: "🍚" },
    { suku: ["ru", "sa"], emoji: "🦌" }, { suku: ["da", "si"], emoji: "👔" }, { suku: ["se", "pa", "tu"], emoji: "👟" },
    { suku: ["ke", "la", "pa"], emoji: "🥥" }
  ];
  var SLOT = 10;
  var WARNA_SERPIHAN = ["#8c8c8c", "#6e6e6e", "#a3a3a3", "#45e0d8", "#1fa8a1"];
  var WARNA_PESTA = ["#7fd147", "#45e0d8", "#ffe066", "#ff6b4a", "#ffffff"];

  var $ = function (id) { return document.getElementById(id); };
  var lapisan = $("lapisan");
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function animasi(el, kf, opsi) {
    if (reduceMotion || !el.animate) return null;
    return el.animate(kf, opsi);
  }
  function lompat(el) {
    animasi(el, [{ transform: "none" }, { transform: "translateY(-10px) scale(1.08)", offset: 0.4 }, { transform: "none" }], { duration: 320, easing: "ease-out" });
  }
  function acak(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }
  function ambil(arr) { return arr[acak(0, arr.length - 1)]; }

  // ---------- Suara ----------
  var saklarSuara = $("saklarSuara");
  var suaraNyala = true;
  var audioCtx = null;
  var bisaBicara = "speechSynthesis" in window;
  var suaraId = null;

  try { suaraNyala = localStorage.getItem("suara") !== "mati"; } catch (e) { /* abaikan */ }

  function pasangSaklar() {
    saklarSuara.setAttribute("aria-pressed", String(suaraNyala));
    saklarSuara.textContent = suaraNyala ? "🔊 Suara nyala" : "🔇 Suara mati";
  }
  pasangSaklar();
  saklarSuara.addEventListener("click", function () {
    suaraNyala = !suaraNyala;
    if (!suaraNyala && bisaBicara) speechSynthesis.cancel();
    pasangSaklar();
    try { localStorage.setItem("suara", suaraNyala ? "nyala" : "mati"); } catch (e) { /* abaikan */ }
  });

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
    var o = c.createOscillator();
    var gain = c.createGain();
    o.type = jenis || "square";
    o.frequency.setValueAtTime(frek, t);
    if (frekAkhir) o.frequency.exponentialRampToValueAtTime(frekAkhir, t + lama);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume || 0.15, t + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(gain);
    gain.connect(c.destination);
    o.start(t);
    o.stop(t + lama + 0.02);
  }
  function bunyiKetuk() { nada(660, 0, 0.07, 0.1, "square", 880); }
  function bunyiTok() { nada(150, 0, 0.08, 0.2, "square", 80); }
  function bunyiPecah() { nada(300, 0, 0.12, 0.2, "square", 60); nada(988, 0.1, 0.1, 0.12); nada(1319, 0.18, 0.16, 0.12); }
  function bunyiDenting() { nada(1760, 0, 0.08, 0.1); nada(1400, 0.07, 0.12, 0.08); }
  function bunyiMasuk() { nada(1047, 0, 0.1, 0.12, "triangle", 1568); }
  function bunyiLevel() { [523, 659, 784, 1047, 1319].forEach(function (f, i) { nada(f, i * 0.1, 0.18, 0.14); }); }

  // Hanya memakai suara bahasa Indonesia. Android lama memakai kode "in" untuk bahasa Indonesia.
  function pilihSuaraId() {
    if (!bisaBicara) return null;
    var terbaik = null;
    var nilaiTerbaik = -1;
    speechSynthesis.getVoices().forEach(function (v) {
      if (!/^(id|in)([-_]|$)/i.test(v.lang) && !/indonesia/i.test(v.name)) return;
      var nilai = (/natural|online|google/i.test(v.name) ? 2 : 0) + (v.localService ? 1 : 0);
      if (nilai > nilaiTerbaik) { terbaik = v; nilaiTerbaik = nilai; }
    });
    suaraId = terbaik;
    return suaraId;
  }
  function cekSuara() {
    $("tanpaSuara").hidden = !!(!bisaBicara ? false : pilihSuaraId());
  }
  if (bisaBicara) {
    pilihSuaraId();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", cekSuara);
  }
  setTimeout(cekSuara, 1500);

  function bisaUcap() { return suaraNyala && bisaBicara && (suaraId || pilihSuaraId()); }

  // Ucapkan satu teks; selesai() dipanggil saat ucapan berakhir (atau segera bila tidak ada suara)
  function bicara(teks, selesai) {
    if (!bisaUcap()) {
      if (selesai) setTimeout(selesai, 650);
      return;
    }
    speechSynthesis.cancel();
    setTimeout(function () {
      var u = new SpeechSynthesisUtterance(teks);
      u.lang = suaraId.lang;
      u.voice = suaraId;
      u.rate = 0.8;
      u.pitch = 1.1;
      var sudah = false;
      function akhir() { if (!sudah) { sudah = true; if (selesai) selesai(); } }
      u.onend = akhir;
      u.onerror = akhir;
      setTimeout(akhir, 2500 + teks.length * 120); // pengaman bila onend tidak terpanggil
      speechSynthesis.speak(u);
    }, 60);
  }

  // Ucapkan beberapa teks berurutan; sebelum(i) dipanggil tepat sebelum teks ke-i diucapkan
  var rantaiId = 0;
  function bicaraUrut(daftar, sebelum) {
    var id = ++rantaiId;
    var i = 0;
    (function lanjut() {
      if (id !== rantaiId || i >= daftar.length) return;
      if (sebelum) sebelum(i);
      var teks = daftar[i++];
      bicara(teks, function () { setTimeout(lanjut, 250); });
    })();
  }
  function hentikanUcapan() {
    rantaiId++;
    if (bisaBicara) speechSynthesis.cancel();
  }

  // ---------- Tab ----------
  var tabs = Array.prototype.slice.call(document.querySelectorAll('[role="tab"]'));
  tabs.forEach(function (t) {
    t.addEventListener("click", function () {
      hentikanUcapan();
      tabs.forEach(function (x) {
        var pilih = x === t;
        x.setAttribute("aria-selected", String(pilih));
        $(x.getAttribute("aria-controls")).hidden = !pilih;
      });
      if (t.id === "tab-tebak" && !soal) soalBaru(false);
    });
  });

  // ---------- Huruf ----------
  var gridHuruf = $("gridHuruf");
  HURUF.forEach(function (d) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "balok-huruf" + (VOKAL.indexOf(d.h) >= 0 ? " bijih-huruf" : "");
    b.textContent = d.h;
    b.setAttribute("aria-label", "Huruf " + d.h.toUpperCase() + ", dibaca " + d.nama);
    b.addEventListener("click", function () { tampilHuruf(d, b); });
    gridHuruf.appendChild(b);
  });

  function tampilHuruf(d, btn) {
    Array.prototype.forEach.call(gridHuruf.children, function (x) { x.classList.toggle("aktif", x === btn); });
    $("sorotHurufBesar").textContent = d.h.toUpperCase() + d.h;
    $("sorotNama").textContent = d.nama;
    $("sorotEmoji").textContent = d.emoji;
    $("sorotKata").textContent = d.kata;
    lompat(btn);
    lompat($("sorotHurufBesar"));
    bunyiKetuk();
    hentikanUcapan();
    bicaraUrut([d.nama, d.nama + ", seperti " + d.kata]);
  }

  // ---------- Suku kata ----------
  var konsonanAktif = "b";
  var pilihKonsonan = $("pilihKonsonan");
  var barisSuku = $("barisSuku");
  KONSONAN.forEach(function (k) {
    var b = document.createElement("button");
    b.type = "button";
    b.textContent = k;
    b.setAttribute("aria-pressed", String(k === konsonanAktif));
    b.addEventListener("click", function () {
      konsonanAktif = k;
      Array.prototype.forEach.call(pilihKonsonan.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); });
      isiSuku();
      bunyiKetuk();
    });
    pilihKonsonan.appendChild(b);
  });

  function isiSuku() {
    barisSuku.innerHTML = "";
    VOKAL.forEach(function (v, i) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "balok-huruf";
      b.textContent = konsonanAktif + v;
      b.setAttribute("aria-label", "Suku kata " + konsonanAktif + v);
      b.addEventListener("click", function () { gabung(v, b); });
      barisSuku.appendChild(b);
      animasi(b, [{ transform: "translateY(-40px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, delay: i * 60, easing: "ease-out", fill: "backwards" });
    });
    tulisGabung("a");
  }

  function tulisGabung(v) {
    $("gabungKonsonan").textContent = konsonanAktif;
    $("gabungVokal").textContent = v;
    $("gabungHasil").textContent = konsonanAktif + v;
    $("gabungTeks").innerHTML = konsonanAktif + " dan " + v + " dibaca <b>" + konsonanAktif + v + "</b>";
  }

  // Konsonan dan vokal meluncur bergabung menjadi suku kata
  function animasiGabung() {
    var k = $("gabungKonsonan");
    var v = $("gabungVokal");
    var hsl = $("gabungHasil");
    animasi(k, [{ transform: "translateX(-40px)" }, { transform: "translateX(8px)", offset: 0.7 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
    animasi(v, [{ transform: "translateX(40px)" }, { transform: "translateX(-8px)", offset: 0.7 }, { transform: "none" }], { duration: 420, easing: "ease-out" });
    animasi(hsl, [{ transform: "scale(.5)", opacity: 0 }, { transform: "scale(1.15)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }], { duration: 420, delay: 300, easing: "ease-out", fill: "backwards" });
  }

  function gabung(v, btn) {
    Array.prototype.forEach.call(barisSuku.children, function (x) { x.classList.toggle("aktif", x === btn); });
    tulisGabung(v);
    animasiGabung();
    lompat(btn);
    bunyiKetuk();
    hentikanUcapan();
    bicara(konsonanAktif + v);
  }

  $("bacaSemuaSuku").addEventListener("click", function () {
    hentikanUcapan();
    var tombol = Array.prototype.slice.call(barisSuku.children);
    bicaraUrut(VOKAL.map(function (v) { return konsonanAktif + v; }), function (i) {
      tombol.forEach(function (x, j) { x.classList.toggle("aktif", j === i); });
      tulisGabung(VOKAL[i]);
      animasiGabung();
      lompat(tombol[i]);
    });
  });

  isiSuku();

  // ---------- Kata ----------
  var gridKata = $("gridKata");
  KATA.forEach(function (d) {
    var b = document.createElement("button");
    b.type = "button";
    b.className = "kartu-kata";
    b.innerHTML = "<span>" + d.emoji + "</span>" + d.suku.join("-");
    b.setAttribute("aria-label", "Kata " + d.suku.join(""));
    b.addEventListener("click", function () { tampilKata(d, b); });
    gridKata.appendChild(b);
  });

  function tampilKata(d, btn) {
    Array.prototype.forEach.call(gridKata.children, function (x) { x.classList.toggle("aktif", x === btn); });
    var wadah = $("kataSuku");
    wadah.innerHTML = "";
    var balok = d.suku.map(function (s) {
      var el = document.createElement("span");
      el.className = "balok-huruf";
      el.textContent = s;
      wadah.appendChild(el);
      return el;
    });
    $("kataEmoji").textContent = d.emoji;
    var utuh = $("kataUtuh");
    utuh.textContent = d.suku.join("");
    utuh.style.visibility = "hidden";
    bunyiKetuk();
    hentikanUcapan();
    // Baca per suku kata, lalu kata utuhnya
    bicaraUrut(d.suku.concat([d.suku.join("")]), function (i) {
      balok.forEach(function (el, j) { el.classList.toggle("aktif", j === i); });
      if (i < balok.length) lompat(balok[i]);
      else {
        utuh.style.visibility = "visible";
        lompat(utuh);
        balok.forEach(lompat);
      }
    });
  }
  tampilKataAwal();
  function tampilKataAwal() {
    var d = KATA[0];
    $("kataSuku").innerHTML = d.suku.map(function (s) { return '<span class="balok-huruf">' + s + "</span>"; }).join("");
  }

  // ---------- Tebak bunyi ----------
  var hotbar = $("hotbar");
  for (var h = 0; h < SLOT; h++) {
    var kotak = document.createElement("span");
    kotak.className = "kotak";
    hotbar.appendChild(kotak);
  }
  var kotakHotbar = Array.prototype.slice.call(hotbar.children);
  var pilihanTebak = $("pilihanTebak");
  var pesanTebak = $("pesanTebak");
  var soal = null;
  var skor = { permata: 0, total: 0, level: 1, salah: 0, selesai: false, sibuk: false };

  function tulisSkor() { $("skor").textContent = "Level " + skor.level + " · 💎 " + skor.total; }
  function tulisPesan(teks, jenis) { pesanTebak.textContent = teks; pesanTebak.className = "pesan" + (jenis ? " " + jenis : ""); }

  // Pengecoh dibuat mirip: konsonan sama dengan vokal lain, atau vokal sama dengan konsonan lain
  function buatSoal() {
    if (Math.random() < 0.2) {
      var v = ambil(VOKAL);
      var lain = VOKAL.filter(function (x) { return x !== v; });
      var p1 = ambil(lain);
      var p2 = ambil(lain.filter(function (x) { return x !== p1; }));
      return { target: v, pilihan: [v, p1, p2] };
    }
    var k = ambil(KONSONAN);
    var vk = ambil(VOKAL);
    var target = k + vk;
    var set = [target];
    while (set.length < 3) {
      var c = Math.random() < 0.5
        ? k + ambil(VOKAL)
        : ambil(KONSONAN) + vk;
      if (set.indexOf(c) < 0) set.push(c);
    }
    return { target: target, pilihan: set };
  }

  function soalBaru(ucap) {
    soal = buatSoal();
    skor.salah = 0;
    skor.selesai = false;
    skor.sibuk = false;
    $("tebakPetunjuk").hidden = true;
    $("tebakLagi").hidden = true;
    tulisPesan("");
    var p = soal.pilihan.slice();
    for (var i = p.length - 1; i > 0; i--) { var j = acak(0, i); var t = p[i]; p[i] = p[j]; p[j] = t; }
    pilihanTebak.innerHTML = "";
    p.forEach(function (s, k) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "bijih";
      b.dataset.s = s;
      b.setAttribute("aria-label", "Gali bijih " + s);
      b.innerHTML = '<span class="retak"></span><span class="angka">' + s + "</span>";
      pilihanTebak.appendChild(b);
      animasi(b, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }],
        { duration: 320, delay: 150 + k * 90, easing: "ease-out", fill: "backwards" });
    });
    if (ucap) setTimeout(function () { bicara(soal.target); }, 400);
    if (!bisaUcap()) tulisPesan("Suara belum tersedia. Tekan “Lihat tulisannya” untuk melihat bunyi yang dicari.");
  }

  $("dengarSoal").addEventListener("click", function () {
    if (!soal) soalBaru(false);
    lompat($("dengarSoal"));
    bicara(soal.target);
  });
  $("lihatTulisan").addEventListener("click", function () {
    if (!soal) return;
    var p = $("tebakPetunjuk");
    p.textContent = soal.target;
    p.hidden = false;
    lompat(p);
  });
  $("tebakLagi").addEventListener("click", function () { hentikanUcapan(); soalBaru(true); });

  pilihanTebak.addEventListener("click", function (e) {
    var btn = e.target.closest(".bijih");
    if (!btn || btn.disabled || skor.selesai || skor.sibuk) return;
    gali(btn);
  });

  function buatBeliung(btn) {
    var r = btn.getBoundingClientRect();
    var bl = document.createElement("div");
    bl.className = "beliung";
    bl.style.left = (r.right - 30) + "px";
    bl.style.top = (r.top - 34) + "px";
    lapisan.appendChild(bl);
    return bl;
  }
  async function ayun(bl) {
    var a = animasi(bl, [{ transform: "rotate(40deg)" }, { transform: "rotate(-55deg)", offset: 0.55 }, { transform: "rotate(20deg)" }], { duration: 240, easing: "ease-in" });
    if (a) await a.finished.catch(function () {});
  }

  async function gali(btn) {
    skor.sibuk = true;
    var benar = btn.dataset.s === soal.target;
    var bl = buatBeliung(btn);
    for (var i = 1; i <= (benar ? 3 : 2); i++) {
      await ayun(bl);
      bunyiTok();
      btn.dataset.retak = i;
    }
    if (benar) {
      bl.remove();
      pecah(btn);
      return;
    }
    bunyiDenting();
    var a = animasi(bl, [{ transform: "rotate(20deg)" }, { transform: "translate(18px,-22px) rotate(70deg)", opacity: 0 }], { duration: 300, easing: "ease-out" });
    if (a) a.finished.then(function () { bl.remove(); }, function () { bl.remove(); }); else bl.remove();
    btn.dataset.retak = 0;
    btn.disabled = true;
    btn.classList.add("keras");
    animasi(btn, [{ transform: "none" }, { transform: "translateX(-7px)" }, { transform: "translateX(7px)" }, { transform: "none" }], { duration: 320 });
    skor.salah++;
    tulisPesan("Bunyinya beda! Dengarkan lagi, lalu gali bijih lain.", "salah");
    bicara(btn.dataset.s, function () { setTimeout(function () { bicara(soal.target); }, 300); });
    skor.sibuk = false;
  }

  function pecah(btn) {
    skor.selesai = true;
    skor.sibuk = false;
    var r = btn.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    btn.classList.add("pecah");
    bunyiPecah();
    serpihan(cx, cy, WARNA_SERPIHAN, 14);
    Array.prototype.forEach.call(pilihanTebak.children, function (b) { b.disabled = true; });

    var kotak = kotakHotbar[skor.permata];
    var kr = kotak.getBoundingClientRect();
    var p = document.createElement("span");
    p.className = "permata-terbang";
    p.style.left = cx + "px";
    p.style.top = cy + "px";
    lapisan.appendChild(p);
    var dx = kr.left + kr.width / 2 - cx;
    var dy = kr.top + kr.height / 2 - cy;
    var a = animasi(p, [
      { transform: "translate(0,0) scale(.4)" },
      { transform: "translate(" + dx * 0.3 + "px," + (dy * 0.3 - 80) + "px) scale(1.4)", offset: 0.35 },
      { transform: "translate(" + dx + "px," + dy + "px) scale(.8)" }
    ], { duration: 800, easing: "cubic-bezier(.4,0,.3,1)" });
    function masuk() {
      p.remove();
      kotak.classList.add("isi");
      bunyiMasuk();
      skor.permata++;
      skor.total++;
      tulisSkor();
      if (skor.permata >= SLOT) naikLevel();
    }
    if (a) a.finished.then(masuk, masuk); else masuk();

    var petunjuk = $("tebakPetunjuk");
    petunjuk.textContent = soal.target;
    petunjuk.hidden = false;
    tulisPesan(skor.salah === 0 ? "Hebat! Kamu mendengar dengan tepat!" : "Berhasil! Kamu dapat permata!", "benar");
    $("tebakLagi").hidden = false;
    bicara("Benar, " + soal.target);
  }

  function serpihan(cx, cy, warna, jumlah) {
    if (reduceMotion) return;
    for (var i = 0; i < jumlah; i++) {
      var s = document.createElement("span");
      s.className = "serpihan";
      s.style.left = cx + "px";
      s.style.top = cy + "px";
      s.style.background = warna[i % warna.length];
      lapisan.appendChild(s);
      var vx = (Math.random() * 2 - 1) * 110;
      var vy = -60 - Math.random() * 110;
      var a = s.animate([
        { transform: "translate(0,0)" },
        { transform: "translate(" + vx * 0.6 + "px," + vy * 0.6 + "px)", offset: 0.4 },
        { transform: "translate(" + vx + "px," + (vy + 260) + "px)", opacity: 0 }
      ], { duration: 700 + Math.random() * 300, easing: "cubic-bezier(.2,.6,.6,1)" });
      a.finished.then((function (el) { return function () { el.remove(); }; })(s));
    }
  }

  function naikLevel() {
    skor.level++;
    tulisSkor();
    bunyiLevel();
    tulisPesan("Hotbar penuh! Naik ke level " + skor.level + "!", "benar");
    var r = hotbar.getBoundingClientRect();
    serpihan(r.left + r.width / 2, r.top, WARNA_PESTA, 40);
    setTimeout(function () {
      kotakHotbar.forEach(function (k) { k.classList.remove("isi"); });
      skor.permata = 0;
    }, 1200);
  }

  tulisSkor();

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("../../sw.js").catch(function () { /* tetap jalan tanpa offline */ });
    });
  }
})();
