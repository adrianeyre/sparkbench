<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VEML7700** adalah sensor cahaya yang mengukur dalam lux, dari cahaya redup di ruangan gelap (sekitar 0,004 lx per hitungan) sampai sinar matahari terik (sekitar 120 000 lx). Fotodiodanya punya filter yang menyerupai mata manusia, dan kanal putih kedua melihat semua cahaya tampak.

Papannya punya lima pin: VIN, 3Vo, GND, SCL, dan SDA. Regulatornya membuatnya bisa bekerja dari 3,3 V atau 5 V, dan 3Vo adalah keluaran regulator itu. Ia selalu menjawab di alamat I2C 0x10. Papan memilih penguatan dan waktu integrasi: waktu yang lebih lama dan penguatan yang lebih tinggi bisa melihat cahaya yang lebih redup.

Cocok untuk pengukur cahaya, lampu tanaman, dan layar yang mengikuti kecerahan ruangan.
