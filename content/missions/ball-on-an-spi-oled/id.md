## title

Bola di OLED SPI

## summary

OLED ini punya tujuh pin, bukan empat. Sambungkan ke pin SPI papan lalu gulirkan bola melintasi layar.

## complete

Bolanya menggelinding. SPI memakai satu kabel jam dan satu kabel data, ditambah tiga lagi: satu untuk memilih layar, satu untuk bilang "ini perintah atau titik", dan satu untuk mengatur ulang. SPI lebih cepat daripada I2C, tetapi butuh lebih banyak kabel.

## step:add-power

Papan punya Program **C** yang menggulirkan bola. Pilih papan untuk membacanya.

Tambahkan **Layar OLED (SPI, 7 pin)**. Sambungkan **GND** ke **GND** dan **VCC** ke **5V**. Lalu lima kabel sinyal. **SCK** (jam) ke **D13** dan **MOSI** (data) ke **D11**. **CS** ke **D10**, **DC** ke **D9**, dan **RES** ke **D8**.

## step:run-it

Tekan **Jalankan**. Bola menggelinding melintasi layar.

## tip:run-it

Tekan **Jalankan** dan perhatikan OLED-nya.

## hint:needs-oled

Seret **Layar OLED (SPI, 7 pin)** dari laci **Komponen**.

## hint:oled-not-powered

OLED butuh **GND** di **GND** dan **VCC** di **5V**.

## hint:oled-not-wired

Periksa kelima kabel sinyal: **SCK** ke **D13**, **MOSI** ke **D11**, **CS** ke **D10**, **DC** ke **D9**, dan **RES** ke **D8**.

## hint:oled-blank

Layar belum menampilkan apa pun. Periksa apakah **SCK** dan **MOSI** tidak tertukar, lalu tekan **Jalankan**.

## deeper:spi

Pada SPI, papan sebagai master mengirim bit lewat MOSI, dan satu denyut di SCK berarti "baca satu sekarang". Chip select, CS, menjadi rendah untuk membangunkan hanya layar ini, jadi beberapa komponen bisa berbagi SCK dan MOSI.
