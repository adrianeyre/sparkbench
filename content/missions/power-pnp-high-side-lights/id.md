## title

Lampu sisi atas dengan PNP daya

## summary

Transistor PNP daya menyalakan beban dari sisi +. Pakai satu untuk menyalakan dua LED sekaligus.

## complete

Lampumu bekerja. Basis ditahan tinggi, jadi lampu mulai dalam keadaan mati. Tombol menarik basis ke bawah, dan transistor PNP daya membiarkan arus mengalir dari + ke kedua LED. TIP32C, TIP42C, atau BD140 semuanya bisa melakukan pekerjaan ini.

## step:add-pnp

Tambahkan **transistor PNP daya**. **TIP32C** adalah awal yang bagus. **TIP42C** atau **BD140** juga bisa. Emiternya (E) ke kabel merah. Basisnya (B) di antara kedua resistor 4,7 kΩ. Kolektornya (C) di tempat kedua resistor 470 Ω bertemu. Tekan **Jalankan**. LED tetap mati.

## step:add-button

Tambahkan **tombol tekan** dari resistor 4,7 kΩ bawah ke kabel hitam. Tekan **Jalankan** dan tahan dengan **Tekan dan tahan**. Kedua LED menyala.

## hint:needs-pnp

Seret transistor PNP daya dari laci **Komponen**. TIP32C adalah pilihan yang bagus.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:emitter-not-to-plus

Emiter (E) PNP ke +. Taruh di kolom kabel merah.

## hint:base-not-to-divider

Basis (B) harus satu kolom dengan titik di antara kedua resistor 4,7 kΩ.

## hint:collector-not-to-leds

Kolektor (C) harus satu kolom dengan resistor 470 Ω milik LED.

## hint:led-on-too-soon

LED menyala sebelum tombol ditekan. Periksa kakinya: emiter ke +, basis ke resistor.

## hint:needs-button

Seret tombol tekan dari laci **Komponen**.

## hint:led-current

Arus LED belum tepat.

## hint:led-off

LED mati. Tahan tombol dengan **Tekan dan tahan**.

## deeper:complementary

NPN daya dan PNP daya adalah **pasangan komplementer**: TIP31C dan TIP32C, TIP41C dan TIP42C, BD139 dan BD140. Yang satu menyalakan di sisi − dan yang lain di sisi +. Pasangkan keduanya dan sebuah rangkaian bisa mendorong arus keluar dan menariknya kembali.
