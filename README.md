# Sulis · Portofolio & Bahan Ajar Interaktif

Web portofolio Sulistyowati (Sulis) beserta kumpulan modul bahan ajar untuk murid SD. Dibuat dari *PRD: Bahan Ajar* (client: Sulis, 22 Desember 2026).

Alurnya:

- **Portofolio** (`index.html`) → kenalan, proses, rak karya, daftar isi, tanya jawab, kontak.
- **Rak bahan ajar** (`bahan-ajar.html`) → pintu masuk untuk murid dan kelas; juga halaman pembuka saat aplikasi dipasang di HP.
- **Sampul modul** (mapel, kelas, tujuan pembelajaran, cara menggunakan, catatan guru) → **Mulai Belajar** (isi modul).

## Portofolio

Dibangun dari template *Scrawl* karya 8B (MIT): satu file HTML, animasi scroll CSS tanpa library, plus skrip kecil bawaan template. Struktur, kelas, dan atribut `data-8b-*` dipertahankan supaya semua animasinya tetap jalan; hanya teks, tautan, dan gambar yang diganti.

| Bagian template | Isi di portofolio |
|---|---|
| Sketch to stitch (strip 4 langkah) | "Halo, saya Sulis" + 4 langkah membuat bahan ajar |
| *(bagian tambahan)* | Tentang saya: foto, teks perkenalan dari Sulis, pita Pendidikan (UNJ, PG-PAUD, 2015–2019), Sekarang, Fokus |
| *(bagian tambahan)* | Pengalaman: SDI Al-Izhar Pondok Labu (2023–sekarang), TriRatna School (tahun belum diisi), Diginusa, Robologee |
| The crew wall (6 stiker) | Rak karya: Puluhan & Satuan, Tambang Huruf, Bandingkan Bilangan, Jelajah Tata Surya, Tambang Bilangan, Kereta Bilangan — tiap stiker membuka modulnya |
| Made heavy (tur zoom 4 titik) | Lihat lebih dekat: kotak Keping, Puluhan, Satuan, Kesimpulan untuk angka 23 |
| The brighter fund | Belajar di mana saja (tanpa akun, bisa offline) |
| *(bagian tambahan)* | Dokumentasi kegiatan: 5 foto kegiatan di Perguruan Islam Al-Izhar Pondok Labu, dengan animasi "slap" bawaan template |
| *(bagian tambahan)* | Pelatihan & pagelaran (`#pagelaran`): video Pagelaran Sabang Merauke yang berputar sendiri tanpa suara saat setengahnya terlihat dan berhenti saat digulir lewat (tombol suara dan putar/jeda; tidak berputar sendiri bila "kurangi gerakan" aktif), plus foto di depan poster |
| *(bagian tambahan)* | Sertifikat & pelatihan: 7 sertifikat sebagai kartu bertumpuk (sticky stacking): saat digulir, kartu berikutnya naik menutupi kartu sebelumnya yang mengecil dan meredup; nomor 1–7 di samping judul (layar lebar) untuk lompat; ketuk untuk memperbesar |
| *(bagian tambahan)* | Kata mereka (testimoni): kartu berjalan terus (marquee) ke kiri, berhenti saat diarahkan kursor atau ditahan jari; bila testimoninya sedikit, kartu diulang agar deretan penuh. Tersembunyi sampai tautan form diisi, lihat di bawah |
| Drop calendar | Daftar isi: 10 baris (Puluhan & Satuan, Bandingkan Bilangan, Kereta Bilangan, Tambang Bilangan, Tambang Huruf, Jelajah Tata Surya & mode pilot, Makhluk Hidup, Bangun Datar, Mengenal Jam, Anggota Tubuh & Pancaindra) yang langsung membuka modul |
| Ask us anything | Tanya saja: 5 pertanyaan seputar pemakaian |
| Say hi | Sapa saya: nama, panggilan, bidang, WhatsApp +62 822-9897-6569, Instagram @slsstw |

