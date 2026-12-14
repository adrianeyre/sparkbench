<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**DS18B20** adalah chip termometer digital, di sini dibungkus tabung baja nirkarat pada kabel kedap air sehingga bisa dicelup ke air, tanah, atau freezer. Ia membaca dari −55 sampai 125 °C, dengan ketelitian ±0,5 °C, dalam langkah 0,5 °C sampai 0,0625 °C tergantung resolusi yang kamu pilih.

Ia berbicara lewat bus **1-Wire**: satu kabel data, **DQ** (kuning), ditambah **VDD** (merah) dan **GND** (hitam). Papan memulai setiap pesan dengan pulsa reset, dan setiap probe punya kode ROM 64 bit sendiri, jadi banyak probe bisa berbagi satu pin. DQ butuh resistor pull-up **4,7 kΩ** ke suplai: probe dan papan hanya menarik jalur ke rendah.

Pembacaan penuh 12 bit butuh 750 ms. Kalau kamu membaca sebelum meminta konversi, kamu mendapat 85 °C, nilai saat ia baru menyala.
