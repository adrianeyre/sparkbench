<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**PAJ7620** adalah sensor gerakan tangan. LED inframerah menyinari tanganmu dan kamera mungil dengan prosesornya sendiri mengamatinya, dari jarak sekitar 5 sampai 15 cm. Ia mengenali sembilan gerakan: atas, bawah, kiri, kanan, mendekat, menjauh, lingkaran searah jarum jam, lingkaran berlawanan arah jarum jam, dan lambaian.

Papannya punya lima pin: VCC, GND, SCL, SDA, dan INT. Regulatornya membuatnya bisa bekerja dari 3,3 V atau 5 V. Ia menjawab di alamat I2C 0x73, dan INT menjadi rendah setiap kali ia melihat sebuah gerakan, jadi papan bisa menanyakan gerakan yang mana.

Cocok untuk saklar tanpa sentuh, lampu, dan pemutar musik yang kamu kendalikan dengan lambaian tangan.
