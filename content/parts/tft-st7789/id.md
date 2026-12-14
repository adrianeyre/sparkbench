<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Layar TFT** menampilkan warna penuh. Yang ini berukuran 1,3 inci, persegi, dengan 240 kali 240 piksel pada panel IPS, jadi tampak tajam dari sudut mana pun.

Ia berbicara lewat SPI di SCL (clock) dan SDA (data). DC memberi tahu apakah itu perintah atau data, dan RES memulainya ulang. Modul ini **tidak punya pin CS**, jadi ia selalu mendengarkan: ia tidak bisa berbagi kabel SPI dengan perangkat lain. BLK mematikan lampu latar saat ditarik rendah; jika dibiarkan terbuka, lampu latar tetap menyala.

Setiap piksel adalah warna RGB565 16 bit. Panel IPS butuh perintah "invert" untuk menampilkan warna yang benar, dan library mengirimkannya untukmu.

Layar ini dipakai untuk pengukur yang terang, muka jam, dan gambar.
