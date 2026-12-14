<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Cincin LED RGB** ini punya 12 LED berwarna dalam lingkaran. Setiap LED punya chip mungil di dalamnya (gaya WS2812B), jadi kamu bisa mengatur setiap LED ke warnanya sendiri.

Papan mengirim semua warna lewat satu kabel data ke DIN. Setiap LED menyimpan warnanya sendiri dan meneruskan sisanya lewat DOUT, jadi cincin dan strip bisa dirantai.

Setiap LED menarik sampai 60 mA pada putih penuh. Resistor kecil (300 sampai 500 Ω) pada kabel data dan kapasitor besar pada daya membantunya bekerja dengan andal. Ia bekerja pada 5 V.
