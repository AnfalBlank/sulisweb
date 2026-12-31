// Perangkat game bersama untuk semua modul (Kereta, Bandingkan, Tambang Bilangan, Tambang Huruf, Tata Surya).
// Isinya: saklar suara, bunyi efek (dibuat browser, jalan offline), suara bahasa Indonesia, kembang api,
// getar, seret-lepas (mouse & sentuh & keyboard), dan penilaian kolom berkode (A, B, C, ...).
// Pakai: <script src="../../assets/game-kit.js"></script> sebelum game.js, lalu panggil GameKit.*
(function () {
  "use strict";

  var tenang = function () { return window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches; };

  // ---------- Suara nyala/mati (sama dengan modul: localStorage "suara") ----------
  var suaraNyala = true;
  try { suaraNyala = localStorage.getItem("suara") !== "mati"; } catch (e) { /* abaikan */ }
  var elInfoSuara = null;

  function pasangSaklar(tombol) {
    if (!tombol) return;
    var tulis = function () {
      tombol.setAttribute("aria-pressed", String(suaraNyala));
      tombol.textContent = suaraNyala ? "🔊 Suara nyala" : "🔇 Suara mati";
    };
    tulis();
    tombol.addEventListener("click", function () {
      suaraNyala = !suaraNyala;
      if (!suaraNyala) diam();
      tulis();
      try { localStorage.setItem("suara", suaraNyala ? "nyala" : "mati"); } catch (e) { /* abaikan */ }
    });
  }

  // ---------- Bunyi efek ----------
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
  var bunyi = {
    nada: nada,
    klik: function () { nada(700, 0, 0.06, 0.15, "triangle", 900); },
    taruh: function () { nada(520, 0, 0.12, 0.25, "triangle", 780); },
    ambil: function () { nada(600, 0, 0.1, 0.2, "triangle", 380); },
    tolak: function () { nada(220, 0, 0.18, 0.18, "square", 160); },
    salah: function () {
      nada(300, 0, 0.22, 0.22, "sawtooth", 200);
      nada(200, 0.2, 0.32, 0.22, "sawtooth", 120);
    },
    benar: function () {
      [523, 659, 784, 1047].forEach(function (f, i) { nada(f, i * 0.1, 0.3, 0.25); });
      nada(1568, 0.45, 0.5, 0.15, "sine");
    },
    naikLevel: function () {
      [523, 659, 784, 1047, 1319, 1568].forEach(function (f, i) { nada(f, i * 0.09, 0.28, 0.22); });
    },
    letus: function () { nada(900 + Math.random() * 500, 0, 0.25, 0.08, "sine", 120); }
  };

  // ---------- Suara bahasa Indonesia saja (Android lama memakai kode "in") ----------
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
  }
  // Mengembalikan false jika tidak bisa dibacakan (tidak ada suara bahasa Indonesia)
  function bicara(teks, jeda, opsi) {
    if (!suaraNyala || !bisaBicara) return false;
    if (!suaraId && !pilihSuaraId()) { if (elInfoSuara) elInfoSuara.hidden = false; return false; }
    if (elInfoSuara) elInfoSuara.hidden = true;
    speechSynthesis.cancel();
    setTimeout(function () {
      var u = new SpeechSynthesisUtterance(teks);
      u.lang = suaraId.lang; u.voice = suaraId;
      u.rate = (opsi && opsi.rate) || 0.9; u.pitch = (opsi && opsi.pitch) || 1.1;
      if (opsi && opsi.selesai) { u.onend = opsi.selesai; u.onerror = opsi.selesai; }
      speechSynthesis.speak(u);
    }, jeda || 60);
    return true;
  }
  function diam() { if (bisaBicara) speechSynthesis.cancel(); }

  var KATA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  function terbilang(n) {
    if (n < 0) return "minus " + terbilang(-n);
    if (n < 12) return KATA[n];
    if (n < 20) return KATA[n - 10] + " belas";
    if (n < 100) { var p = Math.floor(n / 10), s = n % 10; return KATA[p] + " puluh" + (s ? " " + KATA[s] : ""); }
    if (n < 200) return "seratus" + (n > 100 ? " " + terbilang(n - 100) : "");
    return terbilang(Math.floor(n / 100)) + " ratus" + (n % 100 ? " " + terbilang(n % 100) : "");
  }

  // ---------- Acak ----------
  function acak(min, maks) { return min + Math.floor(Math.random() * (maks - min + 1)); }
  function kocok(daftar) {
    var a = daftar.slice();
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  // ---------- Getar ----------
  function getar(el) {
    if (!el) return;
    el.classList.remove("gk-getar");
    void el.offsetWidth; // mulai ulang animasi
    el.classList.add("gk-getar");
  }
  document.addEventListener("animationend", function (e) { if (e.animationName === "gk-getar") e.target.classList.remove("gk-getar"); });
  function getarHP(pola) { if (navigator.vibrate) navigator.vibrate(pola || 60); }

  function animasi(el, kf, opsi) {
    if (el && el.animate && !tenang()) return el.animate(kf, opsi);
    return null;
  }

  // ---------- Kembang api ----------
  var kanvas = null, ctx = null, partikel = [], jalan = false;
  var WARNA = ["#ff5d8f", "#ffd23f", "#24ecf0", "#7bd389", "#ff9f1c", "#a78bfa", "#ffffff"];
  function siapkanKanvas() {
    if (!kanvas) {
      kanvas = document.querySelector("canvas.gk-kembang-api");
      if (!kanvas) {
        kanvas = document.createElement("canvas");
        kanvas.className = "gk-kembang-api";
        kanvas.setAttribute("aria-hidden", "true");
        document.body.appendChild(kanvas);
      }
      ctx = kanvas.getContext("2d");
      window.addEventListener("resize", function () { if (jalan) ukurKanvas(); });
    }
    ukurKanvas();
  }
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
  function kembangApi(kali) {
    siapkanKanvas();
    kali = tenang() ? 1 : (kali || 6);
    for (var i = 0; i < kali; i++) {
      (function (i) {
        setTimeout(function () {
          letus(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.15 + Math.random() * 0.4));
          bunyi.letus();
          if (!jalan) { jalan = true; requestAnimationFrame(langkahApi); }
        }, i * 260);
      })(i);
    }
  }

  // ---------- Seret-lepas ----------
  // GameKit.seret(el, {
  //   hantu: function () { return elemen salinan untuk diseret },   (default: el.cloneNode(true))
  //   sasaran: ".slot",                    pemilih CSS tempat tujuan
  //   lepas: function (tujuan, e) {},      dipanggil saat dilepas di atas tujuan (tujuan bisa null = di luar)
  //   ketuk: function () {}                ketukan tanpa geser, Enter/Spasi, atau pembaca layar
  //   boleh: function () { return true }   false = seret dimatikan (mis. soal sudah selesai)
  // })
  function seret(el, opsi) {
    var s = null;
    el.style.touchAction = "none";
    function tujuanDi(x, y) {
      var t = document.elementFromPoint(x, y);
      return t && opsi.sasaran ? t.closest(opsi.sasaran) : null;
    }
    el.addEventListener("pointerdown", function (e) {
      if (e.button > 0 || (opsi.boleh && !opsi.boleh())) return;
      s = { x0: e.clientX, y0: e.clientY, id: e.pointerId, hantu: null, tujuan: null };
      try { el.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
    });
    el.addEventListener("pointermove", function (e) {
      if (!s || e.pointerId !== s.id) return;
      if (!s.hantu) {
        if (Math.abs(e.clientX - s.x0) + Math.abs(e.clientY - s.y0) < 8) return;
        s.hantu = opsi.hantu ? opsi.hantu() : el.cloneNode(true);
        s.hantu.removeAttribute("id");
        s.hantu.classList.add("gk-hantu");
        var r0 = el.getBoundingClientRect();
        s.hantu.style.width = r0.width + "px";
        document.body.appendChild(s.hantu);
        el.classList.add("gk-diseret");
      }
      e.preventDefault();
      var r = s.hantu.getBoundingClientRect();
      s.hantu.style.transform = "translate(" + (e.clientX - r.width / 2) + "px," + (e.clientY - r.height / 2) + "px) rotate(-5deg)";
      var t = tujuanDi(e.clientX, e.clientY);
      if (t !== s.tujuan) {
        if (s.tujuan) s.tujuan.classList.remove("gk-siap");
        if (t) t.classList.add("gk-siap");
        s.tujuan = t;
      }
    });
    function akhir(e, batal) {
      if (!s || e.pointerId !== s.id) return;
      var d = s; s = null;
      if (d.tujuan) d.tujuan.classList.remove("gk-siap");
      if (!d.hantu) { if (!batal && opsi.ketuk) opsi.ketuk(e); return; }
      d.hantu.remove();
      el.classList.remove("gk-diseret");
      if (!batal && opsi.lepas) opsi.lepas(d.tujuan, e);
    }
    el.addEventListener("pointerup", function (e) { akhir(e, false); });
    el.addEventListener("pointercancel", function (e) { akhir(e, true); });
    // Keyboard dan pembaca layar
    el.addEventListener("click", function (e) { if (e.detail === 0 && opsi.ketuk && (!opsi.boleh || opsi.boleh())) opsi.ketuk(e); });
    if (el.tagName !== "BUTTON") {
      if (!el.hasAttribute("tabindex")) el.setAttribute("tabindex", "0");
      if (!el.hasAttribute("role")) el.setAttribute("role", "button");
      el.addEventListener("keydown", function (e) {
        if (e.key !== "Enter" && e.key !== " ") return;
        e.preventDefault();
        if (opsi.ketuk && (!opsi.boleh || opsi.boleh())) opsi.ketuk(e);
      });
    }
  }

  // ---------- Penilaian kolom berkode ----------
  // GameKit.nilai({
  //   hasil: { A: true, B: false, ... },     benar/salah tiap kolom
  //   el:    { A: elemen, B: elemen, ... },  elemen yang diberi tanda hijau/merah dan digetarkan
  //   nama:  { A: "gerbong 1", ... },        nama kolom untuk pesan
  //   umpan: elemen pesan,
  //   pesanBenar: "🎉 Benar! ...",  ucapBenar: "Hebat, benar! ..."  (dibacakan, boleh kosong)
  // })  -> true jika semua benar
  function nilai(o) {
    var salah = [];
    Object.keys(o.hasil).forEach(function (k) {
      var el = o.el[k];
      if (!el) return;
      el.classList.remove("gk-salah", "gk-benar");
      el.classList.add(o.hasil[k] ? "gk-benar" : "gk-salah");
      if (!o.hasil[k]) { salah.push(k); getar(el); }
    });
    var u = o.umpan;
    u.hidden = false;
    setTimeout(function () { u.scrollIntoView({ behavior: tenang() ? "auto" : "smooth", block: "nearest" }); }, 520);
    if (!salah.length) {
      u.className = "gk-umpan gk-oke";
      u.textContent = o.pesanBenar || "🎉 Benar!";
      bunyi.benar();
      kembangApi();
      if (o.ucapBenar) bicara(o.ucapBenar, 700);
      return true;
    }
    u.className = "gk-umpan gk-ups";
    u.innerHTML = "";
    u.append(o.pesanSalah || "Coba lagi! Yang belum tepat: ");
    salah.forEach(function (k, i) {
      var b = document.createElement("span"); b.className = "gk-kode"; b.textContent = k;
      u.append(b, " " + (o.nama && o.nama[k] ? o.nama[k] : "") + (i < salah.length - 1 ? ", " : "."));
    });
    bunyi.salah();
    getarHP([90, 50, 90]);
    var pertama = o.el[salah[0]];
    if (pertama && pertama.getBoundingClientRect().top < 0) pertama.scrollIntoView({ behavior: "smooth", block: "center" });
    return false;
  }
  // Hapus semua tanda hijau/merah dan sembunyikan pesan
  function hapusTanda(akar, umpan) {
    (akar || document).querySelectorAll(".gk-salah, .gk-benar").forEach(function (el) { el.classList.remove("gk-salah", "gk-benar"); });
    if (umpan) { umpan.hidden = true; umpan.className = "gk-umpan"; }
  }

  // Pesan singkat (mis. penolakan saat menaruh di tempat yang salah)
  var timerPesan = 0;
  function pesan(el, teks, kotak) {
    el.textContent = teks;
    el.hidden = false;
    clearTimeout(timerPesan);
    timerPesan = setTimeout(function () { el.hidden = true; }, 3200);
    if (kotak) {
      kotak.classList.add("gk-tolak"); getar(kotak);
      setTimeout(function () { kotak.classList.remove("gk-tolak"); }, 600);
    }
    bunyi.tolak();
    getarHP(60);
  }

  // Isian hanya angka, lanjut otomatis ke isian berikutnya, Enter = cek
  function isianAngka(daftar, cek) {
    daftar.forEach(function (inp, i) {
      inp.addEventListener("input", function () {
        var bersih = inp.value.replace(/\D/g, "").slice(0, inp.maxLength > 0 ? inp.maxLength : 3);
        if (bersih !== inp.value) inp.value = bersih;
        var lab = inp.closest(".gk-isian") || inp;
        lab.classList.remove("gk-salah", "gk-benar");
        if (inp.maxLength > 0 && bersih.length >= inp.maxLength && daftar[i + 1]) daftar[i + 1].focus();
      });
      inp.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); if (cek) cek(); } });
    });
  }

  // Pilihan level (radio name="level"), disimpan per game
  function level(kunci, padaGanti) {
    var radios = document.querySelectorAll('input[name="level"]');
    try {
      var simpan = localStorage.getItem("level-" + kunci);
      radios.forEach(function (r) { if (r.value === simpan) r.checked = true; });
    } catch (e) { /* abaikan */ }
    radios.forEach(function (r) {
      r.addEventListener("change", function () {
        try { localStorage.setItem("level-" + kunci, r.value); } catch (e) { /* abaikan */ }
        if (padaGanti) padaGanti(r.value);
      });
    });
    var c = document.querySelector('input[name="level"]:checked');
    return c ? c.value : null;
  }
  function levelAktif() {
    var c = document.querySelector('input[name="level"]:checked');
    return c ? c.value : null;
  }

  function daftarkanOffline() {
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("../../sw.js").catch(function () { /* tetap jalan tanpa offline */ });
    }
  }

  window.GameKit = {
    siapkan: function (o) {
      o = o || {};
      pasangSaklar(o.saklar);
      elInfoSuara = o.infoSuara || null;
      if (o.dengar && !bisaBicara) o.dengar.hidden = true;
      daftarkanOffline();
    },
    bunyi: bunyi,
    bicara: bicara,
    diam: diam,
    bisaBicara: function () { return bisaBicara && !!(suaraId || pilihSuaraId()); },
    suaraNyala: function () { return suaraNyala; },
    terbilang: terbilang,
    acak: acak,
    kocok: kocok,
    getar: getar,
    getarHP: getarHP,
    animasi: animasi,
    kembangApi: kembangApi,
    seret: seret,
    nilai: nilai,
    hapusTanda: hapusTanda,
    pesan: pesan,
    isianAngka: isianAngka,
    level: level,
    levelAktif: levelAktif
  };
})();
