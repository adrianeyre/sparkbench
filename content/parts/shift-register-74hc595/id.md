<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**74HC595** adalah shift register yang mengubah tiga pin papan menjadi delapan keluaran. Papan mengirim satu byte bit demi bit: ia mengatur SER tinggi atau rendah, lalu memberi pulsa pada SRCLK, dan setiap pulsa menggeser setiap bit satu tempat. Setelah kedelapannya masuk, pulsa pada RCLK menyalinnya ke keluaran QA sampai QH pada saat yang sama, jadi LED tidak pernah berkedip selagi byte berikutnya masuk.

Ini chip 16 pin. VCC dan GND memberinya daya 2 sampai 6 V. OĒ harus rendah agar keluaran bekerja, dan SRCLR̄ harus tinggi, atau register dikosongkan terus. QH' adalah bit yang jatuh dari ujung: sambungkan ke SER dari 74HC595 kedua, clock keduanya bersama, dan tiga pin menggerakkan enam belas keluaran, atau lebih dengan lebih banyak chip.

Setiap keluaran bisa menggerakkan LED lewat resistor. Cocok untuk deretan LED, digit 7 segmen, bar graph LED, dan papan relay. Di C, `shiftOut` mengirim satu byte; di MicroPython, driver `sr_74hc595_bitbang` yang melakukannya.
