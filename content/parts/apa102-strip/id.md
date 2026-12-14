<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Strip LED APA102** adalah deretan LED berwarna, masing-masing dengan chip mungilnya sendiri. Berbeda dengan strip jenis WS2812B, ia punya dua kabel masukan: **CI**, clock, dan **DI**, data. Itu membuatnya SPI: setiap bit dibaca saat clock berdetak, jadi waktunya tidak harus tepat dan LED bisa diperbarui dengan sangat cepat.

Satu frame dimulai dengan 32 bit nol. Lalu setiap LED mengambil 32 bit: kecerahan dari 0 sampai 31, lalu biru, hijau, dan merah. LED pertama menyimpan frame pertama dan meneruskan sisanya.

Strip yang panjang menarik banyak arus, jadi beri catu daya 5 V sendiri dan sambungkan ground-nya ke ground papan.

Strip ini dipakai untuk efek cahaya yang cepat dan layar persistence-of-vision.
