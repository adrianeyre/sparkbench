<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala Pro Micro** adalah papan 5 V kecil yang dibuat di sekitar ATmega32U4. Berbeda dengan kebanyakan papan, chip-nya sudah punya USB di dalamnya, jadi tidak perlu chip USB-ke-serial.

Artinya, ia bisa berpura-pura menjadi **keyboard atau mouse USB**. Dengan library Keyboard dan Mouse, Program bisa mengetik teks dan menekan tombol di komputer, atau menggerakkan penunjuk dan mengeklik. Lihat apa yang diketiknya di komputer pura-pura.

Port Serial-nya adalah USB itu sendiri; pin TXO dan RXI adalah port kedua, Serial1. Dua LED-nya menunjukkan lalu lintas USB; LED RX di pin 17 menyala saat pin itu LOW.