Kontak juga ada di splash "Tanya saja" (Chat WhatsApp) dan di footer (Instagram, WhatsApp). Tidak ada alamat email.

Video `pagelaran-sabang-merauke.mp4` (540×960, ±4,4 MB, dengan poster) dan foto `pagelaran-hikayat-mahadewi.jpg` dibuat dari berkas asli di `assets/pelatihan/` (tidak ikut di-commit, lihat `.gitignore`). Gambar `kegiatan-*.jpg` di `assets/portofolio/` adalah foto dokumentasi dari Sulis (diperkecil ke 1400 px). Gambar lainnya adalah screenshot modul asli. Untuk membuat ulang setelah modul berubah, buka modul dengan `?foto=1` (hanya ilustrasi dan kesimpulan), misalnya `modul/puluhan-satuan/belajar.html?angka=23&gambar=balok&langsung=1&foto=1`.

### Sertifikat

Gambar di `assets/sertifikat/` dibuat dari `Sertifikat.pdf`. Tanda tangan, NIP/NIM, dan nomor registrasi sudah diburamkan. `kecil-*.jpg` (560 px) tampil di halaman; versi 1200 px dibuka saat diketuk. Halaman materi webinar dan lembar nilai microteaching tidak dipasang. Halaman yang dobel di PDF hanya dipasang sekali.

### Testimoni otomatis (Google Form)

1. Buat Google Form dengan pertanyaan **Nama**, **Sebagai** (orang tua murid, rekan guru, dll.), dan **Testimoni**.
2. Di tab *Jawaban*, klik *Tautkan ke Spreadsheet*. Di Sheet itu, tambahkan kolom baru berjudul **Tampilkan**.
3. Di Sheet: *File → Bagikan → Publikasikan ke web*, pilih sheet jawaban dan format **CSV**, lalu salin tautannya.
4. Di `index.html`, pada `<section id="testimoni">`, isi `data-csv="…tautan CSV…"` dan `data-form="…tautan Google Form…"`.

Testimoni hanya muncul jika kolom **Tampilkan** diisi `ya`, jadi Sulis bisa memilih dulu mana yang ditampilkan. Testimoni terbaru tampil paling depan, maksimal 24. Perubahan di Sheet butuh beberapa menit untuk muncul. Selama `data-csv` dan `data-form` kosong, bagian ini tidak tampil.

### Tautan langsung ke modul Puluhan & Satuan

`belajar.html?angka=23&gambar=permen` langsung menjalankan animasi angka 23 dengan gambar permen. `gambar` bisa `balok`, `permen`, atau `stik`; tambahkan `&langsung=1` untuk melewati animasi.

| Modul | Mapel · Kelas | Folder |
|---|---|---|
| Puluhan & Satuan | Matematika · Kelas 1–2 SD (Fase A) | `modul/puluhan-satuan/` |
| Bandingkan Bilangan (membandingkan 2 bilangan) | Matematika · Kelas 1–2 SD (Fase A) | `modul/bandingkan-bilangan/` |
| Kereta Bilangan (mengurutkan bilangan) | Matematika · Kelas 1–2 SD (Fase A) | `modul/urutkan-bilangan/` |
| Tambang Bilangan (penjumlahan & pengurangan sampai 20) | Matematika · Kelas 1–2 SD (Fase A) | `modul/tambang-bilangan/` |
| Tambang Huruf (membaca permulaan) | Bahasa Indonesia · Kelas 1 SD (Fase A) | `modul/tambang-huruf/` |
| Makhluk Hidup di Sekitarku (menyimak, membaca, menulis) | Bahasa Indonesia · Kelas 1 SD (Fase A) | `modul/makhluk-hidup/` |
| Mengenal Bangun Datar | Matematika · Kelas 1–2 SD (Fase A) | `modul/bangun-datar/` |
| Mengenal Jam (jam tepat dan setengah) | Matematika · Kelas 1–2 SD (Fase A) | `modul/mengenal-jam/` |
| Anggota Tubuh & Pancaindra | IPAS · Kelas 1 SD (Fase A) | `modul/anggota-tubuh/` |
| Jelajah Tata Surya | IPAS · Kelas 5–6 SD (Fase C) | `modul/tata-surya/` |

