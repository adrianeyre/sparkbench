<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BH1750** adalah alat pengukur cahaya dalam satu chip. Ia mengukur seberapa terang cahaya dalam lux, dari 1 lux di ruangan gelap sampai 65535 lux di bawah matahari terik, lalu mengirim angkanya ke papan lewat I2C. Dalam mode resolusi tinggi ia membaca dengan langkah 1 lux (atau 0,5 lux pada mode yang lebih halus); mode resolusi rendah yang lebih cepat membaca dengan langkah 4 lux.

Ia terpasang di papan kecil berwarna biru dengan header lima pin: VCC, GND, SCL, SDA, dan ADDR. Sensor hitam mungilnya ada di dekat tepi yang jauh. Biarkan ADDR terbuka atau rendah dan ia menjawab di alamat 0x23; hubungkan ADDR ke tinggi dan ia menjawab di 0x5C, jadi dua sensor bisa berbagi satu bus.

Cocok untuk lampu otomatis, layar yang meredup saat gelap, dan pencatat tanaman atau cuaca yang butuh lux sungguhan, bukan sekadar "terang" atau "gelap".
