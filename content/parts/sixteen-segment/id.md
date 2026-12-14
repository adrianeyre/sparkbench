<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Display 16-segmen** menampilkan satu karakter dengan enam belas LED berbentuk batang dan satu titik. Selain garis luar digit 7-segmen (dengan batang atas, bawah, dan tengahnya dibelah dua), ia punya enam goresan di bagian dalam: tiga naik dari tengah dan tiga turun.

Dengan goresan itu ia bisa menggambar huruf juga, bukan hanya angka, seperti huruf pada papan nama model lama.

Pada versi katoda bersama ini, semua katoda LED tersambung ke pin COM. Sambungkan COM ke 0 V dan buat setiap pin segmen tinggi lewat resistornya sendiri. Beberapa display ini bisa di-multiplex, satu karakter setiap kali, seperti display 4 digit.

Display ini dipakai untuk menampilkan huruf dan kata-kata pendek.
