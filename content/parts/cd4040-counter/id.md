<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**CD4040** adalah pencacah biner 12 tingkat. Ia menghitung setiap kali CLK berubah dari tinggi ke rendah.

Q1 berubah pada setiap hitungan, Q2 setiap hitungan kedua, Q3 setiap hitungan keempat, dan seterusnya sampai Q12. Baca Q1 sampai Q12 sebagai bilangan biner dan kamu mendapat hitungannya, sampai 4095.

Setiap keluaran berkecepatan setengah dari keluaran sebelumnya, jadi ia juga bisa memperlambat clock: Q4 adalah clock ÷ 16.

Tinggi pada RST mengembalikannya ke 0. Ia adalah chip CMOS yang bekerja dari 3 V sampai 15 V. Ikat masukan yang tidak kamu pakai ke −.
