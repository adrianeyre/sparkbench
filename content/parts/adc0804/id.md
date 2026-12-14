<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ADC0804** adalah pengubah analog ke digital (ADC) 8 bit. Ia mengubah tegangan antara VIN(+) dan VIN(−) menjadi angka dari 0 sampai 255, lalu menaruh kedelapan bitnya di pin DB0 sampai DB7 sekaligus. Ini keluaran paralel: tanpa bus, hanya delapan kabel.

Ini chip 20 pin yang bekerja dengan 5 V. Tiga jalur kendali berbicara dengan papan. Pulsa pada **WR** memulai pembacaan, **INTR** menjadi RENDAH saat selesai, dan menarik **RD** ke RENDAH menaruh angkanya di pin data. **CS** harus RENDAH untuk semua ini. VREF/2 mengatur rentang penuh: jika dibiarkan terbuka, ia berada di setengah VCC, jadi 5 V terbaca 255. Clock-nya berasal dari resistor dan kapasitor pada CLK R dan CLK IN, dan satu pembacaan butuh sekitar 100 µs.

Chip ini menunjukkan cara pengubah menyerahkan hasilnya. Dengan WR disambung ke INTR, serta CS dan RD ke ground, ia berjalan sendiri, dan LED di pin datanya menghitung naik saat tegangan naik. Keluarannya berayun sampai 5 V, terlalu tinggi untuk papan 3,3 V.
