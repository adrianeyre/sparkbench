## title

Menu dengan dua panel

## summary

Sakelar 5 arah memakai satu pin untuk setiap arah. Keypad AD menaruh lima tombol pada satu pin analog.

## complete

Papan menyebutkan nama setiap tombol yang kamu tekan. Sakelar 5 arah membutuhkan lima pin dan satu kabel bersama. Keypad AD hanya butuh satu pin: setiap tombol membuat tegangannya sendiri, dan papan membedakannya dari pembacaan.

## step:add-ad

Sebuah papan **mikrokontroler** dengan LED kuning sudah terpasang. Tambahkan **Keypad AD**. Sambungkan pin OUT-nya ke pin A0 papan, pin **+**-nya ke pin 5V, dan pin GND-nya ke kabel hitam. Tekan **Jalankan**, pilih keypad dan tekan **Tombol 3**.

## step:add-nav

Tambahkan **Sakelar navigasi 5 arah**. Sambungkan pin COM-nya ke kabel hitam. Sambungkan pin UP, DWN, LFT, RHT dan MID-nya ke pin 2, 3, 4, 5 dan 6 papan. Tekan **Jalankan**, pilih sakelar dan gunakan **Dorong ke atas**.

## hint:needs-ad

Seret **Keypad AD** dari laci **Komponen** ke meja kerja.

## hint:out-not-on-a0

Pin OUT keypad harus tersambung ke pin A0 papan.

## hint:vcc-not-on-5v

Pin + keypad harus tersambung ke pin 5V papan.

## hint:ad-gnd-not-to-minus

Pin GND keypad harus tersambung ke kabel hitam.

## hint:button-not-seen

Papan belum melihat “Button 3”. Tekan **Jalankan**, lalu pilih keypad dan tekan **Tombol 3**.

## hint:needs-nav

Seret **Sakelar navigasi 5 arah** dari laci **Komponen** ke meja kerja.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:com-not-to-minus

Pin COM sakelar harus tersambung ke kabel hitam.

## hint:up-not-on-pin

Pin UP sakelar harus tersambung ke pin 2 papan.

## hint:mid-not-on-pin

Pin MID sakelar harus tersambung ke pin 6 papan.

## hint:up-not-seen

Papan belum melihat “Up”. Tekan **Jalankan**, lalu pilih sakelar dan gunakan **Dorong ke atas**.

## deeper:ladder-of-voltages

Di dalam keypad AD, serangkaian resistor ada di antara catu daya dan pin OUT. Setiap tombol menyadap rangkaian itu di tempat berbeda, jadi setiap tombol membuat tegangannya sendiri. Satu pin analog bisa membedakan lima tombol. Harganya, dua tombol yang ditekan bersamaan memberi pembacaan yang kacau.
