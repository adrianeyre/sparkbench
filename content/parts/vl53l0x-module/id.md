<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**VL53L0X** adalah sensor jarak laser. Ia memancarkan denyut cahaya laser inframerah tak terlihat dan mengukur berapa lama cahaya itu memantul kembali: waktu tempuhnya. Itu memberi jarak dalam milimeter, dari beberapa sentimeter sampai sekitar 2 m, dan ia tidak peduli apa warna sasarannya.

Ia ada di papan kecil dengan enam pin: VIN, GND, SCL, SDA, GPIO1, dan XSHUT. Ia bekerja dari 3,3 V atau 5 V dan menjawab di alamat I2C 0x29. Tahan XSHUT rendah dan ia mati; begitulah cara memberi dua sensor alamat berbeda: tahan satu tetap mati, ubah alamat yang lain, lalu biarkan yang pertama menyala. GPIO1 menjadi rendah saat pembacaan siap.

Setiap pembacaan butuh sekitar 33 ms secara bawaan; anggaran waktu yang lebih panjang memberi pembacaan yang lebih stabil. Cocok untuk mendeteksi rintangan pada robot, mendeteksi tangan, dan mengukur jarak pendek dengan teliti.
