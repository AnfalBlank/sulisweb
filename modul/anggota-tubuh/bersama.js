// Data dan alat bersama untuk modul Anggota Tubuh & Pancaindra (halaman belajar dan game).
// Gambar anak dibuat sendiri dengan SVG (tanpa gambar dari internet).
(function () {
  "use strict";

  // ax, ay = titik bagian tubuh di gambar (viewBox 0 0 300 400). sisi = letak label nama.
  var BAGIAN = {
    rambut:  { nama: "Rambut",  guna: "Rambut melindungi kepala.", ax: 172, ay: 44, sisi: "kanan" },
    kepala:  { nama: "Kepala",  guna: "Di dalam kepala ada otak untuk berpikir.", ax: 121, ay: 106, sisi: "kiri" },
    mata:    { nama: "Mata",    guna: "Mata untuk melihat.", ax: 168, ay: 84, sisi: "kanan" },
    telinga: { nama: "Telinga", guna: "Telinga untuk mendengar.", ax: 102, ay: 86, sisi: "kiri" },
    hidung:  { nama: "Hidung",  guna: "Hidung untuk mencium bau dan bernapas.", ax: 152, ay: 97, sisi: "kanan" },
    mulut:   { nama: "Mulut",   guna: "Mulut untuk makan dan berbicara.", ax: 138, ay: 111, sisi: "kiri" },
    lidah:   { nama: "Lidah",   guna: "Lidah untuk mengecap rasa.", ax: 154, ay: 117, sisi: "kanan" },
    leher:   { nama: "Leher",   guna: "Leher menyangga kepala dan membantu kita menoleh.", ax: 142, ay: 130, sisi: "kiri" },
    bahu:    { nama: "Bahu",    guna: "Bahu membantu kita memikul tas.", ax: 190, ay: 146, sisi: "kanan" },
    tangan:  { nama: "Tangan",  guna: "Tangan untuk memegang dan mengambil benda.", ax: 97, ay: 228, sisi: "kiri" },
    jari:    { nama: "Jari",    guna: "Jari membantu kita menulis dan menggenggam.", ax: 208, ay: 284, sisi: "kanan" },
    perut:   { nama: "Perut",   guna: "Di dalam perut ada lambung untuk mencerna makanan.", ax: 136, ay: 212, sisi: "kiri" },
    lutut:   { nama: "Lutut",   guna: "Lutut membuat kaki bisa ditekuk.", ax: 172, ay: 318, sisi: "kanan" },
    kaki:    { nama: "Kaki",    guna: "Kaki untuk berjalan, berlari, dan melompat.", ax: 128, ay: 350, sisi: "kiri" },
    kulit:   { nama: "Kulit",   guna: "Kulit untuk meraba.", ax: 92, ay: 262, sisi: "kiri" }
  };
  // Urutan dari atas ke bawah (kulit tidak termasuk, karena menutupi seluruh tubuh)
  var URUT = ["rambut", "kepala", "mata", "telinga", "hidung", "mulut", "lidah", "leher", "bahu", "tangan", "jari", "perut", "lutut", "kaki"];

  var INDRA = [
    { k: "mata",    emoji: "👁️", indra: "Indra penglihatan", kerja: "melihat",       contoh: "Mata melihat warna, bentuk, dan benda di sekitar kita." },
    { k: "telinga", emoji: "👂", indra: "Indra pendengaran", kerja: "mendengar",     contoh: "Telinga mendengar suara dan bunyi." },
    { k: "hidung",  emoji: "👃", indra: "Indra penciuman",   kerja: "mencium bau",   contoh: "Hidung mencium bau harum dan bau busuk." },
    { k: "lidah",   emoji: "👅", indra: "Indra pengecap",    kerja: "mengecap rasa", contoh: "Lidah mengecap rasa manis, asin, asam, dan pahit." },
    { k: "kulit",   emoji: "✋", indra: "Indra peraba",      kerja: "meraba",        contoh: "Kulit merasakan halus, kasar, panas, dan dingin." }
  ];

  // Benda untuk pancaindra. indra = alat indra yang paling tepat.
  var BENDA = [
    { k: "pelangi",  emoji: "🌈", nama: "warna pelangi",   indra: "mata" },
    { k: "bulan",    emoji: "🌙", nama: "bulan di langit", indra: "mata" },
    { k: "lampu",    emoji: "🚦", nama: "lampu lalu lintas", indra: "mata" },
    { k: "bintang",  emoji: "⭐", nama: "kerlip bintang",  indra: "mata" },
    { k: "lonceng",  emoji: "🔔", nama: "bunyi lonceng",   indra: "telinga" },
    { k: "gendang",  emoji: "🥁", nama: "suara gendang",   indra: "telinga" },
    { k: "ayam",     emoji: "🐓", nama: "kokok ayam",      indra: "telinga" },
    { k: "lagu",     emoji: "🎵", nama: "lagu",            indra: "telinga" },
    { k: "bunga",    emoji: "🌸", nama: "harum bunga",     indra: "hidung" },
    { k: "mawar",    emoji: "🌹", nama: "harum mawar",     indra: "hidung" },
    { k: "sabun",    emoji: "🧼", nama: "wangi sabun",     indra: "hidung" },
    { k: "sampah",   emoji: "🗑️", nama: "bau sampah",      indra: "hidung" },
    { k: "lemon",    emoji: "🍋", nama: "asam lemon",      indra: "lidah" },
    { k: "permen",   emoji: "🍬", nama: "manis permen",    indra: "lidah" },
    { k: "garam",    emoji: "🧂", nama: "asin garam",      indra: "lidah" },
    { k: "cabai",    emoji: "🌶️", nama: "pedas cabai",     indra: "lidah" },
    { k: "boneka",   emoji: "🧸", nama: "boneka lembut",   indra: "kulit" },
    { k: "es",       emoji: "🧊", nama: "es batu dingin",  indra: "kulit" },
    { k: "matahari", emoji: "☀️", nama: "panas matahari",  indra: "kulit" },
    { k: "wol",      emoji: "🧶", nama: "benang wol halus", indra: "kulit" }
  ];

  // Contoh di halaman belajar: ketuk, lalu alat indranya menyala
  var CONTOH = [
    { emoji: "🍋", label: "rasa asam", indra: "lidah",   kalimat: "Rasa asam lemon dikecap dengan lidah." },
    { emoji: "🔔", label: "bunyi",     indra: "telinga", kalimat: "Bunyi lonceng didengar dengan telinga." },
    { emoji: "🌸", label: "harum",     indra: "hidung",  kalimat: "Harum bunga dicium dengan hidung." },
    { emoji: "🧸", label: "lembut",    indra: "kulit",   kalimat: "Boneka yang lembut diraba dengan kulit." },
    { emoji: "🌈", label: "warna",     indra: "mata",    kalimat: "Warna pelangi dilihat dengan mata." },
    { emoji: "🍬", label: "rasa manis", indra: "lidah",  kalimat: "Rasa manis permen dikecap dengan lidah." },
    { emoji: "🧊", label: "dingin",    indra: "kulit",   kalimat: "Es yang dingin terasa oleh kulit." },
    { emoji: "🥁", label: "suara gendang", indra: "telinga", kalimat: "Suara gendang didengar dengan telinga." }
  ];

  // Kalimat rumpang untuk game level 3. [kata] = jawaban.
  var KALIMAT = [
    "Aku melihat pelangi dengan [mata].",
    "Aku mendengar bunyi bel dengan [telinga].",
    "Aku mencium harum bunga dengan [hidung].",
    "Aku mengecap rasa manis dengan [lidah].",
    "Aku merasakan es yang dingin dengan [kulit].",
    "Aku menendang bola dengan [kaki].",
    "Aku memegang pensil dengan [tangan].",
    "Aku menyisir [rambut] setiap pagi.",
    "Aku memakai topi di [kepala].",
    "Aku memikul tas di [bahu].",
    "Aku makan dan berbicara dengan [mulut].",
    "Kakiku bisa ditekuk karena ada [lutut].",
    "Aku berhitung dengan sepuluh [jari].",
    "Aku memakai syal di [leher]."
  ];

  // ---------- Gambar anak ----------
  var T = 'stroke="#12323a" stroke-width="3" stroke-linejoin="round"';
  var KULIT = "#f4c7a1";
  var SVG_TUBUH =
    '<svg class="tubuh-svg" viewBox="0 0 300 400" role="img" aria-label="Gambar seorang anak">' +
    // kaki dan sepatu
    '<g class="bag" data-bag="kaki">' +
      '<rect class="isi kulit" x="118" y="286" width="20" height="78" fill="' + KULIT + '" ' + T + '/>' +
      '<rect class="isi kulit" x="162" y="286" width="20" height="78" fill="' + KULIT + '" ' + T + '/>' +
      '<rect x="102" y="360" width="38" height="16" rx="8" fill="#495057" ' + T + '/>' +
      '<rect x="160" y="360" width="38" height="16" rx="8" fill="#495057" ' + T + '/>' +
    '</g>' +
    '<g class="bag" data-bag="lutut">' +
      '<ellipse class="sorot" cx="128" cy="318" rx="10" ry="9" fill="transparent"/>' +
      '<ellipse class="sorot" cx="172" cy="318" rx="10" ry="9" fill="transparent"/>' +
      '<path d="M122 320q6 5 12 0M166 320q6 5 12 0" fill="none" stroke="#c98b63" stroke-width="2.5" stroke-linecap="round"/>' +
    '</g>' +
    // celana
    '<path d="M106 246H194L196 294H156L150 268L144 294H104Z" fill="#364fc7" ' + T + ' pointer-events="none"/>' +
    // tangan
    '<g class="bag" data-bag="tangan">' +
      '<path class="isi kulit" d="M90 190L107 197L102 262L84 260Z" fill="' + KULIT + '" ' + T + '/>' +
      '<path class="isi kulit" d="M210 190L193 197L198 262L216 260Z" fill="' + KULIT + '" ' + T + '/>' +
      '<ellipse class="isi kulit" cx="92" cy="268" rx="12" ry="11" fill="' + KULIT + '" ' + T + '/>' +
      '<ellipse class="isi kulit" cx="208" cy="268" rx="12" ry="11" fill="' + KULIT + '" ' + T + '/>' +
    '</g>' +
    '<g class="bag" data-bag="jari">' +
      '<g class="isi-grup">' +
        '<rect class="isi kulit" x="82" y="272" width="6" height="14" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<rect class="isi kulit" x="88" y="273" width="6" height="16" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<rect class="isi kulit" x="94" y="273" width="6" height="15" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<rect class="isi kulit" x="100" y="272" width="6" height="12" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<ellipse class="isi kulit" cx="79" cy="264" rx="4" ry="7" transform="rotate(25 79 264)" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<rect class="isi kulit" x="194" y="272" width="6" height="12" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<rect class="isi kulit" x="200" y="273" width="6" height="15" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<rect class="isi kulit" x="206" y="273" width="6" height="16" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<rect class="isi kulit" x="212" y="272" width="6" height="14" rx="3" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
        '<ellipse class="isi kulit" cx="221" cy="264" rx="4" ry="7" transform="rotate(-25 221 264)" fill="' + KULIT + '" ' + T + ' stroke-width="2.5"/>' +
      '</g>' +
      '<rect x="74" y="270" width="36" height="22" fill="transparent"/>' +
      '<rect x="190" y="270" width="36" height="22" fill="transparent"/>' +
    '</g>' +
    // leher
    '<g class="bag" data-bag="leher">' +
      '<rect class="isi kulit" x="138" y="116" width="24" height="24" fill="' + KULIT + '" ' + T + '/>' +
    '</g>' +
    // baju (bukan bagian tubuh, jadi tidak bisa diketuk)
    '<path d="M100 148Q102 136 122 134H178Q198 136 200 148L212 194L194 200L192 250H108L106 200L88 194Z" fill="#4dabf7" ' + T + ' pointer-events="none"/>' +
    '<path d="M136 134L150 150L164 134" fill="none" ' + T + ' pointer-events="none"/>' +
    '<g class="bag" data-bag="perut">' +
      '<ellipse class="sorot" cx="150" cy="212" rx="32" ry="26" fill="transparent"/>' +
    '</g>' +
    '<g class="bag" data-bag="bahu">' +
      '<path class="sorot" d="M100 148Q102 136 122 134H128L126 162Q112 160 97 162Z" fill="transparent"/>' +
      '<path class="sorot" d="M200 148Q198 136 178 134H172L174 162Q188 160 203 162Z" fill="transparent"/>' +
    '</g>' +
    // telinga, kepala, rambut
    '<g class="bag" data-bag="telinga">' +
      '<ellipse class="isi kulit" cx="104" cy="86" rx="11" ry="15" fill="' + KULIT + '" ' + T + '/>' +
      '<ellipse class="isi kulit" cx="196" cy="86" rx="11" ry="15" fill="' + KULIT + '" ' + T + '/>' +
      '<path d="M106 80q-6 6 0 12M194 80q6 6 0 12" fill="none" stroke="#c98b63" stroke-width="2.5" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="bag" data-bag="kepala">' +
      '<circle class="isi kulit" cx="150" cy="82" r="46" fill="' + KULIT + '" ' + T + '/>' +
    '</g>' +
    '<g pointer-events="none">' +
      '<circle cx="122" cy="104" r="7" fill="#ff8fa3" opacity=".45"/><circle cx="178" cy="104" r="7" fill="#ff8fa3" opacity=".45"/>' +
      '<path d="M124 70q8-5 16 0M160 70q8-5 16 0" fill="none" stroke="#3b2a20" stroke-width="3" stroke-linecap="round"/>' +
    '</g>' +
    '<g class="bag" data-bag="rambut">' +
      '<path class="isi" d="M105 80C98 42 122 30 150 30C178 30 202 42 195 80C190 64 178 56 162 58C150 60 140 56 132 50C122 58 110 66 105 80Z" fill="#3b2a20" ' + T + '/>' +
    '</g>' +
    '<g class="bag" data-bag="mata">' +
      '<ellipse class="isi" cx="132" cy="84" rx="8" ry="9" fill="#fff" ' + T + ' stroke-width="2.5"/>' +
      '<ellipse class="isi" cx="168" cy="84" rx="8" ry="9" fill="#fff" ' + T + ' stroke-width="2.5"/>' +
      '<circle cx="133" cy="86" r="4.5" fill="#12323a"/><circle cx="169" cy="86" r="4.5" fill="#12323a"/>' +
      '<circle cx="134.5" cy="84.5" r="1.5" fill="#fff"/><circle cx="170.5" cy="84.5" r="1.5" fill="#fff"/>' +
    '</g>' +
    '<g class="bag" data-bag="hidung">' +
      '<ellipse cx="150" cy="96" rx="9" ry="10" fill="transparent"/>' +
      '<path class="isi" d="M150 87Q141 101 146 102Q150 104 154 102Q159 101 150 87Z" fill="#e9a982" stroke="#12323a" stroke-width="2.5" stroke-linejoin="round"/>' +
    '</g>' +
    '<g class="bag" data-bag="mulut">' +
      '<ellipse cx="150" cy="113" rx="20" ry="10" fill="transparent"/>' +
      '<path class="isi" d="M132 106Q150 134 168 106Q150 112 132 106Z" fill="#a61e4d" ' + T + ' stroke-width="2.5"/>' +
    '</g>' +
    '<g class="bag" data-bag="lidah">' +
      '<path class="isi" d="M143 116Q150 111 157 116Q154 120 150 120Q146 120 143 116Z" fill="#ff8fa3"/>' +
      '<ellipse cx="150" cy="117" rx="9" ry="5" fill="transparent"/>' +
    '</g>' +
    '<g class="lapis-label" pointer-events="none"></g>' +
    '</svg>';

  var NS = "http://www.w3.org/2000/svg";
  function svgEl(tag, attr) {
    var e = document.createElementNS(NS, tag);
    Object.keys(attr || {}).forEach(function (k) { e.setAttribute(k, attr[k]); });
    return e;
  }

  // Membuat satu gambar anak. Mengembalikan alat untuk menyalakan bagian tubuh.
  function buatTubuh() {
    var bungkus = document.createElement("div");
    bungkus.innerHTML = SVG_TUBUH;
    var svg = bungkus.firstChild;
    var lapis = svg.querySelector(".lapis-label");

    function label(bag, kelas) {
      var b = BAGIAN[bag];
      if (!b) return;
      var g = svgEl("g", { "class": "tag " + (kelas || "") });
      var teks = svgEl("text", { y: b.ay + 5.5, "font-size": "16", "font-weight": "800" });
      teks.textContent = b.nama;
      var lebar = b.nama.length * 9.2 + 18, tinggi = 28;
      var x = b.sisi === "kiri" ? 4 : 296 - lebar;
      var y = Math.max(4, Math.min(368, b.ay - tinggi / 2));
      teks.setAttribute("y", y + 19.5);
      teks.setAttribute("x", x + lebar / 2);
      var ujung = b.sisi === "kiri" ? x + lebar : x;
      g.append(
        svgEl("line", { x1: ujung, y1: y + tinggi / 2, x2: b.ax, y2: b.ay, "class": "tag-garis" }),
        svgEl("circle", { cx: b.ax, cy: b.ay, r: 4, "class": "tag-titik" }),
        svgEl("rect", { x: x, y: y, width: lebar, height: tinggi, rx: 10, "class": "tag-kotak" }),
        teks
      );
      lapis.append(g);
    }

    function padam() {
      svg.querySelectorAll(".bag.nyala, .bag.keliru").forEach(function (g) { g.classList.remove("nyala", "keliru"); });
      svg.classList.remove("kulit-nyala");
      lapis.innerHTML = "";
    }

    // bag: nama bagian. opsi.keliru = warna merah (jawaban salah). opsi.tambah = jangan padamkan yang lain.
    function nyalakan(bag, opsi) {
      opsi = opsi || {};
      if (!opsi.tambah) padam();
      if (bag === "kulit") svg.classList.add("kulit-nyala");
      else {
        var g = svg.querySelector('.bag[data-bag="' + bag + '"]');
        if (!g) return;
        g.classList.add(opsi.keliru ? "keliru" : "nyala");
      }
      if (opsi.label !== false) label(bag, opsi.keliru ? "tag-keliru" : "");
    }

    // Ketukan pada gambar: fungsi(bag) dipanggil dengan nama bagian
    function padaKetuk(fn) {
      svg.classList.add("bisa-ketuk");
      svg.addEventListener("click", function (e) {
        var g = e.target.closest && e.target.closest(".bag");
        if (g) fn(g.getAttribute("data-bag"), e);
      });
    }

    return { svg: svg, nyalakan: nyalakan, padam: padam, padaKetuk: padaKetuk };
  }

  function kapital(s) { return s.charAt(0).toUpperCase() + s.slice(1); }

  // Membacakan kalimat satu per satu (diam jika tidak ada suara bahasa Indonesia)
  var putaran = 0;
  function bacakanUrut(kalimat, padaKalimat, padaSelesai) {
    var GK = window.GameKit;
    var id = ++putaran;
    var i = 0;
    function lanjut() {
      if (id !== putaran) return;
      if (i >= kalimat.length) { if (padaSelesai) padaSelesai(); return; }
      var k = kalimat[i];
      if (padaKalimat) padaKalimat(i);
      i++;
      var bisa = GK.bicara(k, 60, { rate: 0.85, selesai: function () { setTimeout(lanjut, 300); } });
      if (!bisa) setTimeout(lanjut, 700 + k.split(/\s+/).length * 450);
    }
    lanjut();
  }
  function hentikanBacaan() { putaran++; window.GameKit.diam(); }

  window.TB = {
    BAGIAN: BAGIAN,
    URUT: URUT,
    INDRA: INDRA,
    BENDA: BENDA,
    CONTOH: CONTOH,
    KALIMAT: KALIMAT,
    buatTubuh: buatTubuh,
    kapital: kapital,
    bacakanUrut: bacakanUrut,
    hentikanBacaan: hentikanBacaan,
    indra: function (k) { return INDRA.filter(function (x) { return x.k === k; })[0]; }
  };
})();
