<!-- Mission 114. Words only: the circuit and checks are in drive-a-square.json. -->

## title

Melaju membentuk persegi

## summary

Maju, berputar seperempat putaran, lalu ulangi empat kali: robot menggambar sebuah persegi.

## complete

Robotmu melaju membentuk persegi dan berhenti di dekat tempat ia mulai. Setiap sisi adalah gerak maju yang lurus. Setiap sudut adalah seperempat putaran di tempat. Program mengatur berapa lama masing-masing berlangsung.

## step:join-right-motor

Motor kanan belum bisa diberi tahu ke arah mana harus berputar. Tambahkan dua Kabel: satu dari pin 8 papan ke pin 10 driver, dan satu dari pin 2 ke pin 15 driver.

## step:square

Buka **Arena** dan tekan **Jalankan**. Robot melaju maju, lalu berbelok ke kiri di tempat, sebanyak empat kali. Robot harus melewati zona tujuan di sudut yang jauh dan berputar satu putaran penuh.

## tip:square

Pilih **Arena** di atas Meja Kerja, lalu tekan **Jalankan**. Kalau kamu menjalankan di Meja Kerja, robot tetap diangkat dan tidak bisa melaju. Kalau itu terjadi, tekan **Reset** dan jalankan lagi di Arena.

## hint:right-input-a-missing

Sambungkan pin 8 papan ke pin 10 driver, di tempat yang ditunjukkan petunjuk transparan.

## hint:right-input-b-missing

Sambungkan pin 2 papan ke pin 15 driver, di tempat yang ditunjukkan petunjuk transparan.

## hint:missed-corner

Robot tidak sampai ke sudut yang jauh. Pastikan kedua roda berputar maju di bagian yang lurus.

## hint:not-turned-round

Robot belum berputar satu putaran penuh. Pastikan di setiap sudut roda kanan berputar maju sementara roda kiri berputar mundur.

## deeper:dead-reckoning

Robot tidak tahu di mana ia berada. Ia hanya melaju selama beberapa waktu, lalu berbelok selama beberapa waktu. Cara ini disebut **dead reckoning**. Di setiap sudut ada kesalahan kecil yang terus bertambah, jadi setelah banyak persegi, robot makin melenceng. Robot sungguhan memeriksa posisinya dengan sensor, seperti penghitung putaran roda atau kompas, agar tetap di jalurnya.
