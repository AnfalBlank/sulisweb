(function () {
  "use strict";

  var SLOT = 10; // permata per level
  var KATA_OP = { tambah: "tambah", kurang: "kurang" };
  var WARNA_SERPIHAN = ["#8c8c8c", "#6e6e6e", "#a3a3a3", "#45e0d8", "#1fa8a1"];
  var WARNA_PESTA = ["#7fd147", "#45e0d8", "#ffe066", "#ff6b4a", "#ffffff"];

  var $ = function (id) { return document.getElementById(id); };
  var tumpukan = $("tumpukan");
  var pilihan = $("pilihan");
  var pesan = $("pesan");
  var kalimatHasil = $("kalimatHasil");
  var tombolLagi = $("lagi");
  var hotbar = $("hotbar");
  var lapisan = $("lapisan");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var state = { mode: "tambah", op: "tambah", a: 0, b: 0, jawaban: 0, salah: 0, selesai: false, sibuk: false, permata: 0, level: 1, total: 0 };

  function animasi(el, kf, opsi) {
    if (reduceMotion || !el.animate) return null;
    return el.animate(kf, opsi);
  }
  function tunggu(ms) { return new Promise(function (r) { setTimeout(r, reduceMotion ? 0 : ms); }); }
  function acak(min, max) { return min + Math.floor(Math.random() * (max - min + 1)); }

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

  function bunyiTok() { nada(150, 0, 0.08, 0.2, "square", 80); }
  function bunyiPecah() { nada(300, 0, 0.12, 0.2, "square", 60); nada(988, 0.1, 0.1, 0.12); nada(1319, 0.18, 0.16, 0.12); }
  function bunyiDenting() { nada(1760, 0, 0.08, 0.1); nada(1400, 0.07, 0.12, 0.08); }
  function bunyiMasuk() { nada(1047, 0, 0.1, 0.12, "triangle", 1568); }
  function bunyiHitung(i) { nada(440 * Math.pow(2, (i % 12) / 12), 0, 0.09, 0.12); }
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

  // ---------- Hotbar ----------
  for (var h = 0; h < SLOT; h++) {
    var kotak = document.createElement("span");
    kotak.className = "kotak";
    hotbar.appendChild(kotak);
  }
  var kotakHotbar = Array.prototype.slice.call(hotbar.children);

  function tulisSkor() {
    $("skor").textContent = "Level " + state.level + " · 💎 " + state.total;
  }

  // ---------- Soal ----------
  function soalBaru() {
    state.op = state.mode === "campur" ? (Math.random() < 0.5 ? "tambah" : "kurang") : state.mode;
    if (state.op === "tambah") {
      state.a = acak(1, 12);
      state.b = acak(1, Math.min(10, 20 - state.a));
      state.jawaban = state.a + state.b;
    } else {
      state.a = acak(3, 20);
      state.b = acak(1, Math.min(10, state.a - 1));
      state.jawaban = state.a - state.b;
    }
    state.salah = 0;
    state.selesai = false;
    state.sibuk = false;
    kalimatHasil.hidden = true;
    tombolLagi.hidden = true;
    $("infoSuara").hidden = true;
    tulisPesan("");
    $("soal").innerHTML = "<b>" + state.a + "</b> " + KATA_OP[state.op] + " <b>" + state.b + "</b> sama dengan berapa?";
    gambarBalok();
    buatPilihan();
  }

  function buatGrup(jumlah, diambilMulai) {
    var grup = document.createElement("div");
    grup.className = "grup";
    for (var i = 0; i < jumlah; i++) {
      var b = document.createElement("span");
      b.className = "balok" + (diambilMulai !== undefined && i >= diambilMulai ? " diambil" : "");
      grup.appendChild(b);
    }
    return grup;
  }

  function gambarBalok() {
    tumpukan.innerHTML = "";
    if (state.op === "tambah") {
      tumpukan.appendChild(buatGrup(state.a));
      var label = document.createElement("span");
      label.className = "grup-label";
      label.textContent = "tambah";
      tumpukan.appendChild(label);
      tumpukan.appendChild(buatGrup(state.b));
    } else {
      tumpukan.appendChild(buatGrup(state.a, state.a - state.b));
      var label2 = document.createElement("span");
      label2.className = "grup-label";
      label2.textContent = state.b + " diambil";
      tumpukan.appendChild(label2);
    }
    // Balok berjatuhan satu per satu
    Array.prototype.forEach.call(tumpukan.querySelectorAll(".balok"), function (b, i) {
      animasi(b, [
        { transform: "translateY(-60px)", opacity: 0 },
        { transform: "translateY(4px)", opacity: 1, offset: 0.7 },
        { transform: "none", opacity: 1 }
      ], { duration: 340, delay: i * 35, easing: "cubic-bezier(.5,0,.75,.4)", fill: "backwards" });
    });
  }

  function buatPilihan() {
    var set = [state.jawaban];
    var geser = [-3, -2, -1, 1, 2, 3];
    while (set.length < 3) {
      var d = state.jawaban + geser[acak(0, geser.length - 1)];
      if (d >= 0 && d <= 20 && set.indexOf(d) < 0) set.push(d);
    }
    for (var i = set.length - 1; i > 0; i--) {
      var j = acak(0, i);
      var t = set[i]; set[i] = set[j]; set[j] = t;
    }
    pilihan.innerHTML = "";
    set.forEach(function (n, k) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "bijih";
      btn.dataset.n = n;
      btn.setAttribute("aria-label", "Gali balok berisi " + n);
      btn.innerHTML = '<span class="retak"></span><span class="angka">' + n + "</span>";
      pilihan.appendChild(btn);
      animasi(btn, [{ transform: "scale(.4)", opacity: 0 }, { transform: "scale(1.08)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }],
        { duration: 320, delay: 300 + k * 90, easing: "ease-out", fill: "backwards" });
    });
  }

  // ---------- Menggali ----------
  pilihan.addEventListener("click", function (e) {
    var btn = e.target.closest(".bijih");
    if (!btn || btn.disabled || state.selesai || state.sibuk) return;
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
    var a = animasi(bl, [
      { transform: "rotate(40deg)" },
      { transform: "rotate(-55deg)", offset: 0.55 },
      { transform: "rotate(20deg)" }
    ], { duration: 240, easing: "ease-in" });
    if (a) await a.finished.catch(function () {});
  }

  async function gali(btn) {
    state.sibuk = true;
    var benar = +btn.dataset.n === state.jawaban;
    var bl = buatBeliung(btn);
    var ayunan = benar ? 3 : 2;
    for (var i = 1; i <= ayunan; i++) {
      await ayun(bl);
      bunyiTok();
      btn.dataset.retak = i;
      animasi(btn, [{ transform: "none" }, { transform: "translate(2px,1px)" }, { transform: "none" }], { duration: 90 });
    }
    if (benar) {
      bl.remove();
      pecah(btn);
    } else {
      // Bijih terlalu keras: beliung memantul
      bunyiDenting();
      var a = animasi(bl, [{ transform: "rotate(20deg)" }, { transform: "translate(18px,-22px) rotate(70deg)", opacity: 0 }], { duration: 300, easing: "ease-out" });
      if (a) a.finished.then(function () { bl.remove(); }, function () { bl.remove(); });
      else bl.remove();
      btn.dataset.retak = 0;
      btn.disabled = true;
      btn.classList.add("keras");
      animasi(btn, [
        { transform: "none" }, { transform: "translateX(-7px)" }, { transform: "translateX(7px)" },
        { transform: "translateX(-4px)" }, { transform: "none" }
      ], { duration: 360 });
      state.salah++;
      tulisPesan("Bijih ini keras! Coba hitung lagi baloknya, lalu gali bijih lain.", "salah");
      state.sibuk = false;
    }
  }

  function pecah(btn) {
    state.selesai = true;
    state.sibuk = false;
    var r = btn.getBoundingClientRect();
    var cx = r.left + r.width / 2;
    var cy = r.top + r.height / 2;
    btn.classList.add("pecah");
    bunyiPecah();
    serpihan(cx, cy, WARNA_SERPIHAN, 14);
    Array.prototype.forEach.call(pilihan.children, function (b) { b.disabled = true; });

    // Permata terbang ke kotak hotbar berikutnya
    var kotak = kotakHotbar[state.permata];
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
      animasi(kotak, [{ transform: "scale(1.3)" }, { transform: "none" }], { duration: 250 });
      state.permata++;
      state.total++;
      tulisSkor();
      if (state.permata >= SLOT) naikLevel();
    }
    if (a) a.finished.then(masuk, masuk); else masuk();

    // Setelah benar, hasilnya ditulis dengan lambang matematika (dibacakan tetap dengan kata)
    var kalimat = state.a + (state.op === "tambah" ? " + " : " − ") + state.b + " = " + state.jawaban;
    tulisPesan(state.salah === 0 ? "Hebat! Sekali gali langsung dapat permata!" : "Berhasil! Kamu dapat permata!", "benar");
    kalimatHasil.textContent = kalimat;
    kalimatHasil.hidden = false;
    animasi(kalimatHasil, [{ transform: "scale(.7)", opacity: 0 }, { transform: "scale(1.05)", opacity: 1, offset: 0.7 }, { transform: "none", opacity: 1 }],
      { duration: 380, easing: "ease-out" });
    tombolLagi.hidden = false;
    bicara(terbilang(state.a) + " " + KATA_OP[state.op] + " " + terbilang(state.b) + " sama dengan " + terbilang(state.jawaban) + ".");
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
    state.level++;
    tulisSkor();
    bunyiLevel();
    tulisPesan("Hotbar penuh! Naik ke level " + state.level + "!", "benar");
    var r = hotbar.getBoundingClientRect();
    serpihan(r.left + r.width / 2, r.top, WARNA_PESTA, 40);
    setTimeout(function () {
      kotakHotbar.forEach(function (k) { k.classList.remove("isi"); });
      state.permata = 0;
    }, 1200);
  }

  // ---------- Hitung bersama ----------
  $("bantuan").addEventListener("click", async function () {
    if (state.sibuk || state.selesai) return;
    state.sibuk = true;
    var balok = Array.prototype.filter.call(tumpukan.querySelectorAll(".balok"), function (b) { return !b.classList.contains("diambil"); });
    tulisPesan(state.op === "tambah" ? "Ayo hitung semua balok bersama-sama!" : "Ayo hitung balok yang masih tersisa!");
    for (var i = 0; i < balok.length; i++) {
      var g = document.createElement("span");
      g.className = "gelembung";
      g.textContent = i + 1;
      balok[i].appendChild(g);
      animasi(balok[i], [{ transform: "none" }, { transform: "translateY(-6px)" }, { transform: "none" }], { duration: 220 });
      bunyiHitung(i);
      await tunggu(260);
    }
    await tunggu(700);
    Array.prototype.forEach.call(tumpukan.querySelectorAll(".gelembung"), function (g) { g.remove(); });
    tulisPesan("Sekarang gali bijih yang angkanya sama dengan hasil hitunganmu!");
    state.sibuk = false;
  });

  // ---------- Mode & soal berikutnya ----------
  document.querySelectorAll('input[name="mode"]').forEach(function (r) {
    r.addEventListener("change", function () {
      if (state.sibuk) return;
      state.mode = r.value;
      soalBaru();
    });
  });

  tombolLagi.addEventListener("click", function () {
    if (bisaBicara) speechSynthesis.cancel();
    soalBaru();
  });

  tulisSkor();
  soalBaru();

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("../../sw.js").catch(function () { /* tetap jalan tanpa offline */ });
    });
  }
})();
