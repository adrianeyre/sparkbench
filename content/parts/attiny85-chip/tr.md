<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**ATtiny85**, 8 pinli bir çipteki minicik bir mikrodenetleyicidir. 0'dan 4'e numaralı beş G/Ç Pini vardır ve kendi 8 MHz saatiyle C ya da Python'da Programlar çalıştırır.

Pin 0, 1 ve 4 PWM yapabilir; Pin 2, 3 ve 4 analog gerilimleri okuyabilir. Seri portu yoktur ve I2C'yi USI donanımı üzerinden, Wire yerine **TinyWireM** kütüphanesiyle konuşur.

VCC'ye (Pin 8) 5 V, Pin 4'e GND verin, Programı başlar.
