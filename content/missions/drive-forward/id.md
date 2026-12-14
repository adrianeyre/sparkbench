<!-- Mission 112. Words only: the circuit and checks are in drive-forward.json. -->

## title

Maju lurus

## summary

Tambahkan driver motor ke robot, lalu lihat robot itu melaju ke zona tujuan di Arena.

## complete

Robotmu melaju maju sampai ke zona tujuan. Kedua roda berputar maju dengan kecepatan sama, jadi robot bergerak lurus. Di jalan, kepalanya menoleh ke kiri dan ke kanan.

## step:add-driver

Robot butuh **driver motor** di antara papan dan motornya. Pin papan tidak bisa memberi arus yang cukup untuk motor, tetapi driver bisa. Pasang chip driver motor melintang di tengah breadboard. Kabelnya sudah terpasang.

## step:drive

Buka **Arena** dan tekan **Jalankan**. Robot melaju maju selama dua detik. Robot harus berhenti di zona tujuan hijau, dan menoleh ke kiri dan ke kanan di jalan.

## tip:drive

Pilih **Arena** di atas Meja Kerja, lalu tekan **Jalankan**. Kalau kamu menjalankan di Meja Kerja, robot tetap diangkat dan tidak bisa melaju. Kalau itu terjadi, tekan **Reset** dan jalankan lagi di Arena.

## hint:needs-driver

Tambahkan chip driver motor dari laci komponen.

## hint:left-motor-not-on-driver

Kabel motor kiri harus sampai ke pin 3 driver. Pasang chip di tempat yang ditunjukkan petunjuk transparan.

## hint:right-motor-not-on-driver

Kabel motor kanan harus sampai ke pin 11 driver. Pasang chip di tempat yang ditunjukkan petunjuk transparan.

## hint:driver-not-on-board

Pin 2 driver harus tersambung ke pin 4 papan. Pasang chip di tempat yang ditunjukkan petunjuk transparan.

## hint:missed-goal

Robot tidak sampai ke zona tujuan. Pastikan kamu menjalankannya di Arena, dan kedua roda berputar maju.

## hint:head-still

Kepalanya tidak menoleh. Periksa Kabel dari pin 9 papan ke servo.

## deeper:h-bridge

Di dalam driver motor ada dua **H-bridge**, satu untuk setiap motor. H-bridge punya empat sakelar di sekitar motor. Tutup satu pasang, arus mengalir ke satu arah, dan motor berputar maju. Tutup pasangan lainnya, arus mengalir ke arah sebaliknya, dan motor berputar mundur. Papan hanya memilih pasangan mana yang tertutup. Arusnya datang dari baterai.