## Modul Bandingkan Bilangan

Dua kartu bilangan acak 1–99 dibagikan berdampingan (dengan animasi kartu dibalik). Murid memilih satu dari tiga **kalimat matematika** — “47 lebih besar dari 23”, “47 lebih kecil dari 23”, “47 sama dengan 23” — tanpa simbol matematika.

- **Benar**: kartu bilangan yang lebih besar melompat dan disorot kuning (keduanya bila sama), kalimat yang benar tampil besar, konfeti, dan kalimat dibacakan dalam bahasa Indonesia (hanya suara bahasa Indonesia).
- **Salah**: tombol bergoyang merah dan tidak bisa dipilih lagi, kedua kartu bergoyang, murid mencoba kalimat lain. Bintang 3/2/1 sesuai pilihan ke berapa.
- **Bantuan** menyalakan balok (batang puluhan, kotak satuan, satu warna) dan menjelaskan dengan kata-kata: bandingkan puluhan dulu, lalu satuan.
- Soal acak: sekitar 15% kedua bilangan sama persis, sekitar 35% puluhannya sama, sisanya bebas. Semua bilangan satu warna.

## Modul Tambang Bilangan

Penjumlahan dan pengurangan sampai 20 bertema dunia balok piksel. Gaya visualnya terinspirasi gim balok, tetapi **tidak memakai nama, logo, karakter, atau aset resmi Minecraft** (merek dagang Mojang/Microsoft): semua tekstur piksel (balok rumput, bijih, permata, beliung, retakan) digambar sendiri sebagai SVG 8×8 di `style.css`.

- Soal ditulis dengan kalimat (“8 tambah 5 sama dengan berapa?”, “12 kurang 4 sama dengan berapa?”). Setelah benar, hasilnya ditulis dengan lambang matematika, misalnya “1 + 9 = 10” atau “12 − 4 = 8”, dan dibacakan dengan kata. Mode **Tambah**, **Kurang**, atau **Campur**.
- Balok rumput untuk dihitung: dua kelompok pada soal tambah; satu kelompok dengan balok bertanda beliung (diambil) pada soal kurang. Disusun 5 per baris.
- Tiga **balok bijih** berangka. Ketuk untuk menggali: beliung mengayun dan bijih retak. Benar → bijih pecah jadi serpihan, permata terbang ke **hotbar**, kalimat jawaban tampil dan dibacakan (hanya suara bahasa Indonesia). Salah → beliung memantul, bijih jadi abu-abu, coba lagi.
- 10 permata = naik level. **Hitung bersama** menghitung balok satu per satu dengan nada.

## Modul Tambang Huruf

Membaca permulaan bertema dunia balok piksel yang sama dengan Tambang Bilangan (tekstur dibuat sendiri, tanpa nama, logo, atau aset resmi Minecraft). Empat tab:

- **Huruf**: 26 balok a–z; vokal (a, i, u, e, o) memakai balok bijih, konsonan memakai balok rumput. Ketuk → tampil huruf besar-kecil, nama huruf, dan contoh kata dengan emoji; dibacakan “be” lalu “be, seperti bola”.
- **Suku Kata**: pilih konsonan (b c d f g h j k l m n p r s t w y z) → lima balok ba bi bu be bo. Ketuk → balok konsonan dan vokal meluncur bergabung (“b dan a dibaca ba”) dan suku kata dibacakan. **Bacakan semua** membaca kelimanya berurutan.
- **Kata**: 16 kata (bo-la, bu-ku, se-pa-tu, …) dibacakan per suku kata dengan sorotan, lalu kata utuhnya.
- **Tebak Bunyi**: bunyi dibacakan, murid menggali bijih yang tulisannya sama (pengecoh dibuat mirip: konsonan sama atau vokal sama). Benar → permata ke hotbar, 10 permata naik level. **Lihat tulisannya** menampilkan bunyi yang dicari, sehingga tetap bisa dimainkan tanpa suara.

