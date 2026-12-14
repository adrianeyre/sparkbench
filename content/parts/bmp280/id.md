<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**BMP280** mengukur tekanan udara dan suhu. Tekanan udara adalah berat udara di atasmu: sekitar 1013 hPa di permukaan laut, dan makin kecil kalau kamu naik. Jadi papan yang tahu tekanannya bisa menghitung ketinggiannya, kira-kira 1 m untuk setiap 0,12 hPa. Tekanan juga turun sebelum cuaca buruk, itulah sebabnya barometer bisa meramal hujan.

Ia ada di papan ungu kecil dengan enam pin: VCC, GND, SCL, SDA, CSB, dan SDO. Tidak ada regulator, jadi ia hanya bekerja pada 3,3 V: 5 V di VCC merusaknya. Dengan CSB dibiarkan, ia berbicara I2C, di alamat 0x76, atau 0x77 kalau SDO kamu ikat ke tinggi. Tarik CSB ke rendah dan ia pindah ke SPI sampai kamu mematikannya: SCL menjadi clock, SDA data masuk, dan SDO data keluar.

Chip menyimpan angka kalibrasinya sendiri. Pustaka membacanya sekali dan memakainya untuk mengubah setiap pembacaan mentah menjadi derajat dan pascal.
