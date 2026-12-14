<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**MAX98357** adalah penguat kelas D kecil dengan masukan I2S. Papan mengirim suara kepadanya sebagai angka, sampel demi sampel, lewat tiga kabel: clock bit (**BCLK**), clock kiri-kanan (**LRC**, disebut juga word select), dan data (**DIN**). Chip mengubah angka itu kembali menjadi suara dan menggerakkan speaker 4 sampai 8 Ω dengan daya sampai 3 W, tanpa komponen lain dan tanpa kabel analog yang bisa menangkap dengung.

Ia terpasang di papan kecil dengan header tujuh pin (LRC, BCLK, DIN, GAIN, SD, GND, dan Vin) dan terminal sekrup dua jalur untuk speaker. Ia bekerja pada 2,5 sampai 5,5 V. **SD** memilih apa yang diputar menurut tegangannya: terbuka, rata-rata kanal kiri dan kanan; disambung ke Vin, kanal kiri; lewat resistor, kanal kanan; disambung ke GND, ia mati. **GAIN** mengatur kerasnya suara: terbuka 9 dB, ke GND 12 dB, ke Vin 6 dB, dan lewat 100 kΩ ke GND atau Vin 15 dB atau 3 dB.

Cocok untuk proyek ESP32 yang berbicara atau memutar suara: alarm, efek suara, ucapan, dan radio internet. BCLK dan LRC tidak boleh tertukar, dan DIN disambung ke pin yang dipakai papan untuk mengirim.
