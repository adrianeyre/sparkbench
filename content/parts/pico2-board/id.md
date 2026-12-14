<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala Pico 2** adalah penerus papan ala Pico yang lebih cepat. Ia memakai chip RP2350, 40 pin yang sama dengan urutan yang sama, dan logika 3,3 V yang sama, jadi Rangkaian yang dibuat untuk Pico juga bekerja di sini. LED bawaannya ada di GP25.

Perbedaan besarnya adalah sebagian besar pin GPIO tahan 5 V: sinyal 5 V dari sensor bisa langsung masuk ke pin tanpa merusaknya. Pin analog GP26, GP27, dan GP28 tidak tahan, jadi jauhkan 5 V dari pin-pin itu. Keluarannya tetap bertegangan 3,3 V.

Pakai untuk proyek MicroPython atau C yang butuh kecepatan lebih, atau yang membaca sensor 5 V seperti echo sensor jarak ultrasonik.
