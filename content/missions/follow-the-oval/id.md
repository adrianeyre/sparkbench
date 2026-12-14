<!-- Mission 117. Words only: the circuit and checks are in follow-the-oval.json. -->

## title

Ikuti oval

## summary

Sambungkan sensor kiri dan kanan larik ke papan, dan robot melaju mengelilingi oval dari selotip hitam.

## complete

Robotmu melaju satu putaran penuh mengelilingi oval tanpa kehilangan garis. Di bagian lurus, sensor tengah melihat selotip. Di tikungan, selotip bergeser ke bawah sensor samping, dan robot berbelok ke arah itu.

## step:join-sides

Program belum bisa melihat sensor di kedua sisi tengah. Tambahkan dua kabel: satu dari **D2** larik ke pin 3 papan, dan satu dari **D4** ke pin 11.

## step:lap

Buka **Arena** dan tekan **Jalankan**. Robot harus melaju mengelilingi oval dan kembali ke tempat awalnya, dengan sensornya di atas garis sepanjang jalan.

## tip:lap

Pilih **Arena** di atas Meja Kerja, lalu tekan **Jalankan**. Kalau kamu menjalankan di Meja Kerja, robot tetap diangkat dan tidak bisa melaju. Kalau itu terjadi, tekan **Reset** dan jalankan lagi di Arena.

## hint:left-missing

Sambungkan D2 larik ke pin 3 papan, di tempat yang ditunjukkan petunjuk transparan.

## hint:right-missing

Sambungkan D4 larik ke pin 11 papan, di tempat yang ditunjukkan petunjuk transparan.

## hint:lost-the-line

Robot keluar dari garis di tikungan. Robot hanya bisa berbelok kalau sensor samping memberi tahu papan di mana garisnya. Periksa kedua kabel.

## hint:no-lap

Robot belum kembali ke tempat awalnya. Biarkan robot terus berjalan di Arena, dan pastikan robot mengikuti tikungan.

## deeper:bang-bang

Program ini hanya menghentikan satu roda atau menjalankan keduanya. Program ini tidak pernah berbelok pelan-pelan. Ini disebut kendali **nyala-mati**, seperti pemanas yang hanya menyala atau mati. Cara ini berhasil, tapi robot jadi bergoyang. Pengikut garis yang lebih baik memakai output analog untuk berbelok lebih tajam saat garis makin jauh dari tengah.
