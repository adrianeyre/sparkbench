## title

Pelangi di cincin 16 LED

## summary

Ubah cincin 16 LED yang bisa dialamati menjadi pelangi yang berputar. Satu kabel data menentukan warna setiap LED.

## complete

Pelangi berputar. Setiap LED meneruskan data ke LED berikutnya, jadi satu kabel menjangkau keenam belasnya. Komponen LED yang bisa dialamati apa pun bekerja sama: hanya jumlah LED yang berubah.

## step:add-ring

Catu daya USB mengalirkan 5 V ke rel merah, dan papan mengambil dayanya dari sana. Papan punya Program **C** yang membuat pelangi. Pilih papan untuk membacanya.

Pasang **cincin LED RGB (16 LED)**, dengan **resistor 330 Ω** dari **D6** ke **DIN**-nya. Pasang **kapasitor 1000 µF** melintang di antara rel. Sambungkan **VCC** cincin ke **+** dan **GND** ke **−**.

## step:run-it

Tekan **Jalankan**. Keenam belas LED menyala, dalam semua warna pelangi, dan warnanya berputar mengelilingi cincin.

## tip:run-it

Tekan **Jalankan** dan perhatikan cincinnya.

## hint:needs-ring

Seret **cincin LED RGB (16 LED)** dari laci **Komponen**.

## hint:ring-not-powered

Cincin butuh **VCC** di rel **+** merah dan **GND** di rel **−** biru.

## hint:needs-capacitor

Pasang **kapasitor 1000 µF** melintang di antara rel: **+** ke **+**, **−** ke **−**.

## hint:ring-dark

Cincin tetap gelap. Periksa bahwa **resistor 330 Ω** berjalan dari **D6** ke **DIN**, bukan ke **DOUT**. Lalu tekan **Jalankan**.

## deeper:hue

Program memilih warna untuk setiap LED berdasarkan rona (hue)-nya, angka dari 0 sampai 255 yang mengelilingi roda warna. LED 0 mendapat angka awal dan setiap LED berikutnya mendapat 16 lebih banyak. Setiap putaran, angka awal bergeser sedikit, dan pelangi pun berputar.
