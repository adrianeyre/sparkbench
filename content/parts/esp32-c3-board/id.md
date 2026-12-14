<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala ESP32-C3** adalah papan 3,3 V mungil yang dibuat di sekitar chip ESP32-C3. Berbeda dengan ESP32 yang lebih besar, ia punya satu inti prosesor RISC-V, Wi-Fi dan Bluetooth LE, serta USB sendiri, dengan antena keramik kecil di salah satu ujungnya.

Ia punya 13 pin GPIO, dan GPIO 0 sampai 4 bisa membaca tegangan analog. Tombol BOOT tersambung ke GPIO 9, jadi Program-mu bisa membacanya sebagai tombol (ditekan berarti LOW). LED birunya ada di GPIO 8 dan menyala saat pin itu LOW. Jauhkan sinyal 5 V dari pin-pinnya.

Pakai, dengan C atau MicroPython, untuk gawai Wi-Fi kecil seperti tombol bel pintu yang mengirim pesan ke jaringan. Di Sparkbench, jaringannya adalah jaringan pura-pura di dalam browsermu.
