<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC165** adalah shift register yang membaca delapan masukan lewat tiga pin papan. Menarik SH/LD̄ ke rendah menyalin level pada A sampai H ke dalam chip pada saat yang sama. Dengan SH/LD̄ tinggi lagi, setiap tepi naik pada CLK menggeser setiap bit satu tempat ke arah QH, jadi papan membacanya satu demi satu pada satu pin.

Ini chip 16 pin yang diberi daya 2 sampai 6 V. CLK INH harus rendah agar clock bekerja; Q̄H memberi bit yang sama dalam bentuk terbalik. SER mengisi register dari ujung lain: sambungkan ke QH dari 74HC165 kedua dan papan membaca enam belas masukan sekaligus.

Setiap masukan butuh level yang pasti, jadi tombol dipasang dengan resistor pull-up atau pull-down. Cocok untuk panel tombol, pengaturan saklar DIP, dan keyboard. Di C, `shiftIn` membaca satu byte; di MicroPython kamu meng-clock-nya dengan `machine.Pin`.
