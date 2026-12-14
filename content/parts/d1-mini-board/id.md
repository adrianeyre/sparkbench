<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala D1 mini** adalah papan Wi-Fi ESP8266 kecil, kira-kira seukuran perangko. Chip Wi-Fi dan memori flash-nya ada di bawah kaleng logam langsung di atas papan. Ia bekerja dengan 3,3 V, dengan pin D0 sampai D8, satu masukan analog (A0), serta pin 5 V dan 3,3 V untuk bagian lain Rangkaianmu.

LED birunya ada di D4 dan menyala saat pin itu LOW. Kamu memprogramnya dengan C atau MicroPython. Untuk menghemat baterai ia bisa masuk ke tidur lelap (deep sleep), tetapi ia hanya bangun lagi jika kamu menyambungkan D0 ke RST: saat tidurnya selesai, D0 berdenyut LOW dan mereset papan.

Pakai untuk sensor Wi-Fi yang bangun, mengirim satu bacaan, lalu tidur lagi. Di Sparkbench, jaringannya adalah jaringan pura-pura di dalam browsermu.
