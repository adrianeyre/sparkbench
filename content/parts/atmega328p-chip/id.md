<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATmega328P** adalah mikrokontroler pada Arduino Uno, berdiri sendiri dalam chip 28 pin. Ia menjalankan Program yang sama, dalam C atau Python, dengan nomor Pin yang sama, D0 sampai D13 dan A0 sampai A5.

Di breadboard kamu harus memberinya apa yang diberikan papan Uno: 5 V pada VCC (Pin 7) dan AVCC (Pin 20), GND pada Pin 8 dan 22, dan resistor pull-up 10 kΩ dari RESET (Pin 1) ke 5 V.

Pengaturan **Clock**-nya adalah **Internal 8 MHz**, yang tidak butuh apa-apa lagi, atau **Kristal eksternal**: maka ia butuh kristal 16 MHz di antara XTAL1 dan XTAL2 (Pin 9 dan 10), dengan kapasitor 22 pF dari masing-masing ke GND.
