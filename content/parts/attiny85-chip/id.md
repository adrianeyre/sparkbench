<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATtiny85** adalah mikrokontroler mungil dalam chip 8 pin. Ia punya lima Pin I/O, bernomor 0 sampai 4, dan menjalankan Program dalam C atau Python dengan clock 8 MHz miliknya sendiri.

Pin 0, 1, dan 4 bisa melakukan PWM, dan Pin 2, 3, dan 4 bisa membaca tegangan analog. Ia tidak punya port Serial, dan ia berbicara I2C lewat perangkat keras USI-nya, memakai pustaka **TinyWireM** sebagai pengganti Wire.

Beri 5 V pada VCC (Pin 8) dan GND pada Pin 4, dan Program-nya mulai berjalan.
