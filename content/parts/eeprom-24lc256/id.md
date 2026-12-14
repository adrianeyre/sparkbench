<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**24LC256** adalah EEPROM: ia menyimpan 32 KB data, 32.768 byte, bahkan saat daya mati. Papan menulis dan membacanya lewat I2C, memakai alamat dua byte untuk setiap byte.

Ia menulis per halaman 64 byte. Penulisan yang melewati ujung halaman kembali ke awal halaman yang sama. Setelah setiap penulisan, chip sibuk sampai 5 ms dan tidak menjawab di bus, jadi program harus menunggu atau bertanya lagi.

**A0**, **A1**, dan **A2** menentukan alamatnya dari 0x50 sampai 0x57. Selagi **WP** HIGH, ia mengabaikan penulisan. Ia bekerja dari 2,5 V sampai 5,5 V, dan setiap byte bisa ditulis sekitar sejuta kali.

Dipakai untuk menyimpan pengaturan, skor tertinggi, dan pembacaan yang dicatat meski daya putus.
