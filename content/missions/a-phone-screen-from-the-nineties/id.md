## title

Layar ponsel dari tahun sembilan puluhan

## summary

Layar Nokia 5110 kecil, abu-abu, dan sangat murah. Layar ini bekerja pada 3,3 V, jadi beri daya dari pin 3,3 V papan dan tampilkan sebuah judul.

## complete

Layar ponsel jadul itu bekerja. Layar ini punya 84 titik ke samping dan 48 ke bawah, dan hanya bekerja pada 3,3 V. Pin lampu latarnya adalah sebuah LED, jadi memakai 3,3 V yang sama.

## step:add-power

Papan ini punya Program **C** yang menulis sebuah judul. Pilih papan untuk membacanya.

Tambahkan layar **Nokia 5110**. Sambungkan **GND** ke **GND**. Sambungkan **VCC** dan **LIGHT** ke pin **3V3** papan, bukan **5V**. Lalu lima kabel sinyal. **SCK** ke **D13** dan **MOSI** ke **D11**. **CS** ke **D4**, **DC** ke **D5** dan **RES** ke **D3**.

## step:run-it

Tekan **Jalankan**. Judulnya muncul, dengan garis di bawahnya.

## tip:run-it

Tekan **Jalankan** dan perhatikan layarnya.

## hint:needs-screen

Seret layar **Nokia 5110** dari laci **Komponen**.

## hint:screen-not-powered

Layar butuh **GND** ke **GND**, dan **VCC** dan **LIGHT** keduanya ke **3V3**.

## hint:screen-not-wired

Periksa kelima kabel sinyal: **SCK** ke **D13**, **MOSI** ke **D11**, **CS** ke **D4**, **DC** ke **D5** dan **RES** ke **D3**.

## hint:screen-blank

Layar belum menampilkan judul. Layar butuh **3V3**, bukan **5V**, jadi periksa kabel dayanya. Lalu tekan **Jalankan**.

## deeper:voltage

Chip 5110 dibuat untuk 3,3 V. Pada 5 V chip ini bisa rusak. Papan ini juga memberi 5 V pada pin sinyalnya, yang diatasi pembuat sungguhan dengan resistor yang menurunkan sinyal. Simulator lebih ramah daripada aslinya.
