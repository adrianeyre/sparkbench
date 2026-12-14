## title

Hitung aliran air

## summary

Roda kecil sensor aliran air membuat satu pulsa untuk setiap putaran. Sebuah papan menghitung pulsa untuk mengetahui alirannya.

## complete

Pengukur alirmu bekerja. Air memutar roda di YF-S201, dan sensor di dalamnya membuat satu pulsa untuk setiap putaran. Papan menghitung pulsa dengan interrupt di pin 2. Ada 7,5 pulsa per detik untuk setiap liter per menit, jadi papan membagi untuk mencetak alirannya.

## step:add-led

**Sensor aliran air (YF-S201)** sudah ada di Meja Kerja, terhubung ke papan: OUT ke **D2**. Tambahkan **LED** merah dan resistor 220 Ω untuk menunjukkan air mengalir. Resistor berjalan dari pin **D13** papan ke kaki panjang LED. Kaki pendek ke dekat kabel hitam.

## step:turn-on-the-tap

Tekan **Jalankan** dan buka **Monitor Serial**. Pilih sensor dan naikkan **Aliran air** ke 6 L/mnt. Papan mencetak alirannya dan LED menyala selama air mengalir.

## tip:turn-on-the-tap

Tekan **Jalankan**, lalu pilih sensor dan naikkan **Aliran air**.

## hint:needs-led

Seret **LED** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:out-not-on-d2

Kabel OUT sensor harus sampai ke pin **D2** papan. Kabel itu sudah terpasang: jangan dipindahkan.

## hint:led-not-on-d13

Resistor dan LED harus membentuk rantai dari Pin **D13** papan ke kabel hitam. Kaki panjang LED menghadap resistor.

## hint:no-flow

Papan belum menghitung 6 L/mnt. Tekan **Jalankan** dan tunggu beberapa detik.

## hint:led-lit

Arus LED belum tepat.

## hint:tap-closed

LED-nya gelap. Pilih sensor dan naikkan **Aliran air** selagi Rangkaian berjalan.

## deeper:hall-wheel

Sebuah magnet terpasang pada roda di dalam sensor. Chip efek Hall merasakannya lewat sekali setiap putaran dan membuat satu pulsa. Menghitung pulsa adalah tugas untuk interrupt: papan menghentikan sejenak apa yang sedang dikerjakannya untuk menambah satu.
