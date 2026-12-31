// Service worker untuk semua modul bahan ajar.
// - Halaman: ambil dari jaringan dulu agar pembaruan langsung terlihat; kalau offline pakai salinan tersimpan.
// - File aplikasi: pakai salinan tersimpan (cepat & offline), lalu perbarui diam-diam.
// - Three.js dan gambar planet (CDN jsdelivr) untuk modul Tata Surya: disimpan saat pertama kali dimuat.
//   (Font portofolio disimpan di assets/font, jadi ikut daftar FILES.)
// Naikkan VERSI bila daftar FILES berubah.
var VERSI = "v33";
var CACHE = "bahan-ajar-" + VERSI;
var CACHE_CDN = "bahan-ajar-cdn-v1";
var HOST_CDN = ["cdn.jsdelivr.net"];
var FILES = [
  "./",
  "index.html",
  "bahan-ajar.html",
  "manifest.webmanifest",
  "assets/ikon/favicon.png",
  "assets/ikon/apple-touch-icon.png",
  "assets/ikon/icon-192.png",
  "assets/ikon/icon-512.png",
  "assets/modul.css",
  "assets/watermark.css",
  "assets/game-kit.css",
  "assets/game-kit.js",
  "assets/font/host-grotesk-latin.woff2",
  "assets/font/host-grotesk-latin-ext.woff2",
  "assets/font/playpen-sans-latin.woff2",
  "assets/font/playwrite-us-modern.woff2",
  "modul/puluhan-satuan/index.html",
  "modul/puluhan-satuan/belajar.html",
  "modul/puluhan-satuan/style.css",
  "modul/puluhan-satuan/app.js",
  "modul/puluhan-satuan/game.html",
  "modul/puluhan-satuan/game.css",
  "modul/puluhan-satuan/game.js",
  "modul/urutkan-bilangan/index.html",
  "modul/urutkan-bilangan/belajar.html",
  "modul/urutkan-bilangan/style.css",
  "modul/urutkan-bilangan/app.js",
  "modul/urutkan-bilangan/game.html",
  "modul/urutkan-bilangan/game.css",
  "modul/urutkan-bilangan/game.js",
  "modul/bandingkan-bilangan/index.html",
  "modul/bandingkan-bilangan/belajar.html",
  "modul/bandingkan-bilangan/style.css",
  "modul/bandingkan-bilangan/app.js",
  "modul/bandingkan-bilangan/game.html",
  "modul/bandingkan-bilangan/game.css",
  "modul/bandingkan-bilangan/game.js",
  "modul/tambang-bilangan/index.html",
  "modul/tambang-bilangan/belajar.html",
  "modul/tambang-bilangan/style.css",
  "modul/tambang-bilangan/app.js",
  "modul/tambang-bilangan/game.html",
  "modul/tambang-bilangan/game.css",
  "modul/tambang-bilangan/game.js",
  "modul/tambang-huruf/index.html",
  "modul/tambang-huruf/belajar.html",
  "modul/tambang-huruf/style.css",
  "modul/tambang-huruf/app.js",
  "modul/tambang-huruf/game.html",
  "modul/tambang-huruf/game.css",
  "modul/tambang-huruf/game.js",
  "modul/makhluk-hidup/index.html",
  "modul/makhluk-hidup/belajar.html",
  "modul/makhluk-hidup/style.css",
  "modul/makhluk-hidup/bersama.js",
  "modul/makhluk-hidup/app.js",
  "modul/makhluk-hidup/game.html",
  "modul/makhluk-hidup/game.css",
  "modul/makhluk-hidup/game.js",
  "modul/bangun-datar/index.html",
  "modul/bangun-datar/belajar.html",
  "modul/bangun-datar/style.css",
  "modul/bangun-datar/bersama.js",
  "modul/bangun-datar/app.js",
  "modul/bangun-datar/game.html",
  "modul/bangun-datar/game.css",
  "modul/bangun-datar/game.js",
  "modul/mengenal-jam/index.html",
  "modul/mengenal-jam/belajar.html",
  "modul/mengenal-jam/style.css",
  "modul/mengenal-jam/bersama.js",
  "modul/mengenal-jam/app.js",
  "modul/mengenal-jam/game.html",
  "modul/mengenal-jam/game.css",
  "modul/mengenal-jam/game.js",
  "modul/anggota-tubuh/index.html",
  "modul/anggota-tubuh/belajar.html",
  "modul/anggota-tubuh/style.css",
  "modul/anggota-tubuh/bersama.js",
  "modul/anggota-tubuh/app.js",
  "modul/anggota-tubuh/game.html",
  "modul/anggota-tubuh/game.css",
  "modul/anggota-tubuh/game.js",
  "modul/tata-surya/index.html",
  "modul/tata-surya/belajar.html",
  "modul/tata-surya/game.html",
  "modul/tata-surya/game.css",
  "modul/tata-surya/game.js",
  "modul/tata-surya/icons/icon-192.png",
  "modul/tata-surya/icons/apple-touch-icon.png",
  "assets/portofolio/animasi.jpg",
  "assets/portofolio/balok-23.jpg",
  "assets/portofolio/balok-lebar.jpg",
  "assets/portofolio/tambang-huruf.jpg",
  "assets/portofolio/permen-lebar.jpg",
  "assets/portofolio/tambang-bilangan.jpg",
  "assets/portofolio/rak.jpg",
  "assets/portofolio/sampul-puluhan.jpg",
  "assets/portofolio/sampul-tujuan.jpg",
  "assets/portofolio/tata-surya-hp.jpg",
  "assets/portofolio/tata-surya.jpg",
  "assets/portofolio/tur-23.jpg",
  "assets/portofolio/kereta-bilangan.jpg",
  "assets/portofolio/bandingkan-bilangan.jpg",
  "assets/portofolio/kegiatan-podium.jpg",
  "assets/portofolio/kegiatan-panggung.jpg",
  "assets/portofolio/kegiatan-foto-putih.jpg",
  "assets/portofolio/kegiatan-kostum.jpg",
  "assets/portofolio/kegiatan-foto-bersama.jpg",
  "assets/portofolio/foto-sulis.jpg",
  // Sertifikat: hanya versi kecil; versi besar disimpan saat pertama kali dibuka.
  "assets/sertifikat/kecil-2020-itpln-data-science.jpg",
  "assets/sertifikat/kecil-2020-acer-new-learning-norm.jpg",
  "assets/sertifikat/kecil-2018-unj-microteaching.jpg",
  "assets/sertifikat/kecil-2016-pmi-pertolongan-pertama.jpg",
  "assets/sertifikat/kecil-2015-early-language-workshop.jpg",
  "assets/sertifikat/kecil-2015-unj-mpa-pgpaud.jpg",
  "assets/sertifikat/kecil-2013-bpbd-penanggulangan-bencana.jpg"
];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE)
      // cache: "reload" melewati cache HTTP browser, supaya versi baru benar-benar terunduh
      .then(function (c) { return c.addAll(FILES.map(function (f) { return new Request(f, { cache: "reload" }); })); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) {
        return k !== CACHE && k !== CACHE_CDN;
      }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function simpan(namaCache, req, res) {
  if (res && res.ok) {
    var salinan = res.clone();
    caches.open(namaCache).then(function (c) { c.put(req, salinan); });
  }
  return res;
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  if (HOST_CDN.indexOf(url.hostname) !== -1) {
    e.respondWith(
      caches.match(req).then(function (ada) {
        return ada || fetch(req).then(function (res) { return simpan(CACHE_CDN, req, res); });
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req).then(function (res) { return simpan(CACHE, req, res); }).catch(function () {
        return caches.match(req, { ignoreSearch: true }).then(function (ada) {
          return ada || caches.match(new URL("index.html", self.registration.scope).href);
        });
      })
    );
    return;
  }

  e.respondWith(
    caches.match(req, { ignoreSearch: true }).then(function (ada) {
      var jaringan = fetch(req).then(function (res) { return simpan(CACHE, req, res); })
        .catch(function () { return ada; });
      return ada || jaringan;
    })
  );
});
