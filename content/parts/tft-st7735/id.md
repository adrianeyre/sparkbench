<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Layar TFT** menampilkan warna penuh. Yang ini berukuran 1,8 inci, dengan 128 kali 160 piksel.

Ia berbicara lewat SPI. CS memilihnya, A0 (juga disebut DC) menyatakan perintah atau data, dan RESET memulai ulang. Pin LED menyalakan lampu latar; tanpanya layar tetap gelap.

Setiap piksel adalah warna 16 bit bernama RGB565: 5 bit merah, 6 hijau, dan 5 biru. Beberapa panel menukar merah dan biru, itulah sebabnya pustaka menanyakan warna tab apa yang dimiliki layarmu.

Dipakai untuk ikon berwarna, alat ukur, dan gambar kecil.
