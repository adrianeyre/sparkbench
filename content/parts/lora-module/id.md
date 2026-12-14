<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Modul LoRa** adalah radio jarak jauh. Ia memakai chip seperti SX1278 atau RFM95, dan menyebarkan setiap paket ke pita yang lebar dalam "kicauan" (chirp) yang naik, sehingga sinyal yang sangat kecil pun masih bisa didengar: beberapa kilometer di tempat terbuka, dari baterai yang tahan berbulan-bulan. Sebagai gantinya ia lambat, hanya mengirim beberapa ratus byte per detik.

Papannya punya delapan Pin: GND, 3.3V, MISO, MOSI, SCK, dan NSS untuk SPI, RST untuk meresetnya, dan DIO0, yang menjadi HIGH saat sebuah paket sudah terkirim atau sudah tiba. Ia hanya bekerja dengan 3,3 V. Radionya ada di bawah kaleng pelindung logam, dan pegas melingkar itu adalah antenanya.

Dua modul LoRa hanya bisa saling mendengar jika keduanya sama dalam empat hal: frekuensi (misalnya 433 MHz), spreading factor (7 sampai 12: makin tinggi makin lambat tetapi makin jauh), lebar pita (misalnya 125 kHz), dan sync word (0x12 kecuali kedua Program mengubahnya). Library `LoRa` di C dan modul `lora` di Python mengaturnya. Cocok untuk stasiun cuaca, sensor di lapangan, dan suar.
