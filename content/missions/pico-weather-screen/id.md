<!-- Mission 109. Words only: the circuit and checks are in pico-weather-screen.json. -->

## title

Layar cuaca Pico dengan Python

## summary

Buat layar cuaca kecil: Program Python di papan gaya Pico membaca DHT22 dan menampilkannya di layar OLED.

## complete

Layar cuacamu berfungsi. Sebuah sensor, sebuah layar, dan beberapa baris Python: begitulah termostat di rumah menunjukkan keadaan ruangan.

## step:add-sensor

**Papan gaya Pico** sudah berisi Program **Python**. Pilih papannya untuk membacanya. Setiap dua detik, Program itu meminta suhu dan kelembapan (seberapa lembap udaranya) dari **DHT22**, lalu menampilkannya di layar.

Pertama, tambahkan **DHT22**. Sambungkan **VCC**-nya ke **3V3**, **DATA**-nya ke **GP15**, dan **GND**-nya ke **GND**.

## step:add-screen

Sekarang tambahkan **layar OLED**. Layar ini berbicara lewat **I2C**: dua kabel, **SDA** untuk data dan **SCL** untuk clock. Sambungkan **GND** ke **GND**, **VCC** ke **3V3**, **SCL** ke **GP5**, dan **SDA** ke **GP4**.

## step:run-it

Tekan **Jalankan**. Sebentar kemudian, layar menampilkan suhu dan kelembapan. Pilih DHT22 dan ubah **Suhu**-nya: dua detik kemudian layar ikut berubah.

## tip:run-it

Tekan **Jalankan** dan lihat layar OLED.

## hint:sensor-not-wired

DHT22 punya tiga kabel yang harus disambung: **VCC** ke **3V3**, **DATA** ke **GP15**, dan **GND** ke **GND**. Pin ketiganya dibiarkan kosong.

## hint:screen-not-wired

Layar butuh empat kabel: **GND** ke **GND**, **VCC** ke **3V3**, **SCL** ke **GP5**, dan **SDA** ke **GP4**. Pastikan SDA dan SCL tidak tertukar.

## hint:screen-blank

Layar belum menampilkan bacaan. Biarkan berjalan sebentar. Kalau tetap kosong, baca pesan error di bawah kode: pesan itu menyebut baris yang gagal.

## deeper:one-wire

DHT22 mengirim seluruh bacaannya lewat satu kabel DATA: 40 bit, yang terdiri dari pulsa pendek dan panjang. `sensor.measure()` meminta bacaan dan menerjemahkan pulsanya. Sensor butuh sekitar dua detik di antara bacaan, jadi Program menunggu dua detik.

## deeper:i2c

I2C membuat banyak komponen bisa memakai dua kabel yang sama. Setiap komponen punya alamat, dan layar menjawab di 0x3C. Program tidak pernah menyebutnya: `SSD1306_I2C` memakai 0x3C kecuali kamu memberinya alamat lain.
