<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AS7341** adalah sensor warna spektral. Bukan hanya merah, hijau, dan biru, ia membagi cahaya menjadi delapan pita warna sempit, dari ungu (415 nm) sampai merah tua (680 nm), dan juga mengukur cahaya bening serta inframerah dekat: total sebelas kanal. Ia membaca warna benda di depannya.

Papannya punya tujuh pin: VIN, 3Vo, GND, SCL, SDA, INT, dan GPIO. Regulatornya membuatnya bisa bekerja dari 3,3 V atau 5 V, dan ia menjawab di alamat I2C 0x39. Chip ini punya enam pengubah, jadi papan membaca F1 sampai F4 dulu, lalu F5 sampai F8, dengan menukarnya di dalam chip.

Cocok untuk mencocokkan warna, memeriksa lampu tanaman, dan spektrometer sederhana.
