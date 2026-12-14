## title

Garis warna di TFT kecil

## summary

TFT 1,8 inci menampilkan warna. Pasang kabelnya dan gambar tiga garis: merah, hijau, dan biru.

## complete

Tiga garis warna. Setiap titik mendapat 16 bit: lima untuk merah, enam untuk hijau, dan lima untuk biru. TFT kecil apa pun dengan pengkabelan ini melakukan pekerjaan yang sama, dan hanya pustaka Program yang berubah.

## step:add-power

Papan punya Program **C** yang menggambar garis-garisnya. Pilih papan untuk membacanya.

Tambahkan **TFT 1,8"**. TFT apa pun dari laci **Komponen** berbagi Pin ini, tetapi pakai yang ini. Sambungkan **GND** ke **GND**. Sambungkan **VCC** dan **LED** (lampu latar) ke **5V**. Lalu kelima kabel sinyal. **SCK** ke **D13** dan **MOSI** ke **D11**. **CS** ke **D10**, **DC** ke **D9** dan **RESET** ke **D8**.

## step:run-it

Tekan **Jalankan**. Tiga garis warna muncul: merah, hijau, dan biru.

## tip:run-it

Tekan **Jalankan** dan lihat TFT-nya.

## hint:needs-tft

Seret **TFT 1,8"** dari laci **Komponen**.

## hint:tft-not-powered

TFT butuh **GND** ke **GND**, serta **VCC** dan **LED** keduanya ke **5V**.

## hint:tft-not-wired

Periksa kelima kabel sinyal: **SCK** ke **D13**, **MOSI** ke **D11**, **CS** ke **D10**, **DC** ke **D9** dan **RESET** ke **D8**.

## hint:tft-blank

Layar belum menampilkan garis. Periksa bahwa **SCK** dan **MOSI** tidak tertukar, lalu tekan **Jalankan**.

## deeper:rgb565

Satu titik warna adalah 16 bit: 5 untuk merah, 6 untuk hijau, dan 5 untuk biru. Hijau mendapat bit tambahan karena mata kita paling pandai membedakan warna hijau. Itu menghasilkan 65.536 warna.
