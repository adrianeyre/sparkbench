## title

Pilih buffer hex

## summary

Buffer hex mengubah tegangan sensor cahaya menjadi tinggi atau rendah yang bersih.

## complete

Buffer mengubah tegangan lembut dari sensor cahaya menjadi tinggi atau rendah yang tegas. Di siang hari LED menyala. CD4050 dan 74HC4050 sama-sama menyalin masukan ke keluaran, enam kali sekaligus.

## step:add-chip

Sebuah sensor cahaya (**LDR**) dan resistor 10 kΩ membuat tegangan yang berubah menurut cahaya. Tambahkan chip **buffer hex** melintang di celah tengah, di dekat sensor. Salah satunya boleh: CD4050 atau 74HC4050.

## step:add-led

Tambahkan sebuah **resistor** 330 Ω dan sebuah **LED** kuning dari keluaran chip ke sisi −. Tekan **Jalankan**. Terang, jadi LED menyala.

## hint:needs-gate

Seret chip buffer hex dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-led

Seret sebuah LED dari laci **Komponen**.

## hint:led-off-when-it-should-be-on

LED mati. Periksa apakah chip mendapat daya dan apakah LED menghadap arah yang benar.

## deeper:buffer

Buffer tidak membalik masukannya, seperti gerbang NOT. Ia menyalinnya, tetapi dengan keluaran yang kuat dan bersih. Pilih LDR dan turunkan **Tingkat cahaya**-nya: begitu tegangan turun di bawah tingkat peralihan buffer, LED langsung padam.
