## title

Mengedipkan LED di Pico W

## summary

Papan gaya Pico W punya Wi-Fi, dan LED kecilnya sendiri terhubung ke chip Wi-Fi. Pasang LED kedua ke pin GP15 dan lihat keduanya bergantian.

## complete

Kedua LED bergantian. Program di Pico W mengatur LED-nya sendiri dan pin GP15 secara berlawanan setiap setengah detik. LED bawaan tidak punya nomor pin: ia berada di chip Wi-Fi, jadi MicroPython menyebutnya Pin("LED"). LED-mu butuh resistor, karena sebuah pin tidak bisa membatasi arusnya sendiri.

## step:add-led

**Papan gaya Pico W** ada di **Meja Kerja** dengan Program-nya sudah dimuat. Pilih papan itu dan baca Program-nya. Tambahkan **resistor** dari pin **GP15** ke kaki panjang (anoda) sebuah **LED**. Taruh kaki pendek LED di kolom pin **GND** papan. Tekan **Petunjuk** untuk melihat tempatnya.

## step:run

Tekan **Jalankan**. Lihat LED-mu dan LED kecil di papan. Keduanya bergantian.

## tip:run

Tekan **Jalankan** dan lihat kedua LED bergantian.

## hint:needs-led

Seret **LED** dari laci **Komponen**.

## hint:needs-resistor

Seret **resistor** dari laci **Komponen**.

## hint:led-not-wired

Resistor dan LED harus membentuk satu jalur dari pin **GP15** papan ke pin **GND**-nya. Kaki panjang LED (anoda) harus menghadap resistor.

## hint:led-dark

Tekan **Jalankan** dan tunggu sebentar. LED menyala selama papan menahan GP15 tetap tinggi.

## deeper:why-resistor

Sebuah pin di papan memberi 3,3 V. LED merah menurunkan sekitar 2 V, jadi resistor mengambil sisanya:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Itu cukup terang dan aman. Sebuah pin tidak bisa memberi lebih dari sekitar 12 mA, jadi resistor juga menjaga papan tetap aman.
