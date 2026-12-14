## title

Rasakan cahaya IR dengan fototransistor

## summary

Fototransistor IR meloloskan arus saat cahaya inframerah mengenainya. Pakai satu untuk menyalakan LED ketika IR menjadi gelap.

## complete

Detektor IR-mu bekerja. Cahaya inframerah pada fototransistor meloloskan arus dari kaki C ke kaki E-nya, jadi C tetap rendah. Putus inframerahnya dan ia berhenti menghantar. C naik, dan transistor NPN menyalakan LED.

## step:add-photo

Pasang **fototransistor IR**. Kaki C-nya menuju kolom tempat kedua resistor 10 kΩ bertemu. Kaki E-nya di dekat kabel hitam. Tekan **Jalankan**. Cahaya IR terang, jadi LED tetap gelap.

## step:cut-the-ir

Pilih fototransistor dan geser **Cahaya IR** turun ke 0,01 mW/cm². LED menyala.

## tip:cut-the-ir

Pilih fototransistor, lalu geser **Cahaya IR** ke bawah saat Rangkaian berjalan.

## hint:needs-photo

Seret **fototransistor IR** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:photo-not-in-loop

Tidak ada arus mengalir melalui fototransistor. Kaki C-nya harus sekolom dengan kedua resistor 10 kΩ, dan kaki E-nya dengan kabel hitam.

## hint:e-not-to-minus

Kaki E fototransistor harus sekolom dengan kabel hitam.

## hint:led-dark

LED menyala, tetapi cahaya IR terang. Periksa kaki-kaki fototransistor.

## hint:led-lit-early

LED menyala, tetapi cahaya IR terang. Periksa kaki-kaki fototransistor.

## hint:led-lit

Arus LED belum benar.

## hint:ir-still-bright

LED masih gelap. Pilih fototransistor dan geser **Cahaya IR** turun ke 0,01 mW/cm².

## deeper:invisible-light

Matamu tidak bisa melihat cahaya inframerah, tetapi fototransistor bisa. Cahaya pada daerah basisnya menghasilkan arus, yang dikuatkan seperti arus ke basis transistor. Ini dipakai di remote control, sensor garis, dan alarm sinar terputus.
