<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ESP32-S3** adalah papan mikrokontroler cepat yang dibuat di sekitar modul ESP32-S3-WROOM-1. Ia punya Wi-Fi dan Bluetooth, 44 pin dengan 20 masukan analog, dan PWM di setiap pin GPIO. Ia bekerja pada 3,3 V, jadi jangan sambungkan sinyal 5 V langsung ke pin-nya.

Ia punya dua soket USB-C: satu lewat chip USB-ke-serial untuk mengunggah dan Serial monitor, satunya langsung ke USB milik chip. LED RGB-nya di GPIO 48 adalah LED yang bisa dialamatkan: kamu mengatur warnanya dengan kode NeoPixel.

Ukurannya lebar, jadi menutupi sebagian besar baris breadboard. Pakai untuk gadget Wi-Fi yang butuh banyak masukan, diprogram dengan C atau MicroPython.
