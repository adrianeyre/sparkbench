<!-- Mission 113. Words only: the circuit and checks are in spin-on-the-spot.json. -->

## title

Berputar di tempat

## summary

Putar satu roda maju dan roda lainnya mundur, maka robot berputar di tempatnya.

## complete

Robotmu berputar di tempat. Rodanya berputar dengan kecepatan sama tetapi ke arah berlawanan, jadi bagian tengahnya tetap diam. Begitulah robot dengan dua roda penggerak berbelok tanpa berpindah tempat.

## step:join-enables

Driver motor hanya bekerja kalau pin **enable**-nya HIGH. Papan membuat pin 5 dan 6 miliknya HIGH. Tambahkan dua Kabel: satu dari pin 5 papan ke pin 1 driver, dan satu dari pin 6 ke pin 9 driver.

## step:spin

Buka **Arena** dan tekan **Jalankan**. Roda kiri berputar mundur dan roda kanan maju. Lihat robot berputar paling sedikit satu putaran penuh, tanpa berpindah tempat.

## tip:spin

Pilih **Arena** di atas Meja Kerja, lalu tekan **Jalankan**. Kalau kamu menjalankan di Meja Kerja, robot tetap diangkat dan tidak bisa melaju. Kalau itu terjadi, tekan **Reset** dan jalankan lagi di Arena.

## hint:left-enable-missing

Sambungkan pin 5 papan ke pin 1 driver, di tempat yang ditunjukkan petunjuk transparan.

## hint:right-enable-missing

Sambungkan pin 6 papan ke pin 9 driver, di tempat yang ditunjukkan petunjuk transparan.

## hint:not-spinning

Robot belum berputar satu putaran penuh. Pastikan kamu menjalankannya di Arena, dan kedua Kabel enable sudah terpasang.

## hint:wandered-off

Robot malah berpindah tempat, bukannya berputar di tempat. Kedua roda harus berputar dengan kecepatan sama, ke arah berlawanan.

## deeper:turn-radius

Kalau kedua roda bergerak ke arah yang sama dengan kecepatan berbeda, robot melaju membentuk lengkungan. Makin besar bedanya, makin tajam lengkungannya. Kalau kecepatannya sama tetapi berlawanan arah, lengkungan itu mengecil jadi satu titik: tengah poros roda. Itulah berputar di tempat.
