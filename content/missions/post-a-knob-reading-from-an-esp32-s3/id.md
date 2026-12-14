## title

Kirim pembacaan tombol dari ESP32-S3

## summary

Papan gaya ESP32-S3 bisa bergabung ke Wi-Fi. Sambungkan sebuah tombol ke pin IO4 dan papan mengirim pembacaannya ke server pura-pura.

## complete

Papanmu bergabung ke Wi-Fi pura-pura dan mengirim pembacaan tombol. Tombol adalah pembagi tegangan: kaki tengahnya memberi tegangan antara 0 V dan 3,3 V, dan ADC papan mengubahnya menjadi angka. LED RGB di papan menyala hijau ketika sebuah POST berhasil. Tidak ada yang keluar dari browsermu.

## step:add-knob

**Papan gaya ESP32-S3** ada di Meja Kerja dengan programnya sudah dimuat. Tambahkan sebuah **potensiometer** (sebuah tombol). Satu kaki luar menuju pin **3V3** papan dan yang lain ke pin **GND**-nya. Kaki tengahnya menuju pin **IO4**. Tekan **Petunjuk** untuk melihat di mana.

## step:run

Tekan **Jalankan** dan buka **Monitor jaringan**. Tunggu beberapa detik. Tiap POST membawa pembacaan tombol.

## tip:run

Tekan **Jalankan**, lalu buka **Monitor jaringan** dan tunggu beberapa detik.

## hint:needs-knob

Seret sebuah **potensiometer** dari laci **Komponen**.

## hint:knob-not-on-io4

Kaki tengah tombol harus berbagi kolom dengan pin **IO4** papan.

## hint:knob-not-on-3v3

Satu kaki luar tombol harus berbagi kolom dengan pin **3V3** papan.

## hint:knob-not-on-gnd

Kaki luar yang lain harus berbagi kolom dengan pin **GND** papan.

## hint:no-post

Tekan **Jalankan** dan tunggu beberapa detik. Papan harus bergabung ke Wi-Fi dulu.

## deeper:adc-reading

ESP32-S3 punya ADC 12-bit, jadi ia membaca 0 sampai 4095. Dengan tombol di tengah, IO4 berada di sekitar 1,65 V, jadi pembacaannya sekitar setengah dari 4095. Putar tombol dan POST berikutnya menunjukkan angka baru.
