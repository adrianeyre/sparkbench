## title

Pilih modul detektor

## summary

Modul api, garis, rintangan IR, atau reed menarik pin OUT-nya ke low saat merasakan sesuatu. Nyalakan LED dengannya.

## complete

Detektormu bekerja. Modul menjaga OUT tetap high selama tidak merasakan apa-apa, jadi LED tidak dialiri arus. Saat merasakan sesuatu, ia menarik OUT ke low. Itu membuat arus mengalir dari kabel merah lewat resistor dan LED ke dalam modul. Modul sensor api, sensor pengikut garis, sensor rintangan IR, dan modul saklar reed semuanya bekerja begini. Modul gas, panas, air, cahaya, dan sentuh bekerja kebalikannya.

## step:add-module

Tambahkan **modul detektor**. **Modul sensor api** adalah pilihan yang bagus. **Sensor pengikut garis**, **sensor rintangan IR**, atau **Modul saklar reed** bekerja sama. VCC-nya ke kabel merah, GND-nya ke kabel hitam, dan OUT-nya ke kaki pendek LED. Tekan **Jalankan**. Ia tidak merasakan apa-apa, jadi LED tetap gelap.

## step:sense-something

Pilih modul dan turunkan **Jarak rintangan** ke 10 cm, seolah-olah ada api yang dekat. Modul menarik OUT ke low dan LED menyala.

## tip:sense-something

Pilih modul, lalu ubah stimulusnya saat rangkaian berjalan. Untuk sensor api, geser **Jarak rintangan** ke bawah.

## hint:needs-module

Seret **modul detektor** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepaskan Kabel yang menyambungkannya.

## hint:vcc-not-to-plus

VCC modul harus satu kolom dengan kabel merah.

## hint:gnd-not-to-minus

GND modul harus satu kolom dengan kabel hitam.

## hint:out-not-to-led

OUT modul harus satu kolom dengan kaki pendek LED.

## hint:led-dark

LED menyala, tetapi modul tidak merasakan apa-apa. Periksa bahwa kaki pendek LED ada di OUT, bukan di kabel hitam.

## hint:led-lit-early

LED menyala, tetapi modul tidak merasakan apa-apa. Periksa bahwa kaki pendek LED ada di OUT, bukan di kabel hitam.

## hint:led-lit

Arus LED belum tepat.

## hint:senses-nothing

LED masih gelap. Pilih modul dan turunkan **Jarak rintangan** ke 10 cm.

## deeper:open-collector-style

Setiap modul punya resistor kecil yang menahan OUT tetap high, dan saklar yang menyambungkan OUT ke ground saat merasakan sesuatu. LED berada di antara kabel merah dan OUT, jadi ia hanya menyala saat saklar menarik OUT ke bawah. Modul gas, panas, air, cahaya, dan sentuh melakukan sebaliknya. Mereka menahan OUT tetap low saat diam dan mendorongnya ke high saat merasakan sesuatu. Untuk modul itu, LED dipasang di antara OUT dan kabel hitam.
