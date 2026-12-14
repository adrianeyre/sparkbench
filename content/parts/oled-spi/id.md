<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Layar OLED** ini adalah layar 0,96 inci, 128 kali 64, tetapi berbicara lewat SPI, bukan I2C. SPI lebih cepat, jadi animasinya mulus.

Ia punya tujuh pin. D0 adalah clock (SCK) dan D1 adalah data masuk (MOSI). CS memilih layar, DC memberi tahu apakah satu byte adalah perintah atau gambar, dan RES memulai ulang.

Dipakai untuk grafik dan animasi yang cepat.
