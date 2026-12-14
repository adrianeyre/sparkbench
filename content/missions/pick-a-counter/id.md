## title

Pilih pencacah biner

## summary

Pencacah biner menghitung detak jam dan menunjukkan hitungannya pada empat LED.

## complete

Pencacah menambah satu pada setiap detak. Keempat LED menunjukkan hitungan secara biner, 1, 2, 4 dan 8. 74HC393, 74HCT393 dan 74LS393 semuanya menghitung dengan cara yang sama.

## step:add-chip

Timer 555 membuat jam yang lambat, sekitar dua detak per detik. Tambahkan chip **pencacah biner** melintasi celah tengah, di dekatnya. Yang mana saja boleh: 74HC393, 74HCT393 atau 74LS393.

## step:add-leds

Tambahkan empat **LED**, masing-masing dengan **resistor** 330 Ω, dari empat keluaran pencacah ke sisi −. Tekan **Jalankan**. LED hijau, bit terendah, berkedip pada setiap detak. Yang lain berkedip lebih lambat.

## hint:needs-chip

Seret chip pencacah dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-leds

Seret empat LED dari laci **Komponen**.

## hint:keep-running

Biarkan berjalan beberapa detik untuk melihat LED berkedip.

## hint:never-on

Ada LED yang belum menyala. Periksa arah setiap LED.

## hint:never-off

Ada LED yang terus menyala. Periksa bahwa masing-masing tersambung ke keluaran pencacahnya sendiri.

## deeper:binary

Setiap keluaran berganti dengan separuh kecepatan keluaran sebelumnya. Baca LED sebagai 1, 2, 4 dan 8 dan polanya menghitung dari 0 sampai 15, lalu mulai lagi.
