<!-- Part description, shown when you press ? beside the part in the parts drawer. Words only: the part itself is defined in src/model/definitions. -->

## about

**Remote IR** adalah remote kontrol genggam kecil dengan 21 tombol. Baterai koin di dalamnya memberi daya, dan LED inframerah di ujungnya mengirim cahaya. Ia diletakkan di Meja Kerja di samping breadboard, tanpa apa pun yang perlu dikabeli.

Tahan sebuah tombol saat simulasi berjalan dan remote mengirim **pesan IR** tombol itu dalam kode NEC. Pesan membawa pengaturan **Alamat** remote (0 kecuali kamu mengubahnya) dan perintah tombol. Terus tahan dan ia mengirim kode ulang pendek setiap 108 ms, sampai kamu melepas. Setiap penerima IR yang tidak ditutup mendengarnya.

Kamu bisa mengeklik atau mengetuk tombolnya, atau memakai keyboard saat remote dipilih. Angkanya 0 sampai 9, dan tombol lain punya huruf: arahkan kursor ke sebuah tombol untuk melihat pintasannya.

Setiap tombol mengirim nomor perintahnya sendiri, sama seperti remote kit yang umum. Power adalah 0x45, Mode 0x46, dan Mute 0x47. Volume turun adalah 0x44, Atas 0x40, dan Volume naik 0x43. Kiri adalah 0x07, OK 0x15, dan Kanan 0x09. Bawah adalah 0x19 dan Kembali 0x0D. Angkanya 0 = 0x16, 1 = 0x0C, 2 = 0x18, 3 = 0x5E, 4 = 0x08, 5 = 0x1C, 6 = 0x5A, 7 = 0x42, 8 = 0x52, dan 9 = 0x4A.

Pakai untuk memilih warna pada lampu, mengarahkan robot, atau berpindah di menu pada layar.
