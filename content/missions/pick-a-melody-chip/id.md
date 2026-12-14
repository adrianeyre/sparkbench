## title

Pilih chip melodi

## summary

Chip melodi menyimpan sebuah lagu dan memainkannya sendiri. UM66 memainkan Jingle Bells, dan UM3481 memainkan Ode to Joy.

## complete

Chip-mu memainkan lagunya. Ia menyimpan lagu di dalamnya dan mengirim setiap nada ke piezo sebagai sinyal hidup-mati yang cepat. Kedua chip hanya butuh tiga kaki, jadi muat di kartu musik. Keduanya berjalan dari 3 V: lebih dari sekitar 4,5 V akan merusaknya.

## step:add-chip

Baterai memberi 3 V, seperti baterai koin di dalam kartu. Tambahkan **chip melodi**. **IC melodi (UM3481)** memainkan Ode to Joy. **IC melodi (UM66)** juga bisa. Kaki VDD-nya ke + dan kaki VSS-nya ke −.

## step:add-piezo

Tambahkan **cakram piezo** dari kaki OUT chip ke rel −. Tekan **Jalankan** dan nyalakan suara.

## hint:needs-chip

Seret **IC melodi** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:chip-power

Kaki VDD chip harus ke rel +.

## hint:chip-ground

Kaki VSS chip harus ke rel −.

## hint:needs-piezo

Seret **cakram piezo** dari laci **Komponen**.

## hint:piezo-not-on-out

Kaki + piezo harus satu kolom dengan kaki OUT chip.

## hint:keep-running

Biarkan rangkaian berjalan sedikit lebih lama.

## hint:no-sound

Piezo tidak mendapat sinyal. Periksa kaki-kaki chip dan kaki + piezo.

## hint:stuck-on

Tegangan piezo tidak pernah turun. Periksa bahwa kaki − nya ke rel −.

## deeper:same-chip-new-tune

Kedua chip adalah rancangan yang sama dengan lagu berbeda yang tertanam. UM3481 bermain sedikit lebih cepat, sekitar 180 ketukan per menit. Masing-masing menarik sekitar 0,1 mA, jadi baterai koin bisa menjalankannya berhari-hari.
