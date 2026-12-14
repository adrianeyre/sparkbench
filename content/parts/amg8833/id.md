<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AMG8833** (Grid-EYE) adalah kamera termal dengan 64 piksel: kisi 8 × 8 termometer inframerah di balik lensa mungil. Ia melihat panas orang, hewan peliharaan, cangkir, dan radiator dari 0 sampai 80 °C, sepuluh gambar per detik, bahkan dalam gelap.

Ia terpasang di papan dengan VIN, GND, SCL, dan SDA, ditambah INT (alarm saat sebuah piksel melewati batas yang diatur) dan AD0. Dengan AD0 tinggi (seperti bawaan papan) ia menjawab di alamat I2C 0x69; sambungkan AD0 ke ground untuk 0x68. Setiap piksel dibaca dalam seperempat derajat; termistor milik chip memberi suhu papan.

Cocok untuk gambar panas di layar kecil, penghitung orang, dan mencari benda yang hangat.
