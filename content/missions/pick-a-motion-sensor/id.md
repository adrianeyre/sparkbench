## title

Pilih sensor gerak

## summary

PIR atau PIR mini menaikkan keluarannya saat ada benda hangat yang bergerak di dekatnya. Nyalakan LED dengannya.

## complete

Lampu gerakmu bekerja. Saat tidak ada yang bergerak, pin OUT modul tetap rendah. Saat seseorang masuk jangkauan, OUT menjadi tinggi dan LED menyala. PIR merasakan panas tubuh yang bergerak.

## step:add-module

Tambahkan modul **sensor gerak**. **Sensor gerak PIR** atau **Sensor PIR mini** bisa dipakai. VCC-nya ke dekat kabel merah, GND-nya ke dekat kabel hitam, dan OUT-nya ke dekat resistor 330 Ω. Tekan **Jalankan**. Tidak ada orang di dekatnya, jadi LED tetap gelap.

## step:someone-comes

Pilih modul dan turunkan **Jarak rintangan** ke 100 cm, seolah-olah ada yang berjalan mendekat. LED menyala.

## tip:someone-comes

Pilih modul, lalu geser **Jarak rintangan** ke bawah selagi Rangkaian berjalan.

## hint:needs-module

Seret modul **sensor gerak** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vcc-not-to-plus

VCC modul harus satu kolom dengan kabel merah.

## hint:gnd-not-to-minus

GND modul harus satu kolom dengan kabel hitam.

## hint:out-not-to-led

OUT modul harus satu kolom dengan resistor 330 Ω.

## hint:led-dark

LED menyala, padahal tidak ada orang di dekatnya. Periksa bahwa OUT tidak tersambung ke kabel merah.

## hint:led-lit-early

LED menyala, padahal tidak ada orang di dekatnya. Periksa bahwa OUT tidak tersambung ke kabel merah.

## hint:led-lit

Arus LED belum tepat.

## hint:nobody-near

LED masih gelap. Pilih modul dan turunkan **Jarak rintangan** ke 100 cm.

## deeper:three-kinds

Sensor PIR (inframerah pasif) mengawasi tubuh hangat yang bergerak melintasi pandangannya. PIR mini melakukan hal yang sama dalam casing lebih kecil. Modul radar RCWL-0516 berbeda: ia memancarkan gelombang radio dan mendengarkan gerakan pada pantulannya, jadi ia bisa melihat menembus dinding tipis dan plastik, yang tidak bisa dilakukan PIR.
