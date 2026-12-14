<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Papan ala ESP32-CAM** adalah papan Wi-Fi ESP32 3,3 V dengan kamera kecil di atasnya. Saat simulasi berjalan, kamu memilih gambar di depan kamera, dan Program MicroPython-mu membacanya dengan modul `camera`, misalnya untuk menyadari saat sesuatu berubah.

Ia punya LED kilat putih yang sangat terang di GPIO 4 dan slot kartu microSD. Slot kartu memakai GPIO 2, 4, dan 12 sampai 15, jadi pin-pin itu sibuk saat kartu sedang dipakai. Ia tidak punya soket USB sendiri: papan sungguhan diprogram lewat adaptor USB-ke-serial di pin U0T dan U0R-nya.

Pakai untuk proyek kamera: menyalakan lampu saat seseorang muncul, atau mengirim pesan lewat Wi-Fi. Di Sparkbench, jaringannya adalah jaringan pura-pura di dalam browsermu.
