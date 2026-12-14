<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Layar OLED** ini berupa strip tipis, lebar 128 piksel dan tinggi 32. Piksel OLED menghasilkan cahayanya sendiri, jadi tidak ada lampu latar.

Ia berbicara lewat I2C, pada dua kabel SDA dan SCL, di alamat 0x3C. Ia memakai chip yang sama dengan OLED yang lebih besar, SSD1306, jadi kode yang sama bisa menggambar di atasnya.

Dipakai untuk baris status tipis pada rangkaian kecil.
