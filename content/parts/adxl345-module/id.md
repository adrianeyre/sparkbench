<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL345** adalah akselerometer tiga sumbu. Ia merasakan arah tarikan gravitasi, jadi papan bisa tahu seberapa miring dirinya, dan ia bisa mendeteksi ketukan atau ketukan ganda sendiri lalu mengaktifkan pin interupsi.

Ia ada di papan kecil dengan delapan pin: GND, VCC, CS, INT1, INT2, SDO, SDA, dan SCL. Dengan CS tinggi (modul menariknya naik), ia berbicara I2C: SDO rendah atau terbuka menjawab di alamat 0x53, SDO tinggi di 0x1D. Tarik CS ke rendah dan ia berbicara SPI, dengan SDA sebagai data masuk, SDO sebagai data keluar, dan SCL sebagai clock.

Rentangnya ±2 g, ±4 g, ±8 g, atau ±16 g, dan pada mode resolusi penuh setiap langkah sekitar 4 mg. Cocok untuk alarm kemiringan, kontrol ketukan, waterpas, dan pendeteksi jatuh.
