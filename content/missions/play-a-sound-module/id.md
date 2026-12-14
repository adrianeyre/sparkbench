## title

Mainkan modul suara

## summary

Modul suara bermain sendiri saat diberi daya. Kotak musik, sirene, atau bel hanya butuh catu daya dan sakelar.

## complete

Modul bermain selama sakelar menyala. Modul-modul ini memiliki melodi atau suara bawaan. VCC memberinya daya, GND melengkapi lingkaran, dan sakelar menyalakan serta mematikannya. Ganti dengan sirene, lonceng jam, atau dering telepon dan Rangkaiannya tetap sama.

## step:add-module

Pasang **modul suara**. **Modul kotak musik** adalah awal yang bagus. **Modul nada**, **modul sirene**, **bel listrik**, **dering telepon**, atau **modul lonceng jam** juga boleh. Kaki GND-nya di dekat kabel hitam. Biarkan kaki VCC-nya di kolom sendiri dulu.

## step:add-switch

Pasang **sakelar tuas** dari kabel merah ke kaki VCC modul. Tekan **Jalankan**. Pilih sakelar dan nyalakan. Modul mulai bermain.

## hint:needs-module

Seret **modul suara**, seperti modul kotak musik, dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:module-ground

Kaki GND modul harus sekolom dengan kabel hitam.

## hint:needs-switch

Seret **sakelar tuas** dari laci **Komponen**.

## hint:switch-not-in-chain

Sakelar berada di antara kabel merah dan kaki VCC modul. Satu kaki sakelar sekolom dengan masing-masingnya.

## hint:module-current

Modul belum mendapat arus yang tepat.

## hint:module-silent

Tidak ada arus mengalir. Pilih sakelar dan nyalakan.

## deeper:inside-the-module

Setiap modul adalah papan mungil dengan chip-nya sendiri. Ia memainkan suara yang sama selama mendapat daya. Di dalamnya, beban seperti resistor menarik arus yang stabil. Pada 5 V, modul dengan beban 250 Ω menarik sekitar

$$ I = 5 V / 250 Ω = 20 mA $$

Jadi sakelar dan baterai kecil sudah cukup.
