(function () {
  "use strict";

  var JUMLAH = 5;
  var BATAL = {};
  var WARNA_KONFETI = ["#24ecf0", "#ffd23f", "#ff6b4a", "#7bd389", "#6aa8ff", "#c38bff"];

  var $ = function (id) { return document.getElementById(id); };
  var tumpukan = $("tumpukan");
  var kereta = $("kereta");
  var tombolPeriksa = $("periksa");
  var pesan = $("pesan");
  var hasil = $("hasil");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var state = { angka: [], urut: "naik", ronde: 1, bintang: 0, percobaan: 0, selesai: false, sibuk: false };
  var run = 0; // penanda ronde; naik setiap ronde baru agar animasi lama berhenti

  function tunggu(ms, id) {
    return new Promise(function (res, rej) {
      setTimeout(function () { id === run ? res() : rej(BATAL); }, ms);
    });
  }

  function animasi(el, kf, opsi) {
    if (reduceMotion || !el.animate) return null;
    return el.animate(kf, opsi);
  }

  // ---------- Gerbong ----------
  var gerbong = [];
  var slot = [];
  for (var g = 0; g < JUMLAH; g++) {
    var el = document.createElement("div");
    el.className = "gerbong";
    el.dataset.i = g;
    el.innerHTML = '<div class="slot"></div><div class="badan">' + (g + 1) + '</div>' +
      '<div class="roda-baris"><span class="roda"></span><span class="roda"></span></div>';
    kereta.appendChild(el);
    gerbong.push(el);
    slot.push(el.querySelector(".slot"));
  }

  function isi(i) {
    return slot[i].querySelector(".kartu");
  }

  function semuaKartu() {
    return Array.prototype.slice.call(document.querySelectorAll(".kartu"));
  }

  function perbaruiTombol() {
    var penuh = slot.every(function (s) { return s.querySelector(".kartu"); });
    tombolPeriksa.disabled = !penuh || state.selesai || state.sibuk;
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

  var TANGGA = [0, 2, 4, 5, 7, 9, 11, 12];
  function bunyiAngkat() { nada(520, 0, 0.08, 0.15, "triangle", 700); }
  function bunyiTaruh() { nada(700, 0, 0.12, 0.22, "triangle", 420); }
  function bunyiBenar(i) { nada(523 * Math.pow(2, TANGGA[i % 8] / 12), 0, 0.2, 0.22); }
  function bunyiSalah() { nada(220, 0, 0.16, 0.18, "square", 150); }
  function bunyiPeluit() {
    nada(880, 0, 0.32, 0.12, "square");
    nada(1108, 0, 0.32, 0.08, "square");
    nada(880, 0.42, 0.6, 0.12, "square");
    nada(1108, 0.42, 0.6, 0.08, "square");
  }
  function bunyiMenang() {
    [523, 659, 784, 1047].forEach(function (f, i) { nada(f, i * 0.11, 0.3, 0.22); });
  }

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

  // ---------- Bantuan nilai tempat ----------
  var saklarNilai = $("saklarNilai");
  function pasangNilai(nyala) {
    document.body.classList.toggle("bantu-nilai", nyala);
    saklarNilai.setAttribute("aria-pressed", String(nyala));
  }
  try { pasangNilai(localStorage.getItem("urut-nilai") === "nyala"); } catch (e) { /* abaikan */ }
  saklarNilai.addEventListener("click", function () {
    var nyala = saklarNilai.getAttribute("aria-pressed") !== "true";
    pasangNilai(nyala);
    try { localStorage.setItem("urut-nilai", nyala ? "nyala" : "mati"); } catch (e) { /* abaikan */ }
  });

  // ---------- Kartu ----------
  function buatKartu(n) {
    var p = Math.floor(n / 10);
    var s = n % 10;
    var batang = "";
    for (var i = 0; i < p; i++) batang += "<i></i>";
    var titik = "";
    for (var j = 0; j < s; j++) titik += "<em></em>";
    var k = document.createElement("button");
    k.type = "button";
    k.className = "kartu";
    k.dataset.n = n;
    k.setAttribute("aria-label", "Kartu " + n);
    k.innerHTML = '<span class="angka">' + (p ? '<b class="p">' + p + "</b>" : "") + '<b class="s">' + s + "</b></span>" +
      '<span class="nilai" aria-hidden="true">' + batang + (p && s ? '<i class="jeda"></i>' : "") + titik + "</span>";
    return k;
  }

  // Pindahkan kartu dengan mulus: catat posisi lama, ubah DOM, lalu animasikan dari posisi lama (FLIP)
  function flip(ubah) {
    var kartu = semuaKartu();
    var awal = kartu.map(function (k) { return k.getBoundingClientRect(); });
    kartu.forEach(function (k) { k.getAnimations && k.getAnimations().forEach(function (a) { a.cancel(); }); });
    ubah();
    kartu.forEach(function (k, i) {
      var a = awal[i];
      var b = k.getBoundingClientRect();
      var dx = a.left - b.left;
      var dy = a.top - b.top;
      if (Math.abs(dx) < 1 && Math.abs(dy) < 1) return;
      var jauh = Math.sqrt(dx * dx + dy * dy) > 90;
      animasi(k, jauh ? [
        { transform: "translate(" + dx + "px," + dy + "px)" },
        { transform: "translate(" + dx / 2 + "px," + (dy / 2 - 46) + "px) rotate(" + (dx > 0 ? -8 : 8) + "deg)", offset: 0.5 },
        { transform: "none" }
      ] : [
        { transform: "translate(" + dx + "px," + dy + "px)" },
        { transform: "none" }
      ], { duration: jauh ? 480 : 280, easing: "cubic-bezier(.4,0,.2,1)" });
    });
  }

  // Ke gerbong i (atau ke meja bila i < 0). Gerbong yang sudah terisi: kartunya bertukar tempat.
  function pindahKe(k, i) {
    var asal = k.parentElement;
    flip(function () {
      k.style.transform = "";
      k.classList.remove("benar", "salah", "sorot");
      if (i < 0) {
        if (asal !== tumpukan) tumpukan.appendChild(k);
        return;
      }
      var lama = isi(i);
      if (lama === k) return;
      if (lama) {
        lama.classList.remove("benar", "salah", "sorot");
        if (asal === tumpukan) tumpukan.insertBefore(lama, k);
        else asal.appendChild(lama);
      }
      slot[i].appendChild(k);
    });
    if (i >= 0) {
      setTimeout(function () {
        bunyiTaruh();
        animasi(gerbong[i], [
          { transform: "none" },
          { transform: "translateY(4px) scaleY(.96)", offset: 0.4 },
          { transform: "none" }
        ], { duration: 260, easing: "ease-out" });
      }, 420);
    }
    tulisPesan("");
    perbaruiTombol();
  }

  function gerbongKosong() {
    for (var i = 0; i < JUMLAH; i++) if (!isi(i)) return i;
    return -1;
  }

  // ---------- Ketuk ----------
  var abaikanKlik = false;
  document.addEventListener("click", function (e) {
    var k = e.target.closest(".kartu");
    if (!k) return;
    if (abaikanKlik) { abaikanKlik = false; return; }
    if (state.selesai || state.sibuk) return;
    if (k.parentElement === tumpukan) {
      var i = gerbongKosong();
      if (i >= 0) { bunyiAngkat(); pindahKe(k, i); }
    } else {
      bunyiAngkat();
      pindahKe(k, -1);
    }
  });

  // ---------- Seret ----------
  var seret = null;

  function tujuanDi(x, y, k) {
    var daftar = document.elementsFromPoint(x, y);
    for (var j = 0; j < daftar.length; j++) {
      var el = daftar[j];
      if (k.contains(el)) continue;
      var gb = el.closest(".gerbong");
      if (gb) return +gb.dataset.i;
      if (el.closest(".meja")) return -1;
    }
    return null;
  }

  function tandaiTarget(i) {
    gerbong.forEach(function (gb, j) { gb.classList.toggle("target", j === i); });
  }

  document.addEventListener("pointerdown", function (e) {
    var k = e.target.closest(".kartu");
    if (!k || e.button > 0 || state.selesai || state.sibuk) return;
    seret = { k: k, x: e.clientX, y: e.clientY, aktif: false };
    try { k.setPointerCapture(e.pointerId); } catch (err) { /* abaikan */ }
  });

  document.addEventListener("pointermove", function (e) {
    if (!seret) return;
    var dx = e.clientX - seret.x;
    var dy = e.clientY - seret.y;
    if (!seret.aktif) {
      if (Math.sqrt(dx * dx + dy * dy) < 7) return;
      seret.aktif = true;
      seret.k.getAnimations && seret.k.getAnimations().forEach(function (a) { a.cancel(); });
      seret.k.classList.add("seret");
      bunyiAngkat();
    }
    var miring = Math.max(-10, Math.min(10, dx * 0.06));
    seret.k.style.transform = "translate(" + dx + "px," + dy + "px) rotate(" + miring + "deg) scale(1.08)";
    var t = tujuanDi(e.clientX, e.clientY, seret.k);
    tandaiTarget(t !== null && t >= 0 ? t : -1);
  });

  function selesaiSeret(e) {
    if (!seret) return;
    var s = seret;
    seret = null;
    if (!s.aktif) return;
    abaikanKlik = true;
    setTimeout(function () { abaikanKlik = false; }, 0);
    s.k.classList.remove("seret");
    tandaiTarget(-1);
    var t = e.type === "pointercancel" ? null : tujuanDi(e.clientX, e.clientY, s.k);
    if (t === null || (t < 0 && s.k.parentElement === tumpukan)) {
      flip(function () { s.k.style.transform = ""; });
    } else {
      pindahKe(s.k, t);
    }
  }
  document.addEventListener("pointerup", selesaiSeret);
  document.addEventListener("pointercancel", selesaiSeret);

  // ---------- Urutan ----------
  function urutanBenar() {
    return state.angka.slice().sort(function (a, b) { return state.urut === "naik" ? a - b : b - a; });
  }

  function tulisArah() {
    $("arah").innerHTML = state.urut === "naik"
      ? "Gerbong 1 <b>terkecil</b> → gerbong 5 <b>terbesar</b>"
      : "Gerbong 1 <b>terbesar</b> → gerbong 5 <b>terkecil</b>";
  }

  document.querySelectorAll('input[name="urut"]').forEach(function (r) {
    r.addEventListener("change", function () {
      state.urut = r.value;
      tulisArah();
      if (state.selesai) { mainLagi(); return; }
      kosongkan();
      tulisPesan(state.urut === "naik" ? "Sekarang urutkan dari yang terkecil." : "Sekarang urutkan dari yang terbesar.");
    });
  });

  function kosongkan() {
    flip(function () {
      slot.forEach(function (s) {
        var k = s.querySelector(".kartu");
        if (k) { k.classList.remove("benar", "salah", "sorot"); tumpukan.appendChild(k); }
      });
    });
    perbaruiTombol();
  }

  $("kosongkan").addEventListener("click", function () {
    if (state.selesai || state.sibuk) return;
    kosongkan();
    tulisPesan("");
  });

  // ---------- Bantuan ----------
  $("bantuan").addEventListener("click", function () {
    if (state.selesai || state.sibuk) return;
    var target = urutanBenar();
    var i = -1;
    for (var j = 0; j < JUMLAH; j++) {
      var k = isi(j);
      if (!k || +k.dataset.n !== target[j]) { i = j; break; }
    }
    if (i < 0) {
      tulisPesan("Semua kartu sudah di tempatnya. Tekan Periksa!", "benar");
      return;
    }
    var kartu = semuaKartu().filter(function (k) { return +k.dataset.n === target[i]; })[0];
    kartu.classList.add("sorot");
    animasi(kartu, [
      { transform: "none" }, { transform: "scale(1.18) rotate(-4deg)", offset: 0.3 },
      { transform: "scale(1.1) rotate(4deg)", offset: 0.6 }, { transform: "none" }
    ], { duration: 700, easing: "ease-in-out" });
    animasi(gerbong[i], [{ transform: "none" }, { transform: "translateY(-8px)", offset: 0.5 }, { transform: "none" }], { duration: 500 });
    setTimeout(function () { kartu.classList.remove("sorot"); }, 1800);
    var sisa = state.urut === "naik" ? "terkecil" : "terbesar";
    tulisPesan("Kartu " + target[i] + " masuk ke gerbong " + (i + 1) + ", karena ini bilangan " + sisa +
      (i ? " dari kartu yang tersisa." : "."));
  });

  // ---------- Periksa ----------
  tombolPeriksa.addEventListener("click", periksa);

  async function periksa() {
    if (tombolPeriksa.disabled) return;
    var id = run;
    state.sibuk = true;
    state.percobaan++;
    perbaruiTombol();
    var target = urutanBenar();
    var salah = [];
    try {
      for (var i = 0; i < JUMLAH; i++) {
        var k = isi(i);
        if (+k.dataset.n === target[i]) {
          k.classList.add("benar");
          bunyiBenar(i);
          animasi(k, [{ transform: "none" }, { transform: "translateY(-14px) scale(1.08)", offset: 0.4 }, { transform: "none" }],
            { duration: 380, easing: "ease-out" });
        } else {
          k.classList.add("salah");
          bunyiSalah();
          salah.push(k);
          animasi(k, [
            { transform: "none" }, { transform: "translateX(-7px) rotate(-5deg)" }, { transform: "translateX(7px) rotate(5deg)" },
            { transform: "translateX(-5px) rotate(-3deg)" }, { transform: "translateX(5px) rotate(3deg)" }, { transform: "none" }
          ], { duration: 480 });
        }
        await tunggu(reduceMotion ? 0 : 220, id);
      }
      if (!salah.length) {
        await menang(id);
        return;
      }
      var benar = JUMLAH - salah.length;
      tulisPesan(benar
        ? "Hampir! " + benar + " kartu sudah benar. Kartu merah kembali ke meja, coba lagi ya."
        : "Belum tepat. Bandingkan puluhannya dulu, lalu coba lagi ya.", "salah");
      await tunggu(reduceMotion ? 300 : 900, id);
      flip(function () {
        salah.forEach(function (k) { k.classList.remove("salah"); tumpukan.appendChild(k); });
      });
      state.sibuk = false;
      perbaruiTombol();
    } catch (e) {
      if (e !== BATAL) throw e;
    }
  }

  // ---------- Menang ----------
  function kepulan(jumlah) {
    var svg = kereta.querySelector(".lokomotif");
    var asap = $("asap");
    var kr = kereta.getBoundingClientRect();
    var sr = svg.getBoundingClientRect();
    var x = sr.left - kr.left + sr.width * (13 / 64);
    var y = sr.top - kr.top + sr.height * (18 / 72);
    for (var i = 0; i < jumlah; i++) {
      (function (tunda) {
        setTimeout(function () {
          var p = document.createElement("span");
          p.style.left = x + "px";
          p.style.top = y + "px";
          asap.appendChild(p);
          var a = animasi(p, [
            { transform: "translate(0,0) scale(.5)", opacity: 0.9 },
            { transform: "translate(" + (14 + Math.random() * 24) + "px," + (-40 - Math.random() * 30) + "px) scale(1.9)", opacity: 0 }
          ], { duration: 1300, easing: "ease-out" });
          if (a) a.finished.then(function () { p.remove(); }, function () { p.remove(); });
          else p.remove();
        }, tunda);
      })(i * 180);
    }
  }

  function konfeti() {
    if (reduceMotion) return;
    var wadah = $("konfeti");
    for (var i = 0; i < 70; i++) {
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

  async function menang(id) {
    state.selesai = true;
    state.sibuk = false;
    perbaruiTombol();
    var nilai = state.percobaan === 1 ? 3 : state.percobaan === 2 ? 2 : 1;
    state.bintang += nilai;
    tulisSkor();
    tulisPesan(state.percobaan === 1 ? "Hebat! Langsung benar!" : "Hebat! Urutannya sudah benar.", "benar");

    bunyiPeluit();
    kepulan(6);
    gerbong.forEach(function (gb, i) {
      animasi(gb, [{ transform: "none" }, { transform: "translateY(-14px)", offset: 0.4 }, { transform: "none" }],
        { duration: 460, delay: 300 + i * 100, easing: "ease-out" });
    });
    setTimeout(function () { bunyiMenang(); konfeti(); }, 650);

    $("bintang").textContent = "⭐".repeat(nilai) + "☆".repeat(3 - nilai);
    $("infoSuara").hidden = true;
    await tunggu(reduceMotion ? 0 : 900, id);
    hasil.hidden = false;
    animasi(hasil, [{ opacity: 0, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }], { duration: 350, easing: "ease-out" });
    hasil.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
    bicara("Hebat! Urutannya sudah benar.");
  }

  function tulisSkor() {
    $("skor").textContent = "Ronde " + state.ronde + " · ⭐ " + state.bintang;
  }

  // ---------- Ronde baru ----------
  function acakAngka() {
    var hasilAcak = [];
    while (hasilAcak.length < JUMLAH) {
      var n = 1 + Math.floor(Math.random() * 99);
      if (hasilAcak.indexOf(n) < 0) hasilAcak.push(n);
    }
    // Sering-sering sertakan dua bilangan dengan puluhan sama, supaya murid juga membandingkan satuan
    var puluhan = hasilAcak.map(function (n) { return Math.floor(n / 10); });
    var adaKembar = puluhan.some(function (p, i) { return puluhan.indexOf(p) !== i; });
    if (!adaKembar && Math.random() < 0.6) {
      for (var coba = 0; coba < 10; coba++) {
        var kandidat = puluhan[0] * 10 + Math.floor(Math.random() * 10);
        if (kandidat >= 1 && kandidat <= 99 && hasilAcak.indexOf(kandidat) < 0) { hasilAcak[JUMLAH - 1] = kandidat; break; }
      }
    }
    // Acak posisinya, dan jangan sampai sudah terurut
    for (var i = hasilAcak.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = hasilAcak[i]; hasilAcak[i] = hasilAcak[j]; hasilAcak[j] = t;
    }
    var naik = hasilAcak.slice().sort(function (a, b) { return a - b; });
    if (naik.join() === hasilAcak.join() || naik.reverse().join() === hasilAcak.join()) return acakAngka();
    return hasilAcak;
  }

  function bagikanKartu() {
    tumpukan.innerHTML = "";
    state.angka.forEach(function (n, i) {
      var k = buatKartu(n);
      tumpukan.appendChild(k);
      animasi(k, [
        { transform: "translateY(-90px) rotate(" + (Math.random() * 50 - 25) + "deg) scale(.5)", opacity: 0 },
        { transform: "translateY(8px) rotate(0deg) scale(1.04)", opacity: 1, offset: 0.7 },
        { transform: "none", opacity: 1 }
      ], { duration: 520, delay: i * 90, easing: "cubic-bezier(.3,.7,.4,1)", fill: "backwards" });
      setTimeout(bunyiAngkat, i * 90);
    });
  }

  function ronde() {
    run++;
    state.angka = acakAngka();
    state.percobaan = 0;
    state.selesai = false;
    state.sibuk = false;
    hasil.hidden = true;
    slot.forEach(function (s) { s.innerHTML = ""; });
    bagikanKartu();
    tulisSkor();
    tulisPesan("");
    perbaruiTombol();
  }

  async function mainLagi() {
    if (state.sibuk) return;
    var id = ++run;
    state.sibuk = true;
    hasil.hidden = true;
    tulisPesan("");
    if (bisaBicara) speechSynthesis.cancel();
    if (!reduceMotion && kereta.animate) {
      try {
        kereta.classList.add("jalan");
        bunyiPeluit();
        kepulan(5);
        await kereta.animate([{ transform: "none" }, { transform: "translateX(-115vw)" }],
          { duration: 1300, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" }).finished;
        if (id !== run) return;
        slot.forEach(function (s) { s.innerHTML = ""; });
        tumpukan.innerHTML = "";
        await kereta.animate([{ transform: "translateX(115vw)" }, { transform: "none" }],
          { duration: 1100, easing: "cubic-bezier(.2,.5,.3,1)", fill: "forwards" }).finished;
        kereta.getAnimations().forEach(function (a) { a.cancel(); });
        kereta.classList.remove("jalan");
        if (id !== run) return;
      } catch (e) { /* animasi dibatalkan */ }
    }
    state.ronde++;
    ronde();
  }

  $("lagi").addEventListener("click", mainLagi);

  tulisArah();
  ronde();

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("../../sw.js").catch(function () { /* tetap jalan tanpa offline */ });
    });
  }
})();
