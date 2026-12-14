## title

Bar yang mengikuti tombol

## summary

Strip 8 LED yang dapat dialamati membentuk grafik batang. Makin jauh kamu memutar tombol, makin banyak LED yang menyala.

## complete

Bar mengikuti tombol. Strip itu adalah rantai panjang LED pada satu kabel data. Strip yang lebih panjang bekerja dengan cara yang sama, tetapi butuh arus yang jauh lebih besar dari catu daya.

## step:add-strip

Catu daya USB memberi 5 V ke rel merah, dan sebuah tombol sudah tersambung ke **A0**. Papan ini punya Program **C** yang menyalakan bar. Pilih papan untuk membacanya.

Tambahkan **strip LED RGB**, dengan **resistor 330 Ω** dari **D6** ke **DIN**-nya. Tambahkan **kapasitor 1000 µF** di antara kedua rel. Sambungkan **VCC** strip ke **+** dan **GND** ke **−**.

## step:turn-it

Tekan **Jalankan**. Dengan tombol di tengah, sekitar separuh LED menyala sebagai bar hijau. Putar tombol naik dan turun: bar bertambah dan berkurang.

## tip:turn-it

Tekan **Jalankan**, lalu putar tombolnya.

## hint:needs-strip

Seret **strip LED RGB** dari laci **Komponen**.

## hint:strip-not-powered

Strip butuh **VCC** pada rel **+** merah dan **GND** pada rel **−** biru.

## hint:needs-capacitor

Tambahkan **kapasitor 1000 µF** di antara kedua rel: **+** ke **+**, **−** ke **−**.

## hint:strip-dark

Terlalu sedikit LED yang menyala. Periksa apakah pin tengah tombol menuju **A0**. Periksa apakah **resistor 330 Ω** berjalan dari **D6** ke **DIN**, bukan ke **DOUT**.

## deeper:current

Setiap LED bisa mengambil sekitar 60 mA pada putih penuh. Delapan LED bisa mengambil hampir setengah ampere, dan strip 60 LED bisa mengambil 3,6 A. Program menetapkan kecerahan rendah, dan strip panjang butuh catu daya sendiri, bukan dari papan.
