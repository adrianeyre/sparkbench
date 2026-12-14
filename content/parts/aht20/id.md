<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**AHT20** adalah sensor suhu dan kelembapan murah. Ia membaca suhu dengan ketelitian sekitar ±0,3 °C dan kelembapan sekitar ±2 %, lebih dari cukup untuk ruangan, lemari, atau pot tanaman.

Ia punya empat pin: VIN, GND, SCL, dan SDA. Ia bekerja dari 2,2 V sampai 5,5 V dan selalu menjawab di alamat I2C 0x38, jadi hanya satu yang bisa ada di satu bus. Papan memintanya mengukur, menunggu sekitar 80 ms selagi bendera sibuk menyala, lalu membaca suhu dan kelembapan sekaligus.

Ia menggantikan AHT10 yang lebih lama, dan pustaka untuk yang satu biasanya bisa dipakai untuk yang lain.
