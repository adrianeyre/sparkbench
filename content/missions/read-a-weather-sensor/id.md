## title

Baca sensor cuaca

## summary

DHT11 atau DHT22 mengukur suhu dan kelembapan lalu mengirimkannya ke papan lewat satu kabel.

## complete

Sensor cuacamu bekerja. DHT mengirim papan semburan denyut singkat lewat kabel DATA-nya, yang berisi suhu dan kelembapan. Papan mencetaknya setiap dua detik. Saat suhu melewati 28 °C, Program menyalakan LED. DHT22 lebih akurat daripada DHT11.

## step:add-sensor

Tambahkan sensor **DHT22**. **DHT11** melakukan tugas yang sama. VCC ke pin **5V** papan dan GND di dekat kabel hitam. DATA ke pin **D2** papan.

## step:warm-the-air

Tekan **Jalankan** dan buka **Monitor Serial**. Papan mencetak suhu dan kelembapan. Pilih sensor dan naikkan **Suhu** ke 30 °C. LED menyala.

## tip:warm-the-air

Tekan **Jalankan**, lalu pilih sensor dan naikkan **Suhu**.

## hint:needs-sensor

Seret **DHT22** atau **DHT11** dari laci **Komponen**.

## hint:short-circuit

Sisi + dan − tersambung langsung. Lepas kabel yang menyambungkannya.

## hint:vcc-not-to-5v

VCC sensor harus satu kolom dengan pin **5V** papan.

## hint:gnd-not-to-minus

GND sensor harus satu kolom dengan kabel hitam.

## hint:data-not-on-d2

DATA sensor harus satu kolom dengan pin **D2** papan.

## hint:no-reading

Papan belum mencetak pembacaan apa pun. Tekan **Jalankan**, tunggu beberapa detik, dan periksa ketiga kabel.

## hint:led-lit

Arus LED belum benar.

## hint:air-still-cool

LED gelap. Pilih sensor dan naikkan **Suhu** di atas 28 °C saat Rangkaian berjalan.

## deeper:dht11-or-dht22

DHT11 memberi derajat bulat, dari 0 sampai 50 °C, dan kelembapan 20 sampai 90 %. DHT22 memberi persepuluh derajat, dari −40 sampai 80 °C, dan kelembapan 0 sampai 100 %. Keduanya butuh dua detik di antara pembacaan. Program mereka memakai pustaka yang sama, tetapi kamu memberi tahu pustaka itu mana yang kamu punya.
