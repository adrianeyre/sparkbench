<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**SHT31** mengukur suhu dan kelembapan, dan merupakan salah satu sensor murah yang lebih akurat: sekitar ±0,3 °C dan ±2 % kelembapan. Ia mengirim setiap pembacaan dengan checksum, jadi papan bisa tahu kalau pesan teracak di jalan.

Ia ada di papan biru kecil dengan VIN, GND, SCL, SDA, AD, dan AL. Regulator membuatnya bisa bekerja dari 3,3 V atau 5 V. Ia berbicara I2C di 0x44, atau 0x45 kalau kamu ikat AD ke tinggi, jadi dua bisa berbagi satu bus. AL adalah keluaran peringatan yang batasnya bisa diatur oleh papan.

Di dalamnya ada pemanas kecil. Nyalakan dan pembacaan naik beberapa derajat: ia ada untuk mengeringkan sensor setelah berada di udara yang sangat lembap.
