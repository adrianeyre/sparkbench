<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Layar OLED** ini berukuran 1,3 inci, sedikit lebih besar daripada yang biasa 0,96 inci. Ia punya 128 kali 64 piksel dan berbicara lewat I2C.

Chip-nya SH1106, bukan SSD1306. SH1106 punya 132 kolom memori dan menampilkan kolom 2 sampai 129. Kalau kamu memakai driver untuk SSD1306, gambar bergeser dua piksel dan menyisakan garis di tepi. Pakailah driver SH1106.

Dipakai untuk teks dan ikon yang lebih besar.
