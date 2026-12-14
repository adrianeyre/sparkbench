<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**APDS-9960** adalah tiga sensor dalam satu kemasan kecil. Ia mengetahui seberapa dekat sesuatu (angka kedekatan dari 0, jauh, sampai 255, sangat dekat), membaca cahaya merah, hijau, biru, dan bening, dan melihat gerakan tangan ke atas, bawah, kiri, atau kanan. Ia berbicara dengan papan lewat I2C pada alamat 0x39.

Ia terpasang di papan kecil berwarna ungu dengan kemasan gelap memanjang yang punya dua jendela: satu untuk LED inframerah dan satu untuk sensor. Pin INT-nya menjadi rendah saat terjadi sesuatu, seperti gerakan atau tangan yang mendekat. Ia hanya bekerja pada 3,3 V: 5 V pada VCC akan merusaknya.

Cocok untuk saklar tanpa sentuh, lampu yang dinyalakan dengan lambaian, dan ponsel yang mematikan layar saat ditempel ke telinga.
