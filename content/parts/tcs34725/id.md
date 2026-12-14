<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**TCS34725** adalah sensor warna. Di balik jendela mungilnya ada fotodioda dengan filter merah, hijau, dan biru dan satu tanpa filter (clear). Ia menghitung cahaya yang diterima masing-masing dan mengirim keempat hitungan ke sebuah papan lewat I2C, di alamat 0x29.

Ia berada di papan kecil dengan LED putih di samping sensor. LED menerangi benda yang kamu pegang di depannya, jadi warna terbaca sama di dalam kotak gelap; tarik pin LED ke rendah untuk mematikannya. Kamu bisa mengatur gain (1×, 4×, 16×, atau 60×) dan berapa lama ia mengumpulkan cahaya (2,4 ms sampai 614 ms). Pin INT-nya bisa menjadi rendah saat cahaya keluar dari rentang yang kamu atur.

Cocok untuk penyortir warna, game pencocokan warna, dan lampu yang meniru warna sebuah kartu.
