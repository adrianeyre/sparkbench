<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul ala ESP-01** adalah papan mungil yang isinya hampir hanya chip Wi-Fi ESP8266, memori flash-nya, dan antena yang dicetak dari tembaga. Ia bekerja dengan 3,3 V dan hanya punya delapan pin dalam dua baris: 3,3 V, GND, RST, CH_PD, TX, RX, GPIO 0, dan GPIO 2.

Ia tidak punya soket USB, regulator tegangan, maupun rangkaian reset sendiri. Sambungkan CH_PD (pengaktif chip) ke 3,3 V, kalau tidak ia tidak akan pernah mulai, dan jangan pernah memberinya 5 V. LED birunya ada di pin TX dan menyala saat pin itu LOW. Dua baris pin yang serapat ini tidak muat di breadboard, jadi ia diletakkan di Meja Kerja dan kamu mengabeli setiap pinnya.

Pakai untuk menambahkan Wi-Fi ke gawai kecil: tombol di GPIO 0 atau LED di GPIO 2 yang melapor ke jaringan, diprogram dengan C. Di Sparkbench, jaringannya adalah jaringan pura-pura di dalam browsermu.
