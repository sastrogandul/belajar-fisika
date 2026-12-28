# Belajar Fisika

Ruang belajar interaktif Pendidikan Fisika UPGRIS. Pilih praktikum, ubah kondisi awal, lalu bandingkan gerak benda dengan grafiknya.

- [Beranda dan materi](https://sastrogandul.github.io/belajar-fisika/)
- [Ayunan Sederhana](https://sastrogandul.github.io/belajar-fisika/ayunan.html)
- [Pegas Berayun](https://sastrogandul.github.io/belajar-fisika/pegas-berayun.html)

## Menjalankan di komputer

Jalankan perintah berikut dari folder proyek, lalu buka [beranda lokal](http://127.0.0.1:4173/). Jika port 4173 sudah dipakai, ganti dengan nomor lain pada perintah dan alamat di peramban.

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Situs statis ini tidak memerlukan instalasi paket. Gunakan HTTP atau HTTPS agar Web Worker untuk pelatihan PINN dapat berjalan. Semua perhitungan dilakukan di peramban.

## Ayunan Sederhana

Slider: panjang 0,5–1,5 m (langkah 0,01 m), sudut awal 0–90° (langkah 1°). Model massa titik, tali ideal tanpa massa, gravitasi 9,81 m/s², tanpa redaman, dan kecepatan awal nol. Periode memakai integral eliptik lengkap melalui AGM; lintasan dihitung dengan RK4 pada sekurangnya 300 langkah per sekon. Animasi dan grafik memakai lintasan yang sama selama dua periode, kemudian berulang. ω adalah kecepatan sudut dalam rad/s; θ ditampilkan dalam derajat. Pada 0° bandul tetap diam dan T/f diberi keterangan sebagai nilai batas osilasi kecil.

Animasi dimulai dalam keadaan diam. Play memulai/melanjutkan, Pause menghentikan sementara dan tidak menghitung waktu jeda, Stop mengembalikan panjang 1 m, sudut 30°, waktu nol, serta animasi/grafik ke kondisi awal. T/f tetap tersembunyi selama percobaan dan baru ditampilkan saat Stop setelah minimal 10 detik waktu simulasi aktif. Hasil terakhir mencantumkan parameter percobaan sebelum reset. Percobaan kurang dari 10 detik atau sudut 0° tidak menghasilkan T/f. Mengubah slider atau memulai percobaan baru menghapus hasil terakhir. Pengubahan slider menghitung ulang lintasan dan mengembalikan simulasi ke keadaan diam dengan waktu nol.

Verifikasi: 15 kombinasi panjang/sudut, keseimbangan nol, lintasan seperempat/dua periode, konservasi energi, periode 90° (L=1 m: 2,367841948 s), dan skala akar panjang. Referensi: https://courses.physics.ucsd.edu/2014/Fall/physics200a/LECTURES/CH01.pdf, bagian Pendulum.

## Pegas Berayun — pembaruan kuasiperiodik dan KaTeX

Buka `pegas-berayun.html` melalui server lokal atau GitHub Pages. KaTeX disertakan secara lokal dengan [lisensi MIT](KATEX-LICENSE.txt). Font WOFF2 untuk persamaan disematkan dalam `katex.min.css`.

Konstanta bersama berasal dari `spring-model.js`: m=1 kg, k=16 N/m,
l0=1 m, g=9.81 m/s². Kedua solver numerik dan PINN memakai konstanta yang
sama. Titik setimbang x=0.613125 m; rasio frekuensi linear sekitar 1.622.

Preset (theta0 derajat, r0 meter, omega0 rad/s, v0 m/s):
- Kuasiperiodik A: [12, 1.68, 0, 0].
- Kuasiperiodik B: [8, 1.58, 0.1, 0.15].
- Pembanding radial periodik: [0, 1.68, 0, 0].

Durasi simulasi awal 30 s, pilihan sampai 60 s. Preset mengisi empat slider
serta durasi 30 s; edit slider menandai kondisi sendiri, reset waktu, dan
membatalkan/menghapus hasil PINN lama. Reset waktu saja mempertahankan input.
PINN berdurasi awal 2 s, tetap dua hidden layer dengan aktivasi sigmoid/tanh/sin/ReLU/
softplus/swish, 8/16/32 neuron per layer, maksimum 2000 epoch. WebWorker menjaga
UI responsif; derivatif waktu beda hingga pusat dan backprop bobot analitik.
ReLU tidak mulus: keterbatasan residualnya dijelaskan di UI. PINN dilatih
melalui residual orde satu, bukan terhadap data RK4.

Verifikasi kedua preset selama 1200 s pada dt1/300: drift energi absolut
<3e-9J; finite-time separation indicator menurun menjadi sekitar0.003s^-1.
Ini bukti numerik terbatas yang konsisten dengan gerak reguler/kuasiperiodik,
bukan pembuktian matematis atau klasifikasi semua kondisi awal. Durasi 60 s
pada integrator UI dt1/600 juga diuji konservasi energinya. Keenam aktivasi
lolos cek turunan, gradien loss, kondisi awal tepat, dan penurunan loss.

Berkas: spring-model.js (RK4/konstanta); spring.js + spring.css (UI/plots);
spring-pinn-core.js + spring-pinn-worker.js (PINN); spring-math.js (KaTeX).

Font Inter disertakan dengan [lisensi SIL Open Font](FONT-LICENSE.txt).