Semua suara memakai suara bahasa Indonesia bawaan perangkat. Jika perangkat tidak punya, muncul pemberitahuan di atas halaman. Suara bawaan bisa sedikit berbeda antarperangkat, terutama bunyi huruf **e**.

## Modul Kereta Bilangan

Setiap ronde berisi 5 bilangan acak berbeda dari 1–99. Murid mengisi 5 gerbong kereta sesuai urutan, **terkecil → terbesar** atau **terbesar → terkecil**.

- **Ketuk** kartu untuk memasukkannya ke gerbong kosong berikutnya; ketuk kartu di gerbong untuk mengembalikannya ke meja. **Seret** kartu ke gerbong tertentu; kalau gerbong sudah terisi, kedua kartu bertukar tempat.
- **Periksa**: kartu yang benar memantul hijau dengan nada naik; kartu yang salah bergoyang merah lalu kembali ke meja.
- **Benar semua**: peluit kereta, asap, gerbong melompat bergelombang, konfeti, bintang (3/2/1 sesuai jumlah percobaan), dan ucapan singkat “Hebat! Urutannya sudah benar.” (hanya memakai suara bahasa Indonesia). Sesuai permintaan client, tidak ada kesimpulan tertulis dan tidak ada tanda matematika `<` / `>`.
- Semua bilangan di kartu memakai **satu warna**.
- **Main lagi**: kereta berangkat keluar layar, lalu kereta kosong datang membawa 5 bilangan baru.
- **Bantuan** menunjuk kartu yang seharusnya masuk ke gerbong pertama yang belum benar. **Puluhan & satuan** menampilkan batang (puluhan) dan titik (satuan) di setiap kartu.
- Bilangan acak sering dibuat punya puluhan yang sama (misalnya 21, 26, 29) agar murid juga membandingkan satuan, dan tidak pernah muncul dalam keadaan sudah terurut.

## Modul Puluhan & Satuan

| PRD | Yang dibuat |
|---|---|
| F-01 Input angka | Kolom angka besar (keyboard angka di HP). Hanya menerima bilangan bulat 1–99. |
| F-02 Ilustrasi | Tiga kotak: **Keping** (atas) berisi semua keping satuan sebanyak angka yang diketik, **Puluhan** (kiri) dan **Satuan** (kanan). 1 batang = 10 balok **disusun ke atas**. Kotak satuan punya cetakan putus-putus berisi 10 tempat. Semua benda dalam satu ilustrasi memakai **satu warna yang sama** (benda konkret harus seragam). |
| F-03 Animasi | Keping **pindah satu per satu** dari kotak Keping ke kotak Satuan, disertai angka hitungan dan bunyi "pop". Di kotak Satuan, benda berdiri **terpisah dan berjarak** di cetakan putus-putus berisi 10 tempat, seperti di game, agar jelas bedanya dengan kelompok puluhan: balok dan permen 2 kolom × 5 baris, stik 5 kolom × 2 baris. Begitu terkumpul 10, bendanya **merapat menjadi 1 kelompok** (batang, toples bertutup, atau ikat berkaret) lalu **pindah ke kotak Puluhan** ("10 satuan = 1 puluhan"), begitu seterusnya sampai sisa satuan tinggal di kotak Satuan. Pemindahan makin cepat di puluhan berikutnya. Ada tombol "Tampilkan langsung" untuk melewati animasi. |
| Interaktif | Tombol **− / +** mengubah angka satu per satu: keping baru muncul di kotak Keping lalu pindah ke Satuan; saat dikurangi dari puluhan bulat, 1 batang kembali ke kotak Satuan lalu satu keping diambil. **Ketuk batang/toples** untuk menghitung isinya 1–10, ketuk tumpukan satuan untuk menghitung satuan. |
| Suara | Saat benda diketuk untuk dihitung, tiap benda berbunyi "pop" dengan nada yang naik. Setelah 1 toples/batang selesai dihitung, terdengar "10 permen dalam satu toples" (atau "10 balok dalam satu batang"). Kesimpulan dibacakan setelah animasi selesai dan setelah angka diubah dengan − / +, dan bisa diulang lewat tombol "Dengarkan". Tombol "Suara nyala/mati" untuk kelas yang perlu tenang. Efek suara dibuat langsung oleh browser (tanpa file, tetap jalan offline). Ucapan **hanya** memakai suara bahasa Indonesia bawaan perangkat, dan angka diucapkan sebagai kata ("dua puluh tiga"). Jika perangkat tidak punya suara bahasa Indonesia, kesimpulan tidak dibacakan (tidak memakai logat Inggris) dan muncul catatan cara memasangnya. |
| F-04 Penjelasan | Menampilkan **kedua format**: "58 terdiri dari 5 puluhan dan 8 satuan" dan "50 + 8 = 58". |
| F-05 Pilihan ilustrasi | Tiga pilihan: **Balok** (mirip lego, tanpa nama/logo LEGO; 1 batang = 10 balok), **Permen** (1 toples berisi 10 permen), dan **Stik** (stik es krim; 10 stik diikat karet = 1 ikat). Pilihan diingat di perangkat. |
| Bagian 7 Salah ketik | Ilustrasi disembunyikan dan muncul pesan ramah anak, misalnya "Pakai angka bulat saja, tanpa koma, ya." |
| Bagian 7 Offline | Setelah dibuka sekali saat online, aplikasi bisa dipakai penuh tanpa internet (PWA + service worker) dan bisa dipasang ke layar utama HP. |
| Bagian 8 Tampilan | Mobile dulu, tetap rapi di desktop. Warna brand #24ecf0. |

