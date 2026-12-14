<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX31865** membaca probe **PT100**: kawat platina tipis yang hambatannya 100 Ω pada 0 °C dan naik sekitar 0,39 Ω untuk setiap derajat. Chip mengalirkan arus kecil lewat probe dan membandingkannya dengan resistor acuan 430 Ω yang akurat, lalu mengirim perbandingannya lewat SPI sebagai angka 15 bit. Hasilnya akurat sampai sebagian kecil derajat dari −200 sampai 550 °C.

Papannya punya VIN, GND, 3V3 (keluaran regulatornya sendiri), CLK, SDO, SDI, dan CS, ditambah DRDY, yang menjadi rendah saat sebuah bacaan siap. Probe dipasang di terminal sekrup hijau dengan dua, tiga, atau empat kabel: beri tahu library yang mana. Satu konversi butuh sekitar 60 ms. Jika probe tercabut, register gangguannya memberitahukannya.

Cocok untuk termometer akurat untuk membuat minuman, memasak, oven, dan percobaan sains.
