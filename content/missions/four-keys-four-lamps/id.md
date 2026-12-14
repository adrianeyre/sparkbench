## title

Empat tombol, empat lampu

## summary

Keypad 1×4 punya satu kabel bersama dan satu kabel untuk tiap tombol. Tiap tombol menyalakan lampu di sebelahnya.

## complete

Tiap tombol menyalakan LED-nya sendiri. Kabel bersama menuju ground, dan tiap kabel tombol menuju sebuah pin dengan pull-up. Menekan tombol menyambungkan pinnya ke ground, jadi pin membaca rendah.

## step:start-board

Sebuah papan **mikrokontroler**, sebuah **keypad 1×4**, dan empat LED sudah dipasang. Tekan **Jalankan**. LED tetap gelap.

## step:press-key

Pilih **keypad** dan tekan tombol **3**. Papan mencetak “Key 3” dan LED ketiga menyala.

## tip:start-board

Tekan **Jalankan**.

## tip:press-key

Pilih keypad dan tekan tombol 3.

## hint:needs-keys

Keypad belum ada. Seret sebuah **keypad membran 1×4** dari laci **Komponen** ke meja kerja dan sambungkan ke papan.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:led-lit-early

Ada LED yang menyala sebelum tombol apa pun ditekan. Periksa kabel keypad.

## hint:key-not-seen

Papan belum melihat tombolnya. Tekan **Jalankan**, lalu pilih keypad dan tekan tombol **3**. Periksa kelima kabelnya.

## deeper:pull-up

Pin papan diatur ke INPUT_PULLUP, yang menarik tiap pin naik ke 5 V dengan resistor besar di dalam chip. Tombol yang ditekan menyambungkan pin ke ground, dan ground menang. Jadi pin membaca **rendah** selama tombol ditekan.
