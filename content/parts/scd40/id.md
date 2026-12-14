<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SCD40** adalah sensor CO₂ mungil yang mengukur karbon dioksida sungguhan dengan suara: kilatan cahaya menghangatkan CO₂ di ruangnya dan mikrofon mungil mendengarnya (pengukuran fotoakustik). Ia juga mengukur suhu dan kelembapan, dan membaca 400 sampai 2000 ppm.

Ia terpasang di papan kecil dengan VIN, GND, SCL, dan SDA dan berbicara I2C di alamat 0x62, setiap word diikuti byte checksum. Mulai pengukuran berkala dan ia memberi bacaan baru setiap 5 detik; tanyakan apakah datanya sudah siap sebelum membacanya.

Cocok untuk pemantau CO₂ kecil untuk kamar tidur dan ruang kelas.
