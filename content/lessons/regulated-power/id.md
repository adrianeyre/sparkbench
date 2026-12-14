## title

Daya yang diatur

## summary

Regulator 7805 mengubah catu daya yang kasar menjadi 5 V yang stabil.

## overview

Baterai tidak memberi tegangan yang stabil. Tegangannya turun pelan-pelan saat baterai habis. Catu daya colok juga bisa naik turun. Banyak rangkaian butuh tegangan yang sama sepanjang waktu.

**Regulator tegangan** memperbaikinya. 7805 menerima tegangan yang lebih tinggi dan memberi 5 V yang stabil, selama masukannya tetap sedikit di atas 5 V.

Ada harganya. Regulator hanya menahan kelebihan tegangan. Kelebihan itu diubahnya menjadi panas. Ini disebut **daya terbuang**. Semakin besar selisih antara masukan dan keluaran, semakin banyak panas.

Regulator juga butuh **dropout**. Masukan harus sedikit lebih tinggi dari keluaran, kalau tidak keluarannya ikut turun.

## components

- **Catu daya DC**: awalnya 9 V. Kamu bisa mengubahnya.
- **Kapasitor**: 100 µF di masukan. Ia meredam perubahan mendadak.
- **Regulator 7805**: tiga pin. Masukan, ground, dan keluaran 5 V yang stabil.
- **Kapasitor kecil**: 100 nF di keluaran. Ia menjaga keluaran tetap tenang.
- **Resistor**: 330 Ω, agar LED aman.
- **LED**: hijau. Ini bebannya.

## circuit

Tekan **Jalankan**. LED hijau menyala dari 5 V yang stabil.

Pilih catu daya dan ubah **Tegangan**-nya. Pada 12 V LED terlihat sama persis. Regulator sanggup mengatasinya.

Sekarang turunkan ke 5 V. LED jadi lebih redup. Masukannya terlalu rendah bagi regulator untuk menahan 5 V. Itulah dropout.

## maths

LED punya sekitar 2 V di kedua ujungnya. Sisanya ada di resistor:

$$ I = (5 − 2) / 330 ≈ 9 mA $$

Saat ini mengalir {{ I(led-resistor) }}. Regulator menurunkan kelebihan tegangan. Ia membuang:

$$ P = (Vin − 5) × I $$

Dengan masukan {{ supply.voltage }}, itu sekitar {{ (supply.voltage - 5) * I(led-resistor) : W }}. Hanya {{ 5 * I(led-resistor) : W }} yang sampai ke beban.

## deeper:dropout

7805 butuh sekitar 2 V lebih tinggi di masukannya daripada yang ia keluarkan. Jadi 7805 butuh masukan minimal 7 V. Regulator **low-dropout** hanya butuh lebih tinggi beberapa persepuluh volt. Itu sebabnya regulator ini dipakai dengan baterai: ia tetap bekerja saat baterai makin habis, dan membuang lebih sedikit.
