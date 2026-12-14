<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADXL335** adalah akselerometer tiga sumbu dengan keluaran analog. Masing-masing X, Y, dan Z berupa tegangan: **1,65 V** saat tidak ada tarikan di sepanjang sumbu itu, dan **0,33 V lebih untuk setiap g** (sampai ±3 g). Saat diletakkan datar, Z merasakan gravitasi (1 g, jadi sekitar 1,98 V) dan X serta Y terbaca 1,65 V.

Papan GY-61 punya lima pin: VCC, X, Y, Z, dan GND. Regulatornya membuatnya bisa bekerja dari 3 V sampai 5 V. Papan membaca setiap sumbu dengan `analogRead`, jadi tidak perlu library. Setiap keluaran punya hambatan 32 kΩ milik chip di belakangnya.

Cocok untuk pengukur kemiringan, pendeteksi guncangan, dan pengendali game sederhana. Pada robot di Arena, ia merasakan gravitasi saat robot miring.