### Game Puluhan & Satuan (`game.html`)

Dibuka dari sampul modul (tombol **🎮 Main Game**) dan dari halaman belajar.

1. Soal muncul sebagai bilangan dalam kata, misalnya "dua puluh tiga", dan bisa dibacakan (suara bahasa Indonesia).
2. Pilih gambar **Balok, Permen, atau Stik** (pilihan disimpan bersama halaman belajar). **Seret** kelompok 10 (batang, toples, atau ikat) ke kotak **A Puluhan** dan benda satuan ke kotak **B Satuan**. Bisa juga dengan mengetuk batang atau balok. Ketuk balok di dalam kotak, atau seret keluar, untuk mengambilnya lagi. Batang yang dibawa ke kotak Satuan (atau sebaliknya) ditolak dengan pesan. Tiap kotak paling banyak 9, karena 10 balok harus menjadi 1 batang.
3. Isi **C puluhan** dan **D satuan**, lalu **E lambang bilangan**.
4. **Cek**: jika semua benar, muncul kembang api, bunyi "tada", dan kesimpulan dibacakan, lalu tombol **Soal berikutnya**. Jika ada yang salah, kolom itu berwarna merah, bergetar, HP ikut bergetar (jika didukung), terdengar bunyi salah, dan muncul daftar kode kolom yang belum tepat, misalnya "B permen satuan, E lambang bilangan". Kolom yang benar berwarna hijau.

Level: sampai 30, sampai 60, sampai 99 (bilangan 10 ke atas). Skor menghitung soal yang berhasil diselesaikan. Semua bunyi dibuat oleh browser (tetap jalan offline).

## Modul Jelajah Tata Surya

