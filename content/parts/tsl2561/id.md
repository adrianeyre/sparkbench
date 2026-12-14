<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TSL2561** adalah sensor cahaya yang mengukur dalam lux, satuan untuk seberapa terang cahaya terlihat oleh manusia. Di dalamnya ada dua fotodioda: satu melihat cahaya tampak dan inframerah, yang lain hanya inframerah. Mengurangi yang satu dengan yang lain menyisakan cahaya yang dilihat mata, jadi ia membaca dengan benar di bawah sinar matahari, bohlam, maupun LED.

Papan kecilnya punya enam pin: VCC, GND, SCL, SDA, ADDR, dan INT. Ia tidak punya regulator, jadi ia butuh **3,3 V**: 5 V merusaknya. ADDR memilih alamat I2C-nya: disambung ke GND menjadi 0x29, dibiarkan terbuka menjadi 0x39, dan disambung ke VCC menjadi 0x49, jadi sampai tiga sensor bisa berbagi satu bus. INT menjadi rendah saat cahaya keluar dari rentang yang diatur papan.

Cocok untuk pengukur cahaya, lampu yang menyala saat senja, dan layar yang meredup saat gelap.
