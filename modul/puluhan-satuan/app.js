(function () {
  "use strict";

  var TEMPO = {
    muncul: 8,          // ms antar keping saat kotak keping pertama kali diisi
    pindahKeping: 190,  // ms antar keping yang dipindah ke kotak satuan (makin cepat tiap puluhan)
    pindahMin: 80,
    terbang: 480,       // lama satu keping terbang ke kotak satuan
    grup: 720,          // lama 10 satuan pindah ke kotak puluhan
    hitung: 280         // ms antar benda saat diketuk untuk dihitung
  };
  var BATAL = {};

  var $ = function (id) { return document.getElementById(id); };
  var form = $("form");
  var input = $("angka");
  var pesan = $("pesan");
  var hasil = $("hasil");
  var isiAwal = $("isiAwal");
  var isiPuluhan = $("isiPuluhan");
  var isiSatuan = $("isiSatuan");
  var hitungAwal = $("hitungAwal");
  var hitungPuluhan = $("hitungPuluhan");
  var hitungSatuan = $("hitungSatuan");
  var penjelasan = $("penjelasan");
  var lewati = $("lewati");
  var tombolTambah = $("tambah");
  var tombolKurang = $("kurang");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Keadaan ilustrasi: keping di kotak pertama, kelompok puluhan, dan kelompok satuan yang sedang diisi
  var state = { angka: null, awal: [], grup: [], aktif: null };
  var run = 0;      // penanda animasi; naik setiap ada aksi baru agar animasi lama berhenti
  var sibuk = false;

  function tunggu(ms, id) {
    return new Promise(function (res, rej) {
      setTimeout(function () { id === run ? res() : rej(BATAL); }, ms);
    });
  }

  // ---------- Validasi ----------
  function periksa(teks) {
    var t = teks.trim();
    if (t === "") return { pesan: "Ketik angkanya dulu, ya." };
    if (/^-/.test(t)) return { pesan: "Angka minus tidak bisa. Pilih angka 1 sampai 99, ya." };
    if (/[.,]/.test(t) && /^[\d.,]+$/.test(t)) return { pesan: "Pakai angka bulat saja, tanpa koma, ya." };
    if (!/^\d+$/.test(t)) return { pesan: "Hanya boleh angka, tidak boleh huruf atau tanda, ya." };
    var n = parseInt(t, 10);
    if (n < 1 || n > 99) return { pesan: "Pilih angka dari 1 sampai 99, ya." };
    return { angka: n };
  }

  function tampilPesan(teks) {
    pesan.textContent = teks;
    pesan.hidden = false;
    input.setAttribute("aria-invalid", "true");
  }

  function hapusPesan() {
    pesan.hidden = true;
    input.removeAttribute("aria-invalid");
  }

  // ---------- Tema ----------
  function temaAktif() {
    return form.querySelector('input[name="tema"]:checked').value;
  }

  // Nama benda satuan, nama kelompok 10, dan kelas CSS kelompoknya untuk tiap ilustrasi
  var ILUSTRASI = {
    balok: { benda: "balok", wadah: "batang", kelas: "menara" },
    permen: { benda: "permen", wadah: "toples", kelas: "toples" },
    stik: { benda: "stik", wadah: "ikat", kelas: "ikat" }
  };

  function namaBenda() {
    return ILUSTRASI[temaAktif()].benda;
  }

  function namaWadah() {
    return ILUSTRASI[temaAktif()].wadah;
  }

  function pasangTema(tema) {
    document.body.classList.remove("tema-balok", "tema-permen", "tema-stik");
    document.body.classList.add("tema-" + tema);
    $("aturan").textContent = "10 " + namaBenda() + " satuan dikumpulkan jadi 1 " + namaWadah() + " = 1 puluhan";
    $("petunjuk").textContent = "Ketuk " + namaWadah() + " atau " + namaBenda() +
      " untuk menghitung. Tekan − atau + untuk mengubah angka.";
  }

  try {
    var simpan = localStorage.getItem("tema");
    if (ILUSTRASI.hasOwnProperty(simpan)) {
      form.querySelector('input[name="tema"][value="' + simpan + '"]').checked = true;
    }
  } catch (e) { /* penyimpanan tidak tersedia */ }
  pasangTema(temaAktif());

  form.addEventListener("change", function (e) {
    if (e.target.name !== "tema") return;
    pasangTema(e.target.value);
    try { localStorage.setItem("tema", e.target.value); } catch (err) { /* abaikan */ }
    if (state.angka !== null) {
      run++;
      sibuk = false;
      gambarLangsung(state.angka);
      selesai(false);
    }
  });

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
    if (!suaraNyala) diam();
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

  function nada(frek, mulai, lama, volume) {
    var c = konteksAudio();
    if (!c) return;
    var t = c.currentTime + (mulai || 0);
    var o = c.createOscillator();
    var g = c.createGain();
    o.type = "triangle";
    o.frequency.setValueAtTime(frek * 0.8, t);
    o.frequency.exponentialRampToValueAtTime(frek, t + 0.04);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(volume || 0.3, t + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, t + lama);
    o.connect(g);
    g.connect(c.destination);
    o.start(t);
    o.stop(t + lama + 0.02);
  }

  // Bunyi "pop" saat satu benda dihitung; nadanya naik mengikuti hitungan
  var TANGGA = [0, 2, 4, 5, 7, 9, 11, 12, 14, 16];
  function bunyiHitung(i) {
    if (!suaraNyala) return;
    nada(440 * Math.pow(2, TANGGA[i % 10] / 12), 0, 0.16);
  }

  function bunyiSelesai() {
    if (!suaraNyala) return;
    nada(784, 0, 0.18, 0.25);
    nada(1175, 0.12, 0.35, 0.25);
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
  } else {
    $("dengar").hidden = true;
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

  function diam() {
    if (bisaBicara) speechSynthesis.cancel();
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

  function ucapKesimpulan(awalan) {
    var n = state.angka;
    if (n === null) return;
    var p = Math.floor(n / 10);
    var s = n % 10;
    bicara((typeof awalan === "string" ? awalan : "") +
      terbilang(n) + " terdiri dari " + terbilang(p) + " puluhan dan " + terbilang(s) + " satuan. " +
      terbilang(p * 10) + " tambah " + terbilang(s) + " sama dengan " + terbilang(n) + ".");
  }

  $("dengar").addEventListener("click", ucapKesimpulan);

  // ---------- Benda ----------
  function buatKeping() {
    var k = document.createElement("span");
    k.className = "keping";
    return k;
  }

  function buatGrup(sementara) {
    var g = document.createElement("div");
    g.className = "grup " + ILUSTRASI[temaAktif()].kelas + (sementara ? " sementara" : "");
    g.setAttribute("role", "button");
    g.setAttribute("tabindex", "0");
    g.setAttribute("aria-label", sementara ? "Satuan, ketuk untuk menghitung" : "1 puluhan, ketuk untuk menghitung");
    g.dataset.n = "10";
    return g;
  }

  function jadikanPuluhan(g) {
    g.classList.remove("sementara");
    g.setAttribute("aria-label", "1 puluhan, ketuk untuk menghitung");
  }

  function jadikanSatuan(g) {
    g.classList.add("sementara");
    g.setAttribute("aria-label", "Satuan, ketuk untuk menghitung");
  }

  function pasangAktif() {
    state.aktif = buatGrup(true);
    isiSatuan.appendChild(state.aktif);
  }

  function kepingDi(g) {
    return Array.prototype.slice.call(g.querySelectorAll(".keping"));
  }

  function jumlahSatuan() {
    return state.aktif ? state.aktif.querySelectorAll(".keping").length : 0;
  }

  function animasi(el, kf, opsi) {
    if (reduceMotion || !el.animate) return null;
    return el.animate(kf, opsi);
  }

  function jatuhkan(el) {
    animasi(el, [
      { transform: "translateY(-48px)", opacity: 0, easing: "cubic-bezier(.5,0,.9,.55)" },
      { transform: "translateY(0)", opacity: 1, offset: 0.62, easing: "ease-out" },
      { transform: "translateY(0) scale(1.12, .84)", offset: 0.8, easing: "ease-in-out" },
      { transform: "none" }
    ], { duration: 420 });
  }

  function angkat(el) {
    var a = animasi(el, [
      { transform: "none", opacity: 1 },
      { transform: "translateY(-28px) scale(.7)", opacity: 0 }
    ], { duration: 300, easing: "ease-in", fill: "forwards" });
    if (a) a.finished.then(function () { el.remove(); }, function () { el.remove(); });
    else el.remove();
  }

  function denyut(el, skala) {
    animasi(el, [
      { transform: "none" },
      { transform: "scale(" + (skala || 1.08) + ")", offset: 0.4 },
      { transform: "none" }
    ], { duration: 380, easing: "ease-out" });
  }

  function sorot(el) {
    animasi(el, [
      { transform: "none", filter: "brightness(1)" },
      { transform: "translateY(-4px) scale(1.18)", filter: "brightness(1.25)", offset: 0.35 },
      { transform: "none", filter: "brightness(1)" }
    ], { duration: 420, easing: "ease-out" });
  }

  function terbang(el, teks) {
    var b = document.createElement("span");
    b.className = "angka-terbang";
    b.textContent = teks;
    el.appendChild(b);
    var a = animasi(b, [
      { opacity: 0, transform: "translate(-50%, 6px) scale(.6)" },
      { opacity: 1, transform: "translate(-50%, -6px) scale(1)", offset: 0.2 },
      { opacity: 1, transform: "translate(-50%, -12px)", offset: 0.7 },
      { opacity: 0, transform: "translate(-50%, -22px)" }
    ], { duration: 950, easing: "ease-out", fill: "forwards" });
    if (a) a.finished.then(function () { b.remove(); }, function () { b.remove(); });
    else setTimeout(function () { b.remove(); }, 700);
  }

  // Elemen sudah berada di tempat barunya; animasikan dari posisi lama `a` dengan lintasan melengkung
  function terbangDari(el, a, durasi) {
    var b = el.getBoundingClientRect();
    var dx = a.left - b.left;
    var dy = a.top - b.top;
    var naik = Math.min(70, 24 + Math.abs(dx) * 0.15);
    animasi(el, [
      { transform: "translate(" + dx + "px," + dy + "px)" },
      { transform: "translate(" + dx / 2 + "px," + (dy / 2 - naik) + "px)", offset: 0.5 },
      { transform: "none" }
    ], { duration: durasi, easing: "cubic-bezier(.45,0,.25,1)" });
  }

  // Ubah susunan benda dalam satu kelompok (misalnya balok satuan merapat jadi batang) lalu animasikan
  // tiap benda dari posisi lamanya ke posisi barunya
  function susunUlang(grup, ubah, durasi) {
    var ks = kepingDi(grup);
    var lama = ks.map(function (k) { return k.getBoundingClientRect(); });
    ubah();
    ks.forEach(function (k, i) {
      var b = k.getBoundingClientRect();
      var dx = lama[i].left - b.left, dy = lama[i].top - b.top;
      if (!dx && !dy) return;
      animasi(k, [
        { transform: "translate(" + dx + "px," + dy + "px)" },
        { transform: "none" }
      ], { duration: durasi, delay: i * 25, easing: "cubic-bezier(.3,1.25,.5,1)", fill: "backwards" });
    });
  }

  var catatanAnim = null;
  function tampilCatatan(teks) {
    var c = $("catatan");
    c.textContent = teks;
    if (catatanAnim) catatanAnim.cancel();
    catatanAnim = animasi(c, [
      { opacity: 0, transform: "translate(-50%, 8px)" },
      { opacity: 1, transform: "translate(-50%, 0)", offset: 0.12 },
      { opacity: 1, transform: "translate(-50%, 0)", offset: 0.85 },
      { opacity: 0, transform: "translate(-50%, -6px)" }
    ], { duration: 2000, easing: "ease-out" });
  }

  // ---------- Tampilan angka ----------
  function setHitung(el, v) {
    if (el.textContent === String(v)) return;
    el.textContent = v;
    denyut(el, 1.25);
  }

  function perbaruiKosong() {
    $("kosongAwal").hidden = state.awal.length > 0;
    $("kosongPuluhan").hidden = state.grup.length > 0;
  }

  function tulisAngka(n) {
    var puluhan = Math.floor(n / 10);
    var satuan = n % 10;
    $("angkaBesar").innerHTML = puluhan > 0
      ? '<span class="d-puluhan">' + puluhan + '</span><span class="d-satuan">' + satuan + "</span>"
      : '<span class="d-satuan">' + satuan + "</span>";
    $("kalimat").innerHTML = n + " terdiri dari " +
      '<span class="t">' + puluhan + " puluhan</span> dan " +
      '<span class="o">' + satuan + " satuan</span>";
    $("rumus").innerHTML = '<span class="t">' + puluhan * 10 + "</span> + " +
      '<span class="o">' + satuan + "</span> = " + n;
    input.value = String(n);
    tombolKurang.disabled = n <= 1;
    tombolTambah.disabled = n >= 99;
  }

  function kosongkan() {
    state.awal.forEach(function (k) { k.remove(); });
    state.grup.forEach(function (g) { g.remove(); });
    if (state.aktif) state.aktif.remove();
    state.awal = [];
    state.grup = [];
    state.aktif = null;
  }

  // Gambar hasil akhir langsung tanpa animasi
  function gambarLangsung(n) {
    kosongkan();
    for (var p = 0; p < Math.floor(n / 10); p++) {
      var g = buatGrup(false);
      for (var i = 0; i < 10; i++) g.appendChild(buatKeping());
      isiPuluhan.appendChild(g);
      state.grup.push(g);
    }
    pasangAktif();
    for (var s = 0; s < n % 10; s++) state.aktif.appendChild(buatKeping());
    hitungAwal.textContent = "0";
    hitungPuluhan.textContent = state.grup.length;
    hitungSatuan.textContent = n % 10;
    perbaruiKosong();
  }

  function selesai(gulir) {
    lewati.hidden = true;
    penjelasan.hidden = false;
    $("petunjuk").hidden = false;
    if (gulir) penjelasan.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "nearest" });
  }

  // Jalankan satu aksi animasi; animasi sebelumnya langsung dituntaskan ke angka `dari`
  function jalankan(aksi, dari) {
    run++;
    var id = run;
    if (sibuk && dari !== undefined) gambarLangsung(dari);
    if (!lewati.hidden && dari !== undefined) selesai(false);
    sibuk = true;
    aksi(id).then(function () {
      if (id === run) sibuk = false;
    }, function (e) {
      if (e !== BATAL) throw e;
    });
  }

  // ---------- Gerakan inti ----------
  // Pindahkan keping terakhir dari kotak pertama ke kotak satuan
  function pindahSatu(id) {
    var asal = state.awal.pop();
    var a = asal.getBoundingClientRect();
    asal.remove();
    var k = buatKeping();
    state.aktif.appendChild(k);
    var ke = jumlahSatuan();
    terbangDari(k, a, TEMPO.terbang);
    hitungAwal.textContent = state.awal.length;
    perbaruiKosong();
    setTimeout(function () {
      if (id !== run) return;
      bunyiHitung(ke - 1);
      terbang(k, ke);
      setHitung(hitungSatuan, ke);
    }, TEMPO.terbang * 0.85);
  }

  // 10 satuan sudah terkumpul: pindahkan kelompoknya ke kotak puluhan
  async function kumpulkan(id) {
    var g = state.aktif;
    // Dulu merapat di kotak satuan: 10 benda terpisah menjadi 1 kelompok
    susunUlang(g, function () { jadikanPuluhan(g); }, 420);
    tampilCatatan("10 satuan = 1 puluhan");
    bunyiSelesai();
    await tunggu(620, id);
    var a = g.getBoundingClientRect();
    isiPuluhan.appendChild(g);
    state.grup.push(g);
    pasangAktif();
    perbaruiKosong();
    terbangDari(g, a, TEMPO.grup);
    animasi(state.aktif, [{ opacity: 0 }, { opacity: 1 }], { duration: 300, delay: TEMPO.grup * 0.6, fill: "backwards" });
    setHitung(hitungSatuan, 0);
    await tunggu(TEMPO.grup, id);
    setHitung(hitungPuluhan, state.grup.length);
    denyut(g, 1.06);
  }

  // Kebalikannya: 1 puluhan kembali ke kotak satuan menjadi 10 satuan
  async function bongkar(id) {
    var g = state.grup.pop();
    var a = g.getBoundingClientRect();
    state.aktif.remove();
    isiSatuan.appendChild(g);
    state.aktif = g;
    perbaruiKosong();
    terbangDari(g, a, TEMPO.grup);
    tampilCatatan("1 puluhan = 10 satuan");
    setHitung(hitungPuluhan, state.grup.length);
    await tunggu(TEMPO.grup, id);
    // Sampai di kotak satuan, kelompok dibuka: benda kembali berdiri terpisah
    susunUlang(g, function () { jadikanSatuan(g); }, 420);
    await tunggu(460, id);
    setHitung(hitungSatuan, 10);
  }

  // ---------- Animasi utama ----------
  function bangun(n) {
    state.angka = n;
    tulisAngka(n);
    kosongkan();
    for (var i = 0; i < n; i++) {
      var k = buatKeping();
      isiAwal.appendChild(k);
      state.awal.push(k);
    }
    pasangAktif();
    hitungAwal.textContent = n;
    hitungPuluhan.textContent = "0";
    hitungSatuan.textContent = "0";
    perbaruiKosong();
    penjelasan.hidden = true;
    $("infoSuara").hidden = true;
    $("petunjuk").hidden = true;
    hasil.hidden = false;

    if (reduceMotion) {
      run++;
      sibuk = false;
      gambarLangsung(n);
      selesai(true);
      ucapKesimpulan();
      return;
    }
    lewati.hidden = false;

    jalankan(async function (id) {
      state.awal.forEach(function (k, i) {
        animasi(k, [{ opacity: 0, transform: "scale(.4)" }, { opacity: 1, transform: "none" }],
          { duration: 260, delay: i * TEMPO.muncul, easing: "ease-out", fill: "backwards" });
      });
      await tunggu(500 + n * TEMPO.muncul, id);

      while (state.awal.length) {
        pindahSatu(id);
        if (jumlahSatuan() === 10) {
          await tunggu(TEMPO.terbang + 200, id);
          await kumpulkan(id);
          await tunggu(200, id);
        } else {
          await tunggu(Math.max(TEMPO.pindahMin, TEMPO.pindahKeping - 15 * state.grup.length), id);
        }
      }
      await tunggu(TEMPO.terbang + 250, id);
      selesai(true);
      ucapKesimpulan();
    });
  }

  // ---------- Tambah / kurang satu ----------
  function tambah() {
    if (state.angka === null || state.angka >= 99) return;
    var sebelum = state.angka;
    state.angka = sebelum + 1;
    tulisAngka(state.angka);
    denyut($("angkaBesar"), 1.1);
    if (reduceMotion) { gambarLangsung(state.angka); ucapKesimpulan(); return; }

    jalankan(async function (id) {
      // Keping baru muncul di kotak pertama, lalu pindah ke satuan
      var k = buatKeping();
      isiAwal.appendChild(k);
      state.awal.push(k);
      perbaruiKosong();
      setHitung(hitungAwal, 1);
      jatuhkan(k);
      await tunggu(380, id);
      pindahSatu(id);
      if (jumlahSatuan() === 10) {
        await tunggu(TEMPO.terbang + 200, id);
        await kumpulkan(id);
        ucapKesimpulan("sepuluh satuan jadi satu puluhan. ");
      } else {
        await tunggu(TEMPO.terbang + 300, id);
        ucapKesimpulan();
      }
    }, sebelum);
  }

  function kurang() {
    if (state.angka === null || state.angka <= 1) return;
    var sebelum = state.angka;
    state.angka = sebelum - 1;
    tulisAngka(state.angka);
    denyut($("angkaBesar"), 0.92);
    if (reduceMotion) { gambarLangsung(state.angka); ucapKesimpulan(); return; }

    jalankan(async function (id) {
      var dibuka = jumlahSatuan() === 0;
      if (dibuka) {
        await bongkar(id);
        await tunggu(200, id);
      }
      var ks = kepingDi(state.aktif);
      angkat(ks[ks.length - 1]);
      setHitung(hitungSatuan, ks.length - 1);
      await tunggu(dibuka ? 350 : 650, id);
      ucapKesimpulan(dibuka ? "satu puluhan dibuka jadi sepuluh satuan. " : "");
    }, sebelum);
  }

  tombolTambah.addEventListener("click", tambah);
  tombolKurang.addEventListener("click", kurang);

  lewati.addEventListener("click", function () {
    run++;
    sibuk = false;
    gambarLangsung(state.angka);
    selesai(true);
    ucapKesimpulan();
  });

  // ---------- Ketuk untuk menghitung ----------
  function hitungBenda(daftar, akhir) {
    if (sibuk || !daftar.length) return;
    diam();
    jalankan(async function (id) {
      for (var i = 0; i < daftar.length; i++) {
        sorot(daftar[i]);
        terbang(daftar[i], i + 1);
        bunyiHitung(i);
        await tunggu(TEMPO.hitung, id);
      }
      if (akhir) akhir();
    });
  }

  function ketukGrup(g) {
    if (g === state.aktif) {
      var jumlah = jumlahSatuan();
      hitungBenda(kepingDi(g), function () {
        bunyiSelesai();
        bicara("ada " + terbilang(jumlah) + " " + namaBenda() + " satuan");
      });
      return;
    }
    hitungBenda(kepingDi(g), function () {
      denyut(g, 1.06);
      bunyiSelesai();
      tampilCatatan("10 " + namaBenda() + " dalam 1 " + namaWadah());
      bicara("sepuluh " + namaBenda() + " dalam satu " + namaWadah());
    });
  }

  function saatKetuk(e) {
    var g = e.target.closest(".grup");
    if (!g) return;
    if (e.type === "keydown") {
      if (e.key !== "Enter" && e.key !== " ") return;
      e.preventDefault();
    }
    ketukGrup(g);
  }
  [isiPuluhan, isiSatuan].forEach(function (el) {
    el.addEventListener("click", saatKetuk);
    el.addEventListener("keydown", saatKetuk);
  });

  // ---------- Kirim ----------
  input.addEventListener("input", hapusPesan);

  form.addEventListener("submit", function (e) {
    e.preventDefault();
    diam();
    var cek = periksa(input.value);
    if (cek.pesan) {
      run++;
      sibuk = false;
      hasil.hidden = true;
      state.angka = null;
      tampilPesan(cek.pesan);
      return;
    }
    hapusPesan();
    input.blur();
    bangun(cek.angka);
    hasil.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth", block: "start" });
  });

  // ---------- Tautan langsung: belajar.html?angka=23&gambar=permen&langsung=1 ----------
  // foto=1 hanya menampilkan ilustrasi dan kesimpulan (dipakai untuk gambar di portofolio)
  var tautan = new URLSearchParams(location.search);
  if (tautan.get("foto") === "1") document.body.classList.add("mode-foto");
  var gambarTautan = tautan.get("gambar");
  if (ILUSTRASI.hasOwnProperty(gambarTautan)) {
    form.querySelector('input[name="tema"][value="' + gambarTautan + '"]').checked = true;
    pasangTema(gambarTautan);
  }
  if (tautan.get("angka")) {
    input.value = tautan.get("angka");
    form.requestSubmit();
    if (tautan.get("langsung") === "1" && !lewati.hidden) lewati.click();
  }

  // ---------- Offline ----------
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", function () {
      navigator.serviceWorker.register("../../sw.js").catch(function () { /* tetap jalan tanpa offline */ });
    });
  }
})();