Diambil dari repo [AnfalBlank/educationmanggala](https://github.com/AnfalBlank/educationmanggala) (*Solar Explorer* karya Aji Prakoso, lisensi MIT; salinan lisensinya di `modul/tata-surya/LICENSE.txt`). Model 3D Matahari, 8 planet, Pluto, 12 bulan besar, sabuk asteroid, kartu data yang bisa dibacakan, dan mode pilot.

`modul/tata-surya/belajar.html` adalah file `index.html` hasil build repo tersebut, dengan perubahan kecil:

- Memakai manifest dan service worker pusat (`../../manifest.webmanifest`, `../../sw.js`), bukan miliknya sendiri.
- Bahasa Indonesia dipilih otomatis (layar pilih bahasa dilewati); murid tetap bisa ganti lewat tombol ID / EN.
- Tombol **‹** di kiri atas untuk kembali ke sampul modul.

Three.js dan gambar planet dimuat dari CDN jsdelivr, jadi **pembukaan pertama butuh internet**. Setelah itu disimpan oleh service worker dan modul bisa dipakai offline.

Untuk memperbarui dari repo aslinya: ambil `index.html` terbaru dari repo, simpan sebagai `modul/tata-surya/belajar.html`, lalu ulangi tiga perubahan di atas.

## Game di setiap modul (`game.html`)

Setiap modul punya game sendiri, dibuka dari tombol **🎮 Main Game** di sampul dan tautan "Main game" di halaman belajar. Semua game memakai pola yang sama dengan game Puluhan & Satuan: soal, seret-lepas atau ketuk, isian, tombol **Cek**. Benar: kembang api, bunyi, pujian dibacakan, skor bertambah. Salah: kolom yang belum tepat merah, bergetar, HP bergetar, bunyi salah, dan daftar kode kolomnya (A, B, C, ...). Level yang dipilih diingat. Bagian bersama ada di `assets/game-kit.js` dan `assets/game-kit.css`.

| Modul | Game | Kode kolom | Level |
|---|---|---|---|
| Kereta Bilangan | Masukkan 5 kartu ke gerbong sesuai urutan (terkecil atau terbesar dulu), lalu tulis bilangan terkecil dan terbesar. Tanpa simbol `<`/`>`. | A–E gerbong, F terkecil, G terbesar | 1–20 · 1–50 · 1–99 (level 3 banyak bilangan berpuluhan sama) |
| Bandingkan Bilangan | Dua bilangan ditulis dengan kata. Tulis lambangnya, lalu pasang kartu kalimat "lebih besar dari / lebih kecil dari / sama dengan". Tanpa simbol. | A kiri, B kanan, C kalimat | 1–20 · 1–50 · 1–99 |
| Tambang Bilangan | Soal kalimat ("8 tambah 5 sama dengan berapa?") diubah jadi kalimat matematika: isi bilangan, seret tanda + atau −, isi hasil. | A, B tanda, C, D hasil | tambah sampai 10 · kurang sampai 20 · campur sampai 20 |
| Tambang Huruf | Susun balok huruf menjadi suku kata atau kata bergambar, lalu isi banyak suku katanya. Ada tombol "Lihat tulisan" untuk perangkat tanpa suara. | A, B, ... per huruf, lalu banyak suku kata | suku kata · kata 2 suku · kata 3 suku |
| Jelajah Tata Surya | Susun planet dari yang terdekat dengan Matahari (planet digambar dengan CSS, jalan offline). Level 3 ditambah 2 pertanyaan (mis. planet terbesar). | A–H urutan, I–J pertanyaan | 4 planet dalam · 8 planet · 8 planet + 2 pertanyaan |
| Makhluk Hidup | Level 1: dengarkan teks, seret gambar ke kotak makhluk hidup / makhluk tak hidup. Level 2: lengkapi bacaan dengan kata (ada 2 kata pengecoh). Level 3: tulis kalimat dari gambar (ada kata bantu, tombol huruf besar, dan titik). | Level 1: A makhluk hidup, B makhluk tak hidup · Level 2: A–C tempat kosong · Level 3: A kapital, B titik, C kata, D paling sedikit 3 kata | Menyimak · Membaca · Menulis |
| Mengenal Bangun Datar | Level 1: seret 8 bangun (satu warna, ukuran dan putaran acak) ke kotaknya. Level 2: nama bangun, banyak sisi, banyak sudut. Level 3: hitung bangun dalam gambar (rumah, kereta, robot, …). | Level 1: A persegi, B persegi panjang, C segitiga, D lingkaran · Level 2: A nama, B sisi, C sudut · Level 3: A–D banyak tiap bangun | Kelompokkan · Sisi dan sudut · Gambar bangun |
| Mengenal Jam | Level 1: baca jam tepat (tulis jamnya, pilih jam digital). Level 2: atur jarum pendek dan panjang ke waktu yang diminta (jam tepat dan setengah). Level 3: seret 3 kalimat kegiatan ke jam yang cocok. | Level 1: A jam, B digital · Level 2: A jarum pendek, B jarum panjang · Level 3: A–C jam | Baca jam tepat · Atur jarum · Kegiatan |
| Anggota Tubuh & Pancaindra | Level 1: seret nama ke bagian tubuh bertanda pada gambar anak. Level 2: seret benda ke indra yang dipakai. Level 3: lengkapi kalimat ("Aku mendengar bunyi bel dengan …"); tombol "Dengarkan soal" membacakan satu kalimat yang belum diisi, kalimat berikutnya baru dibacakan setelah kalimat itu diisi. | Level 1: A–E bagian tubuh · Level 2: A mata, B telinga, C hidung, D lidah, E kulit · Level 3: A–C tempat kosong | Nama tubuh · Pancaindra · Kalimat |

## Modul Makhluk Hidup di Sekitarku

Bahasa Indonesia kelas 1, dengan tiga tab:

- **Menyimak**: teks "Makhluk Hidup di Sekitarku" dibacakan kalimat demi kalimat (teks disembunyikan dulu, tombol "Lihat teks"), 3 pertanyaan pilihan, 5 kartu ciri makhluk hidup (bernapas, makan dan minum, tumbuh, bergerak, berkembang biak), dan 12 kartu tebak "makhluk hidup atau makhluk tak hidup" dengan alasannya.
- **Membaca**: 4 bacaan pendek (Kucing Rina, Pohon Mangga, Ayam Pak Budi, Batu di Sungai). "Contoh membaca" membacakan dan menyorot kalimat; "Baca bersama" menyorot satu kalimat, murid membaca, lalu menekan "Kalimat berikutnya". Bacaan hanya memakai tanda titik dan koma (sesuai kelas 1); tanda baca diberi warna dan ada panduan intonasinya. Ketuk kata untuk mendengarnya.
- **Menulis**: gambar dan kata, isian kalimat, kata bantu, tombol "⇧ Huruf besar", ".", "⌫ Hapus kata". Diperiksa: kapital di awal, titik di akhir, memakai kata dari gambar, paling sedikit 3 kata.

Data teks, gambar, dan pemeriksa kalimat ada di `modul/makhluk-hidup/bersama.js`, dipakai halaman belajar dan game. Tanpa suara bahasa Indonesia, kalimat tetap disorot bergantian agar guru bisa membacakannya.

## Yang dibuang dari PRD dan alasannya

- **Login & manajemen akun admin (F-06, Bagian 2).** Aplikasi tidak menyimpan data murid apa pun, jadi login tidak melindungi apa-apa. Login juga bertabrakan dengan syarat offline (Bagian 10, baris "Konsistensi") dan menambah server, database, serta panel admin hanya untuk 3 pengguna. Tanpa login, murid langsung bisa belajar dan aplikasi cukup di-hosting sebagai file statis.
- **Data, laporan, ekspor, migrasi (Bagian 5).** Tidak ada data yang dikelola.
- **Notifikasi, transaksi/pembayaran, pembatalan, riwayat perubahan (Bagian 10).** Pertanyaan template yang tidak relevan untuk aplikasi ini.
- **Mode latihan/kuis.** Tetap di luar lingkup sesuai Bagian 3 dan 9.

Jika nanti client tetap butuh login (misalnya untuk mencatat progres murid), itu diperlakukan sebagai *change request*.

## Struktur file

```
index.html                         Portofolio Sulis (template Scrawl, 8B)
bahan-ajar.html                    Rak bahan ajar: daftar modul
assets/modul.css                   Gaya rak bahan ajar & sampul
assets/portofolio/                 Screenshot modul untuk portofolio
CREDITS.md, LICENSE-8B.txt         Kredit template, font, dan modul
sw.js                              Service worker pusat (offline semua modul)
manifest.webmanifest               Data PWA (nama, ikon, warna)
assets/ikon/                       Favicon (foto Sulis, bulat) dan ikon aplikasi 180/192/512 px

modul/puluhan-satuan/index.html    Sampul modul
modul/puluhan-satuan/belajar.html  Isi modul
modul/puluhan-satuan/style.css     Tampilan isi modul
modul/puluhan-satuan/app.js        Validasi, ilustrasi, animasi, suara

modul/bandingkan-bilangan/index.html   Sampul modul
modul/bandingkan-bilangan/belajar.html Isi modul (dua kartu bilangan)
modul/bandingkan-bilangan/style.css    Tampilan
modul/bandingkan-bilangan/app.js       Soal acak, kalimat, kartu, suara

modul/tambang-bilangan/index.html   Sampul modul
modul/tambang-bilangan/belajar.html Isi modul (tambang balok piksel)
modul/tambang-bilangan/style.css    Tampilan & tekstur piksel
modul/tambang-bilangan/app.js       Soal, gali, permata, level, suara

modul/tambang-huruf/index.html      Sampul modul
modul/tambang-huruf/belajar.html    Isi modul (huruf, suku kata, kata, tebak bunyi)
modul/tambang-huruf/style.css       Tampilan & tekstur piksel
modul/tambang-huruf/app.js          Data huruf & kata, suara berurutan, permainan

modul/urutkan-bilangan/index.html   Sampul modul
modul/urutkan-bilangan/belajar.html Isi modul (kereta bilangan)
modul/urutkan-bilangan/style.css    Tampilan
modul/urutkan-bilangan/app.js       Acak, ketuk/seret, periksa, animasi, suara

modul/makhluk-hidup/index.html     Sampul modul
modul/makhluk-hidup/belajar.html   Isi modul (menyimak, membaca, menulis)
modul/makhluk-hidup/bersama.js     Teks, gambar, pemeriksa kalimat
modul/makhluk-hidup/app.js         Halaman belajar
modul/makhluk-hidup/game.*         Game 3 level

modul/bangun-datar/                Bangun datar: sampul, belajar (Kenali, Di sekitarku, Susun), game, bersama.js
modul/mengenal-jam/                Mengenal jam: sampul, belajar (jam besar, cerita hari Rina), game, bersama.js
modul/anggota-tubuh/               Anggota tubuh & pancaindra: sampul, belajar (tubuh, pancaindra, merawat), game, bersama.js

modul/tata-surya/index.html        Sampul modul
modul/tata-surya/belajar.html      Isi modul (simulasi 3D, satu file)
modul/tata-surya/icons/            Ikon modul
modul/tata-surya/LICENSE.txt       Lisensi MIT Solar Explorer
```

Tidak perlu build, framework, atau database.

### Menambah modul baru

1. Buat folder `modul/<nama-modul>/` berisi `index.html` (sampul, salin dari modul lain) dan `belajar.html` (isi).
2. Tambahkan kartunya di `bahan-ajar.html`, dan bila perlu barisnya di daftar isi portofolio (`index.html`, bagian `#drops`).
3. Tambahkan file-filenya ke daftar `FILES` di `sw.js` dan naikkan `VERSI`.

## Menjalankan di komputer

```bash
python -m http.server 8765
```

Lalu buka http://localhost:8765. (Membuka `index.html` langsung dari folder juga jalan, tetapi fitur offline hanya aktif lewat server.)

## Deploy ke hosting client

1. Upload semua file di atas ke folder publik hosting (misalnya `public_html`).
2. Pastikan domain memakai **HTTPS**. Fitur offline tidak aktif tanpa HTTPS.
3. Halaman selalu diambil terbaru saat online. Jika mengubah file CSS/JS atau gambar, naikkan `VERSI` di `sw.js` (misalnya `v14` → `v15`) agar perangkat murid ikut memperbaruinya.
