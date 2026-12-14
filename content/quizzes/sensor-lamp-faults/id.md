## title

Kesalahan lampu sensor

## summary

Setiap sensor menyalakan LED saat diam. Satu kesalahan telah menghentikannya. Temukan kesalahan di setiap rangkaian.

## question:ldr-lamp-backwards

GL5516 melewatkan arus dalam cahaya ruangan, tetapi LED tetap gelap. Apa yang salah?

## hint:ldr-lamp-backwards

Periksa ke arah mana LED menghadap.

## explain:ldr-lamp-backwards

LED terpasang terbalik, jadi ia menghalangi arus.

## question:ldr-lamp-huge-resistor

LED terlalu redup untuk terlihat. Komponen mana yang nilainya salah?

## hint:ldr-lamp-huge-resistor

Baca nilai resistornya.

## explain:ldr-lamp-huge-resistor

Resistornya 10 MΩ, jauh terlalu besar. Sekitar 330 Ω membuat LED menyala saat LDR berada dalam cahaya ruangan.

## question:ntc-loose

LED tetap gelap. Komponen mana yang berada di tempat yang salah?

## hint:ntc-loose

Periksa kedua kaki termistor.

## explain:ntc-loose

Satu kaki termistor berada di baris tersendiri, jadi lingkarannya putus.

## question:heat-led-backwards

Modul saklar panas menahan OUT rendah di ruangan yang sejuk, jadi LED seharusnya menyala. LED tetap gelap. Apa yang salah?

## hint:heat-led-backwards

Periksa ke arah mana LED menghadap.

## explain:heat-led-backwards

LED terpasang terbalik, jadi ia menghalangi arus.

## question:gas-ground-loose

Di udara bersih, modul sensor gas menahan OUT rendah, jadi LED seharusnya menyala. LED tetap gelap. Apa yang salah?

## hint:gas-ground-loose

Periksa Pin GND modul.

## explain:gas-ground-loose

Pin GND modul berada di baris tersendiri. OUT tidak punya jalur ke ground, jadi tidak ada arus yang mengalir melalui LED.

## question:water-out-loose

Dengan panel kering, modul sensor air menahan OUT rendah, jadi LED seharusnya menyala. LED tetap gelap. Apa yang salah?

## hint:water-out-loose

Ikuti Pin OUT modul sampai ke LED.

## explain:water-out-loose

Pin OUT modul berada di baris tersendiri. Pin itu tidak tersambung ke apa pun, jadi tidak ada arus yang sampai ke LED.
