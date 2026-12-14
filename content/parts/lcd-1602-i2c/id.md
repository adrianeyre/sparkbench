<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LCD 1602** ini punya papan kecil di punggungnya yang disebut backpack I2C. Backpack mengubah dua kabel I2C, SDA dan SCL, menjadi 16 kabel yang dibutuhkan layar. Jadi layar hanya memakai empat pin: daya, ground, SDA, dan SCL.

Backpack menjawab di alamat 0x27 atau 0x3F. Ia punya knob biru untuk kontras, dan jumper yang harus terpasang agar lampu latar menyala.

Dipakai untuk teks saat papan hanya punya sedikit pin cadangan.
