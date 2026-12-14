<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Garisnya di sebelah mana?

## summary

Pasang larik sensor garis di bawah robot. Larik itu melihat di sisi mana garis hitam berada, dan robot berbelok ke arah garis itu.

## complete

Robotmu menemukan garis dan mengikutinya sampai ujung. Di awal, hanya sensor di kiri tengah yang melihat selotip. Program menghentikan roda kiri, jadi robot berbelok ke kiri masuk ke garis.

## step:add-array

Tambahkan **larik sensor garis 5 kanal**. Lima sensornya berjajar di bawah bagian depan robot. Setiap output menjadi HIGH di atas garis hitam. Kabelnya ke papan sudah terpasang.

## step:find-the-line

Buka **Arena** dan tekan **Jalankan**. Robot mulai tepat di sebelah kanan garis. Robot harus berbelok ke kiri masuk ke garis, lalu mengikutinya sampai zona tujuan di ujung.

## tip:find-the-line

Pilih **Arena** di atas Meja Kerja, lalu tekan **Jalankan**. Kalau kamu menjalankan di Meja Kerja, robot tetap diangkat dan tidak bisa melaju. Kalau itu terjadi, tekan **Reset** dan jalankan lagi di Arena.

## hint:needs-array

Tambahkan larik sensor garis 5 kanal dari laci komponen.

## hint:array-unpowered

VCC larik harus tersambung ke 5V papan. Pasang larik di tempat yang ditunjukkan petunjuk transparan.

## hint:left-not-on-board

Output D2 larik harus tersambung ke pin 3 papan. Pasang larik di tempat yang ditunjukkan petunjuk transparan.

## hint:middle-not-on-board

Output D3 larik harus tersambung ke pin 10 papan. Pasang larik di tempat yang ditunjukkan petunjuk transparan.

## hint:right-not-on-board

Output D4 larik harus tersambung ke pin 11 papan. Pasang larik di tempat yang ditunjukkan petunjuk transparan.

## hint:missed-the-end

Robot tidak sampai ke ujung garis. Pastikan kamu menjalankannya di Arena.

## hint:lost-the-line

Robot keluar dari garis. Periksa kabel larik: sensor kiri harus ke pin 3 dan sensor kanan ke pin 11.

## deeper:infrared-reflection

Setiap sensor punya LED inframerah dan sensor cahaya yang bersebelahan. Selotip putih dan lantai yang terang memantulkan sebagian besar cahaya. Selotip hitam menyerapnya. Sebuah komparator di larik mengubah setiap bacaan menjadi HIGH (gelap) atau LOW (terang). Kenop **Kepekaan** mengatur titik perpindahannya.
