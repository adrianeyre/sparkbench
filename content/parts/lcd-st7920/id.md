<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**LCD grafis** menampilkan 128 kali 64 piksel gelap pada panel terang yang diberi lampu latar. Pengendali ST7920-nya bisa berbicara lewat delapan kabel data paralel, atau secara serial hanya lewat tiga kabel.

Untuk mode serial, sambungkan **PSB** ke 0 V. Lalu **RS** menjadi pemilih chip (tinggi untuk mendengarkan), **R/W** membawa data, dan **E** adalah clock. Jika PSB dibiarkan terbuka, pull-up di papan menjaga layar tetap di mode paralel dan ia mengabaikan kabel serial.

Beri daya 5 V di VDD dan VSS, dan nyalakan lampu latar dari BLA (+) dan BLK (−). Library U8g2 menggambar ke sebuah gambar di memori, lalu mengirim semuanya sekaligus.

Layar ini dipakai untuk menu, grafik, dan teks besar yang mudah dibaca.
