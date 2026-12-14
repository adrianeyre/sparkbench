<!-- Mission 110. Words only: the circuit and checks are in wifi-weather-node.json. -->

## title

Stasiun cuaca Wi-Fi

## summary

Kirim bacaan suhu lewat Wi-Fi pura-pura dari papan gaya NodeMCU, dan lihat bacaannya tiba di Monitor jaringan.

## complete

Stasiun cuacamu sudah online. Bacaannya dikirim lewat Wi-Fi ke server, seperti sensor rumah pintar. Tidak ada yang keluar dari browsermu: jaringannya pura-pura.

## step:add-sensor

**Papan gaya NodeMCU** sudah punya Wi-Fi di dalamnya. Program-nya bergabung ke jaringan pura-pura, lalu mengirim suhu ke server setiap dua detik. Pilih papannya untuk membacanya.

Tambahkan **DHT22**. Sambungkan **VCC**-nya ke **3V3**, **DATA**-nya ke **D2**, dan **GND**-nya ke **GND**.

## step:run-it

Tekan **Jalankan** dan buka **Monitor jaringan**. Papan bergabung ke jaringan, lalu setiap bacaan muncul sebagai **POST** ke **/weather**, berisi suhunya.

## tip:run-it

Tekan **Jalankan**, lalu buka **Monitor jaringan** untuk melihat apa yang dikirim papan.

## step:warm-it

Sekarang hangatkan ruangan. Pilih **DHT22** dan atur **Suhu**-nya ke **30**. POST berikutnya membawa **t=30.0**.

## tip:warm-it

Pilih DHT22 dan atur **Suhu** ke **30** saat sedang berjalan.

## hint:sensor-not-wired

DHT22 butuh tiga kabel: **VCC** ke **3V3**, **DATA** ke **D2**, dan **GND** ke **GND**. Biarkan pin ketiganya kosong.

## hint:nothing-sent

Belum ada yang sampai ke server. Biarkan berjalan: bergabung ke jaringan butuh waktu sebentar. Buka **Monitor Serial** untuk melihat apa kata papan.

## hint:not-warmer

Atur **Suhu** DHT22 tepat ke **30**, lalu tunggu POST berikutnya.

## deeper:post

POST mengirim data ke server. Di sini isinya adalah `t=` dan suhunya, dan server menjawab dengan kode: 200 artinya data sudah disimpan. Stasiun cuaca sungguhan akan mengirim ke server di internet. Sparkbench menyimpan semuanya di dalam browsermu.
