<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Layar TFT bundar** menampilkan warna penuh dalam lingkaran berdiameter 1,28 inci. Memorinya tetap menyimpan gambar persegi 240 kali 240 piksel, tetapi hanya lingkaran di tengahnya yang terlihat: apa pun yang kamu gambar di sudut-sudutnya jatuh di luar kaca.

Ia berbicara lewat SPI di SCL (clock) dan SDA (data). CS memilihnya, DC memberi tahu apakah itu perintah atau data, dan RST memulainya ulang. BL mematikan lampu latar saat ditarik rendah.

Gambar benda-benda bundar dengan pusat di piksel (120, 120): dial, pengukur, dan jarum jam sangat pas di layar ini.

Layar ini dipakai untuk dial, pengukur, dan muka jam tangan pintar.
