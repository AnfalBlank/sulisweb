(function () {
  "use strict";

  var KALIMAT = { besar: "lebih besar dari", kecil: "lebih kecil dari", sama: "sama dengan" };
  var WARNA_KONFETI = ["#24ecf0", "#ffd23f", "#ff6b4a", "#7bd389", "#6aa8ff", "#c38bff"];

  var $ = function (id) { return document.getElementById(id); };
  var kartuBil = [$("kartuKiri"), $("kartuKanan")];
  var pilihan = $("pilihan");
  var pesan = $("pesan");
  var kalimatHasil = $("kalimatHasil");
  var tombolBerikutnya = $("berikutnya");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var state = { a: 0, b: 0, soal: 1, bintang: 0, salah: 0, selesai: false };

  function animasi(el, kf, opsi) {
    if (reduceMotion || !el.animate) return null;
    return el.animate(kf, opsi);
  }

  function acak(min, max) {
    return min + Math.floor(Math.random() * (max - min + 1));
  }

  function tulisPesan(teks, jenis) {
    pesan.textContent = teks;
    pesan.className = "pesan" + (jenis ? " " + jenis : "");
  }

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
    o.type = jenis || "triangle";
    o.frequency.setValueAtTime(frek, t);
    if (frekAkhir) o.frequency.exponentialRampToValueAtTime(frekAkhir, t + lama);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(volume || 0.25, t + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(gain);
    gain.connect(c.destination);
    o.start(t);
    o.stop(t + lama + 0.02);
  }

  function bunyiKartu() { nada(420, 0, 0.14, 0.2, "triangle", 220); }
  function bunyiSorot() { nada(660, 0, 0.12, 0.2, "triangle", 990); }
  function bunyiSalah() { nada(220, 0, 0.16, 0.18, "square", 150); nada(180, 0.14, 0.2, 0.16, "square", 120); }
  function bunyiBenar() { [523, 659, 784, 1047].forEach(function (f, i) { nada(f, i * 0.1, 0.28, 0.22); }); }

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
  if (bisaBicara) {
    pilihSuaraId();
    if (speechSynthesis.addEventListener) speechSynthesis.addEventListener("voiceschanged", pilihSuaraId);
  }

  function bicara(teks) {
    if (!suaraNyala || !bisaBicara) return;
    if (!suaraId && !pilihSuaraId()) {
      $("infoSuara").hidden = false;
      return;
    }
    $("infoSuara").hidden = true;
    speechSynthesis.cancel();
    // Jeda kecil: beberapa browser mengabaikan ucapan yang langsung menyusul cancel()
    setTimeout(function () {
      var u = new SpeechSynthesisUtterance(teks);
      u.lang = suaraId.lang;
      u.voice = suaraId;
      u.rate = 0.9;
      u.pitch = 1.1;
      speechSynthesis.speak(u);
    }, 60);
  }

  // Angka ditulis sebagai kata agar pasti dibaca dalam bahasa Indonesia
  var KATA = ["nol", "satu", "dua", "tiga", "empat", "lima", "enam", "tujuh", "delapan", "sembilan", "sepuluh", "sebelas"];
  function terbilang(n) {
    if (n < 12) return KATA[n];
    if (n < 20) return KATA[n - 10] + " belas";
    var p = Math.floor(n / 10);
    var s = n % 10;
    return KATA[p] + " puluh" + (s ? " " + KATA[s] : "");
  }

  // ---------- Balok puluhan & satuan ----------
  var saklarBalok = $("saklarBalok");
  function pasangBalok(nyala) {
    document.body.classList.toggle("lihat-balok", nyala);
    saklarBalok.setAttribute("aria-pressed", String(nyala));
  }
  try { pasangBalok(localStorage.getItem("banding-balok") === "nyala"); } catch (e) { /* abaikan */ }
  saklarBalok.addEventListener("click", function () {
    var nyala = saklarBalok.getAttribute("aria-pressed") !== "true";
    pasangBalok(nyala);
    try { localStorage.setItem("banding-balok", nyala ? "nyala" : "mati"); } catch (e) { /* abaikan */ }
  });

  function isiBalok(el, n) {
    var html = "";
    for (var i = 0; i < Math.floor(n / 10); i++) html += '<span class="btg"></span>';
    if (n % 10) {
      html += '<span class="stn-grup">';
      for (var j = 0; j < n % 10; j++) html += '<span class="stn"></span>';
      html += "</span>";
    }
    el.innerHTML = html;
  }

  // ---------- Kartu bilangan ----------
  function goyang() {
    kartuBil.forEach(function (k, i) {
      animasi(k, [
        { transform: "none" }, { transform: "rotate(" + (i ? 4 : -4) + "deg)" }, { transform: "rotate(" + (i ? -3 : 3) + "deg)" },
        { transform: "rotate(" + (i ? 2 : -2) + "deg)" }, { transform: "none" }
      ], { duration: 520, easing: "ease-in-out" });
    });
  }

  // Kartu bilangan yang lebih besar melompat dan disorot; bila sama, keduanya bersama-sama
  function sorotUnggul(jenis) {
    var unggul = jenis === "besar" ? [kartuBil[0]] : jenis === "kecil" ? [kartuBil[1]] : kartuBil;
    unggul.forEach(function (k) {
      k.classList.add("unggul");
      animasi(k, [
        { transform: "none" },
        { transform: "translateY(-18px) scale(1.1) rotate(-2deg)", offset: 0.4 },
        { transform: "translateY(0) scale(1.06)", offset: 0.7 },
        { transform: "scale(1.04)" }
      ], { duration: 650, easing: "ease-out", fill: "forwards" });
    });
    bunyiSorot();
  }

  // ---------- Soal ----------
  function soalAcak() {
    var r = Math.random();
    var a, b;
    if (r < 0.15) {
      // dua bilangan sama, supaya murid juga memakai "sama dengan"
      a = b = acak(1, 99);
    } else if (r < 0.5) {
      // puluhan sama, satuan berbeda: murid harus membandingkan satuan
      var p = acak(0, 9);
      var minS = p === 0 ? 1 : 0;
      a = p * 10 + acak(minS, 9);
      do { b = p * 10 + acak(minS, 9); } while (b === a);
    } else {
      a = acak(1, 99);
      do { b = acak(1, 99); } while (b === a);
    }
    return { a: a, b: b };
  }

  function jenisBenar() {
    return state.a > state.b ? "besar" : state.a < state.b ? "kecil" : "sama";
  }

  function kalimat(jenis) {
    return state.a + " " + KALIMAT[jenis] + " " + state.b;
  }

  function buatPilihan() {
    pilihan.innerHTML = "";
    pilihan.classList.remove("selesai");
    ["besar", "kecil", "sama"].forEach(function (jenis) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "opsi";
      btn.dataset.jenis = jenis;
      btn.innerHTML = "<b>" + state.a + "</b> " + KALIMAT[jenis] + " <b>" + state.b + "</b>";
      pilihan.appendChild(btn);
    });
  }

  function soalBaru() {
    var s = soalAcak();
    state.a = s.a;
    state.b = s.b;
    state.salah = 0;
    state.selesai = false;
    kartuBil.forEach(function (k) {
      k.classList.remove("unggul");
      k.getAnimations && k.getAnimations().forEach(function (a) { a.cancel(); });
    });
    kalimatHasil.hidden = true;
    tombolBerikutnya.hidden = true;
    $("infoSuara").hidden = true;
    tulisPesan("");
    $("angkaKiri").textContent = s.a;
    $("angkaKanan").textContent = s.b;
    isiBalok($("balokKiri"), s.a);
    isiBalok($("balokKanan"), s.b);
    buatPilihan();
    tulisSkor();

    // Kartu dibagikan lalu dibalik memperlihatkan bilangannya
    kartuBil.forEach(function (k, i) {
      animasi(k, [
        { transform: "translateY(-60px) rotateY(90deg) scale(.7)", opacity: 0 },
        { transform: "translateY(4px) rotateY(-10deg) scale(1.03)", opacity: 1, offset: 0.7 },
        { transform: "none", opacity: 1 }
      ], { duration: 560, delay: 100 + i * 180, easing: "cubic-bezier(.3,.7,.4,1)", fill: "backwards" });
      setTimeout(bunyiKartu, 300 + i * 180);
    });
    Array.prototype.forEach.call(pilihan.children, function (btn, i) {
      animasi(btn, [{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }],
        { duration: 320, delay: 500 + i * 90, easing: "ease-out", fill: "backwards" });
    });
  }

  function tulisSkor() {
    $("skor").textContent = "Soal " + state.soal + " · ⭐ " + state.bintang;
  }

  // ---------- Menjawab ----------
  pilihan.addEventListener("click", function (e) {
    var btn = e.target.closest(".opsi");
    if (!btn || btn.disabled || state.selesai) return;
    if (btn.dataset.jenis === jenisBenar()) benar(btn);
    else salah(btn);
  });

  function salah(btn) {
    state.salah++;
    btn.classList.add("salah");
    btn.disabled = true;
    bunyiSalah();
    goyang();
    animasi(btn, [
      { transform: "none" }, { transform: "translateX(-8px)" }, { transform: "translateX(8px)" },
      { transform: "translateX(-5px)" }, { transform: "translateX(5px)" }, { transform: "none" }
    ], { duration: 420 });
    tulisPesan("Belum tepat. Bandingkan puluhannya dulu, lalu coba lagi ya.", "salah");
  }

  function benar(btn) {
    state.selesai = true;
    btn.classList.add("benar");
    pilihan.classList.add("selesai");
    Array.prototype.forEach.call(pilihan.children, function (b) { b.disabled = true; });
    var nilai = state.salah === 0 ? 3 : state.salah === 1 ? 2 : 1;
    state.bintang += nilai;
    tulisSkor();
    tulisPesan((state.salah === 0 ? "Hebat! Langsung benar! " : "Benar! ") + "⭐".repeat(nilai), "benar");

    var jenis = jenisBenar();
    setTimeout(function () { sorotUnggul(jenis); }, 200);

    setTimeout(function () {
      bunyiBenar();
      konfeti(nilai === 3 ? 70 : 35);
      kalimatHasil.textContent = kalimat(jenis);
      kalimatHasil.hidden = false;
      animasi(kalimatHasil, [
        { transform: "scale(.7)", opacity: 0 }, { transform: "scale(1.06)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }
      ], { duration: 420, easing: "ease-out" });
      tombolBerikutnya.hidden = false;
      bicara(terbilang(state.a) + " " + KALIMAT[jenis] + " " + terbilang(state.b) + ".");
    }, reduceMotion ? 0 : 800);
  }

  function konfeti(jumlah) {
    if (reduceMotion) return;
    var wadah = $("konfeti");
    for (var i = 0; i < jumlah; i++) {
      var c = document.createElement("span");
      c.style.left = Math.random() * 100 + "%";
      c.style.background = WARNA_KONFETI[i % WARNA_KONFETI.length];
      if (i % 3 === 0) c.style.borderRadius = "50%";
      wadah.appendChild(c);
      var a = c.animate([
        { transform: "translate(0,0) rotate(0deg)" },
        { transform: "translate(" + (Math.random() * 160 - 80) + "px," + (window.innerHeight + 40) + "px) rotate(" + (Math.random() * 900 - 450) + "deg)" }
      ], { duration: 1800 + Math.random() * 1400, delay: Math.random() * 400, easing: "cubic-bezier(.25,.6,.4,1)" });
      a.finished.then((function (el) { return function () { el.remove(); }; })(c));
    }
  }

  // ---------- Bantuan ----------
  $("bantuan").addEventListener("click", function () {
    if (state.selesai) return;
    pasangBalok(true);
    var pa = Math.floor(state.a / 10);
    var pb = Math.floor(state.b / 10);
    if (state.a === state.b) {
      tulisPesan("Puluhan dan satuannya sama persis. Lihat baloknya!");
    } else if (pa !== pb) {
      tulisPesan("Lihat puluhannya: " + state.a + " punya " + pa + " puluhan, " + state.b + " punya " + pb + " puluhan.");
    } else {
      tulisPesan("Puluhannya sama-sama " + pa + ". Sekarang bandingkan satuannya: " +
        (state.a % 10) + " satuan dan " + (state.b % 10) + " satuan.");
    }
    [$("balokKiri"), $("balokKanan")].forEach(function (el) {
      animasi(el, [{ transform: "scale(.6)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "ease-out" });
    });
  });

  // ---------- Soal berikutnya ----------
  tombolBerikutnya.addEventListener("click", function () {
    if (bisaBicara) speechSynthesis.cancel();
    var keluar = kartuBil.map(function (k, i) {
      k.getAnimations && k.getAnimations().forEach(function (a) { a.cancel(); });
      return animasi(k, [
        { transform: "none", opacity: 1 },
        { transform: "translate(" + (i ? 140 : -140) + "px,-40px) rotate(" + (i ? 20 : -20) + "deg) scale(.7)", opacity: 0 }
      ], { duration: 380, easing: "ease-in", fill: "forwards" });
    });
    setTimeout(function () {
      keluar.forEach(function (a) { if (a) a.cancel(); });
      state.soal++;
      soalBaru();
    }, reduceMotion ? 0 : 420);
  });

  soalBaru();

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("../../sw.js").catch(function () { /* tetap jalan tanpa offline */ });
    });
  }
})();
