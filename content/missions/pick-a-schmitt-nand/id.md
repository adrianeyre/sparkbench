## title

Pilih NAND Schmitt

## summary

Pengedip NAND Schmitt yang hanya berjalan selama sakelarnya menyala.

## complete

Sakelar adalah pengaktif gerbang. Saat menyala, NAND bertindak sebagai inverter dan pengedip berjalan. Saat mati, keluaran tetap tinggi dan LED tetap gelap. 74HC132 dan CD4093 sama-sama bekerja seperti ini.

## step:add-chip

Sebuah **sakelar tuas** dan resistor 10 kΩ-nya sudah siap. Pasang chip **gerbang NAND Schmitt** melintang di celah tengah, di dekat sakelar. Salah satunya boleh: 74HC132 atau CD4093.

## step:add-timing

Pasang **resistor** 47 kΩ dari keluaran gerbang ke masukan keduanya. Pasang **kapasitor** 10 µF dari masukan itu ke sisi −, kaki + di masukan. Pasang **LED** biru dan **resistor** 330 Ω dari sisi + ke keluaran. Pilih sakelar dan centang **Saklar nyala**. Tekan **Jalankan**.

## hint:needs-gate

Seret chip NAND Schmitt dari laci **Komponen** ke celah tengah.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:needs-resistor

Seret resistor dari laci **Komponen**.

## hint:needs-capacitor

Seret sebuah kapasitor dari laci **Komponen**.

## hint:needs-led

Seret sebuah LED dari laci **Komponen**.

## hint:keep-running

Biarkan berjalan beberapa detik agar kamu bisa melihatnya berkedip.

## hint:never-on

LED belum menyala. Apakah **Saklar nyala** sudah dicentang, dan apakah LED menghadap ke arah yang benar?

## hint:never-off

LED tetap menyala. Periksa bahwa resistor dan kapasitor diatur ke 47 kΩ dan 10 µF.

## deeper:enable

Gerbang NAND dengan satu masukan ditahan tinggi bertindak seperti gerbang NOT. Dengan masukan itu rendah, keluaran terkunci tinggi. Jadi masukan kedua adalah **pengaktif**: ia membiarkan jam berjalan, atau menghentikannya.
