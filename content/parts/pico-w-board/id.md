<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala Pico W** adalah papan ala Pico dengan tambahan Wi-Fi. Ia punya chip RP2040 yang sama, 40 pin yang sama dalam urutan yang sama, dan logika 3,3 V yang sama, ditambah chip Wi-Fi di bawah tutup logam kecil, dengan antenanya tercetak di ujung papan.

LED-nya sendiri terhubung ke chip Wi-Fi, bukan ke RP2040. Di MicroPython kamu menyalakannya dengan `Pin("LED")`; `Pin(25)` tidak melakukan apa pun yang terlihat. Jauhkan sinyal 5 V dari pin-nya.

Pakai untuk proyek MicroPython atau C yang berkomunikasi lewat Wi-Fi: mengirim hasil bacaan sensor ke server dan membacanya kembali di papan lain. Di Sparkbench jaringannya hanya pura-pura di dalam browsermu.
