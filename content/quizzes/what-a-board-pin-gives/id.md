## title

Apa yang diberikan pin papan

## summary

Setiap papan punya pin daya dengan tegangan tertentu. Hitung apa yang diberikannya ke sebuah LED.

## question:uno-5v-current

Pin 5V papan bergaya Uno memberi daya ke resistor 330 Ω dan LED merah yang menjatuhkan sekitar 2 V. Berapa arus yang mengalir?

## explain:uno-5v-current

Resistor mendapat 5 V − 2 V = 3 V. Lalu 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

Pin 5V papan bergaya Mega memberi daya ke resistor 330 Ω dan sebuah LED. Berapa tegangan pada pin 5V?

## explain:mega-5v-pin

Regulator papan menahan pin pada 5 V. LED mengambil sedikit arus, tetapi regulatornya cukup kuat sehingga tegangan tetap 5 V.

## question:pico-w-3v3-current

Pin 3V3 papan bergaya Pico W memberi daya ke resistor 220 Ω dan LED merah yang menjatuhkan sekitar 1,7 V. Berapa arus yang mengalir?

## explain:pico-w-3v3-current

Resistor mendapat 3,3 V − 1,7 V = 1,6 V. Lalu 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

Pin 3V3 papan bergaya ESP32-S3 memberi daya ke resistor 220 Ω dan sebuah LED. Berapa tegangan pada pin 3V3?

## explain:esp32-s3-3v3-pin

Papan ini bekerja pada 3,3 V, bukan 5 V. Regulatornya menahan pin 3V3 pada 3,3 V selagi LED menyala.

## question:esp32-3v3-current

Pin 3V3 papan bergaya ESP32 memberi daya ke resistor 100 Ω dan LED merah yang menjatuhkan sekitar 1,8 V. Berapa arus yang mengalir?

## explain:esp32-3v3-current

Resistor mendapat 3,3 V − 1,8 V = 1,5 V. Lalu 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Papan gaya Pro Mini tidak punya soket USB, jadi adaptor USB-serial (jumpernya di 5 V) dicolokkan ke pin VCC dan GND-nya. Pin VCC papan itu juga memberi daya ke resistor 330 Ω dan LED merah. Berapa tegangan di pin VCC?

## explain:pro-mini-adapter-vcc

Adaptor mengubah USB komputer menjadi daya papan dan Serial-nya. Pin VCC-nya meneruskan 5 V dari USB, jadi VCC papan sekitar 5 V selagi LED menyala. Papan ini tidak memakai cip USB agar tetap kecil, dan kamu mencolokkan adaptor saat memerlukannya.
