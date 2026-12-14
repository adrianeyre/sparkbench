## title

Baca sebuah joystick

## summary

Joystick jempol adalah dua potensiometer dan sebuah tombol. Sebuah papan membaca di mana posisi tuasnya.

## complete

Papan membaca tuasmu. Saat diam, tiap sumbu berada dekat tengah, sekitar 512. Didorong sampai ujung, ia membaca sekitar 1023. Tuasnya adalah dua potensiometer, satu untuk kiri dan kanan dan satu untuk atas dan bawah. Menekan tuas ke dalam adalah sebuah tombol.

## step:add-stick

Sebuah papan **mikrokontroler** dengan LED merah dan hijau ada di papan. Tambahkan sebuah **joystick**. Sambungkan pin VRx dan VRy-nya ke pin A0 dan A1 papan, dan pin SW-nya ke pin 2. Sambungkan pin **+5V**-nya ke pin 5V papan, dan pin GND-nya ke kabel hitam.

## step:press-stick

Tekan **Jalankan** dan buka **Monitor Serial**. Papan mencetak X dan Y, keduanya dekat 512. Pilih joystick dan gunakan **Tekan dan tahan**. Papan menambahkan kata “pressed”.

## tip:press-stick

Tekan **Jalankan**. Buka **Monitor Serial**. Tekan tuas ke dalam.

## hint:needs-stick

Seret sebuah **joystick** dari laci **Komponen** ke meja kerja.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vrx-not-on-a0

VRx joystick harus tersambung ke pin A0 papan.

## hint:vry-not-on-a1

VRy joystick harus tersambung ke pin A1 papan.

## hint:sw-not-on-pin

SW joystick harus tersambung ke pin 2 papan.

## hint:vcc-not-on-5v

Pin +5V joystick harus tersambung ke pin 5V papan.

## hint:gnd-not-to-minus

Pin GND joystick harus tersambung ke kabel hitam.

## hint:press-not-seen

Papan belum melihat tekanannya. Tekan **Jalankan**, lalu pilih joystick dan gunakan **Tekan dan tahan**. Periksa kelima kabelnya.

## deeper:two-pots

Tiap sumbu adalah potensiometer 10 kΩ dengan tuas pada penggesernya. Saat di tengah, penggeser berada di setengah tegangan catu, jadi papan membaca sekitar 512 dari 1023. Dorong tuas ke satu arah dan tegangan naik. Dorong ke arah lain dan tegangan turun.
