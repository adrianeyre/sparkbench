<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**23LC1024** adalah chip memori: 1 Mbit RAM statis, yaitu 131072 byte. Papan menyimpan byte di dalamnya dan membacanya kembali lewat SPI. Seperti semua RAM, ia lupa segalanya saat daya dimatikan.

Ini chip 8 pin yang bekerja pada 2,5 V sampai 5,5 V. CS, SCK, SI, dan SO adalah pin SPI-nya. **HOLD** harus disambung ke HIGH, kalau tidak chip-nya berhenti sejenak dan mengabaikan clock. Untuk menulis, tarik CS ke LOW dan kirim 0x02, alamat tiga byte, lalu datanya. Untuk membaca, kirim 0x03 dan alamatnya, lalu terus beri detak clock untuk mendapatkan byte-nya kembali. Dalam mode berurutan yang biasa, alamatnya naik sendiri, jadi blok byte yang panjang bisa masuk dalam satu pesan.

Chip ini memberi papan kecil memori yang jauh lebih banyak daripada yang ada di dalamnya, untuk sampel suara, penyangga layar, atau catatan bacaan.
