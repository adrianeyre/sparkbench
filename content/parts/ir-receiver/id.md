<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Penerima IR** menangkap cahaya inframerah (IR) yang tak terlihat dari sebuah remote. Ia hanya mendengarkan cahaya yang berkedip 38.000 kali per detik (38 kHz), jadi sinar matahari dan lampu tidak mengelabuinya. Ia membuang kedipannya dan hanya memberimu pola semburannya.

Bentuknya kubah hitam kecil pada tiga kaki. Dengan kubah menghadap kamu, kakinya adalah OUT, GND, dan VCC, dalam urutan itu. Ia bekerja dari 2,7 V sampai 5,5 V. OUT berada TINGGI dan menjadi RENDAH selama setiap semburan, jadi ia **aktif rendah**.

Remote mengirim **pesan IR** dalam kode NEC. Dimulai dengan semburan 9 ms dan jeda 4,5 ms. Lalu datang 32 bit: alamat, alamat yang dibalik, perintah, dan perintah yang dibalik. Jeda pendek antar semburan berarti 0 dan jeda panjang berarti 1. Selama sebuah tombol ditahan, remote mengirim kode ulang yang pendek.

Di Meja Kerja, setiap penerima IR yang tidak ditutup mendengar setiap pesan IR, jadi kamu tidak perlu mengarahkan apa pun. Centang pengaturan **Ditutup** untuk menaruh tangan di atasnya: lalu ia tidak mendengar apa-apa.

Pakai untuk mengendalikan lampu, robot, dan menu dengan remote, atau agar satu papan mengirim pesan ke papan lain dengan LED inframerah.
