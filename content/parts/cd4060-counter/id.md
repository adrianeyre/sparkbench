<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4060** adalah pencacah dengan clock miliknya sendiri. Tambahkan dua resistor dan satu kapasitor dan ia berdetak sendiri.

Pasang resistor dari φŌ (Pin 10) ke satu titik sambungan, kapasitor dari φO (Pin 9) ke titik yang sama, dan resistor yang lebih besar dari sana ke φI (Pin 11). Ia berdetak pada sekitar 1 ÷ (2,2 × R × C).

Setiap keluaran berdetak setengah kali secepat keluaran sebelumnya. Q4 adalah clock ÷ 16, dan Q14 adalah ÷ 16.384. Jadi detak yang cepat menjadi kedipan lambat, atau timer yang panjang.

Tinggi pada MR menghentikan clock dan membuat hitungannya 0. Ia adalah chip CMOS yang bekerja dari 3 V sampai 15 V.
