<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**OV7670** adalah modul kamera kecil: sensor gambar 640 × 480 di balik lensa dalam dudukan berulir. Papan mengaturnya dengan menulis register-registernya lewat SCCB (I2C di alamat 0x21, pada SIOC dan SIOD), memberinya clock di XCLK, lalu membaca setiap gambar satu byte demi satu byte dari D0–D7, dengan waktu yang diatur PCLK, HREF, dan VSYNC.

Header 2 × 9-nya berisi 3V3, GND, SIOC, SIOD, VSYNC, HREF, PCLK, XCLK, D7–D0, RESET, dan PWDN. SIOC dan SIOD butuh pull-up 4,7 kΩ ke 3,3 V, yang tidak dimiliki modul ini. Ia hanya bekerja dengan 3,3 V: 5 V merusaknya. RESET ditarik tinggi dan PWDN rendah di papan.

Pilih **Gambar di depan kamera** saat simulasi berjalan; Program yang membaca sebuah gambar akan melihat gambar itu.
