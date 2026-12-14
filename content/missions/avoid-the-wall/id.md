<!-- Mission 115. Words only: the circuit and checks are in avoid-the-wall.json. -->

## title

Penghindar rintangan

## summary

Sambungkan sensor ultrasonik robot ke papan, supaya Program-nya bisa menghentikan robot sebelum menabrak dinding.

## complete

Robotmu berhenti sebelum dinding tanpa menyentuhnya. Program mengirim sinyal ke sensor sekitar lima puluh kali per detik. Kalau gemanya menunjukkan ada benda yang lebih dekat dari 20 cm, robot berhenti dan berbelok menjauh.

## step:add-echo-resistor

Kabel **Echo** sensor harus sampai ke pin 11 papan melalui sebuah **resistor**. Resistor menjaga pin tetap aman kalau ada yang salah. Pasang resistor di tempat yang ditunjukkan petunjuk transparan.

## step:stop-in-time

Buka **Arena** dan tekan **Jalankan**. Robot melaju ke arah dinding. Robot harus berhenti di zona tujuan, sekitar 20 cm dari dinding, dan tidak pernah menyentuhnya. Lalu robot berbelok menjauh.

## tip:stop-in-time

Pilih **Arena** di atas Meja Kerja, lalu tekan **Jalankan**. Kalau kamu menjalankan di Meja Kerja, robot tetap diangkat dan tidak bisa melaju. Kalau itu terjadi, tekan **Reset** dan jalankan lagi di Arena.

## hint:needs-resistor

Tambahkan resistor dari laci komponen.

## hint:echo-not-joined

Resistor harus menyambungkan Kabel Echo sensor ke pin 11 papan. Pasang di tempat yang ditunjukkan petunjuk transparan.

## hint:missed-stop-zone

Robot tidak berhenti di zona tujuan. Pastikan kamu menjalankannya di Arena.

## hint:hit-the-wall

Robot menyentuh dinding. Tanpa gema, Program tidak tahu seberapa jauh dindingnya. Pastikan resistor menyambungkan Kabel Echo ke pin 11.

## deeper:speed-of-sound

Bunyi merambat sekitar 343 meter per detik, atau 0.0343 cm per mikrodetik. Sinyal pergi ke dinding lalu kembali, jadi jaraknya adalah waktu gema × 0.0343 ÷ 2. Itu sama dengan waktu gema ÷ 58, seperti cara Program menghitungnya.
