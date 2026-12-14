## title

Picu modul suara

## summary

Beberapa modul menunggu pemicu. Satu tekanan tombol membuat modul efek suara atau drum berbunyi sekali.

## complete

Modul berbunyi sekali saat kamu menekan tombol. Selama tombol di atas, resistor lemah di dalam modul menahan TRIG di 0 V. Menekan tombol menyambungkan TRIG ke +, sehingga ia menjadi tinggi, dan modul memulai suaranya. Bel pintu, drum, pad kick drum, atau modul laser semuanya bekerja dengan cara yang sama.

## step:add-module

Tambahkan **modul suara berpemicu**. **Modul efek suara** adalah awal yang bagus. **Bel pintu**, **Modul drum**, **Pad kick drum**, atau **Modul suara laser** juga boleh. Kaki VCC ke kabel merah dan kaki GND ke kabel hitam. Biarkan kaki TRIG di kolomnya sendiri dulu.

## step:add-button

Tambahkan **tombol tekan** dari kabel merah ke kaki TRIG modul. Tekan **Jalankan**, lalu pilih tombol dan gunakan **Tekan dan tahan**.

## hint:needs-module

Seret **modul suara berpemicu** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:module-power

Kaki VCC modul harus satu kolom dengan kabel merah.

## hint:module-ground

Kaki GND modul harus satu kolom dengan kabel hitam.

## hint:needs-button

Seret **tombol tekan** dari laci **Komponen**.

## hint:trigger-low

Pemicu masih rendah. Tahan tombol dengan **Tekan dan tahan**, dan periksa apakah ia menyambungkan + ke kaki TRIG.

## deeper:edge-trigger

Modul-modul ini mulai pada tepi naik, saat TRIG berubah dari rendah ke tinggi. Lalu mereka bermain sampai selesai, meski kamu langsung melepas. Resistor lemah di dalam menahan TRIG di 0 V, jadi masukan tidak pernah mengambang dan modul tidak pernah berbunyi sendiri.
