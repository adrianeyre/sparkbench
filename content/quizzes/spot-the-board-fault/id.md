## title

Temukan kerusakan papan

## summary

Setiap papan menyalakan LED dari pin 3,3 V atau 5 V miliknya sendiri. Temukan apa yang salah.

## question:uno-led-backwards

Papan mirip Uno memberi daya LED dari pin 5V-nya. LED tetap gelap. Mengapa?

## hint:uno-led-backwards

Periksa arah pemasangan LED.

## explain:uno-led-backwards

LED hanya meloloskan arus satu arah. Kaki panjangnya (anoda) harus menghadap pin 5V. Balikkan, maka LED menyala.

## question:pico-w-loose-resistor

Papan mirip Pico W memberi daya LED dari pin 3V3-nya. LED tetap gelap. Apa yang salah?

## hint:pico-w-loose-resistor

Lihat ke mana kaki resistor pergi.

## explain:pico-w-loose-resistor

Satu kaki resistor ada di kolom sendirian, jadi tidak terhubung ke apa pun. Dengan celah di rangkaian, tidak ada arus mengalir. Tekan kaki itu ke kolom yang sama dengan kabel dari pin 3V3.

## question:esp32-s3-tiny-resistor

Papan mirip ESP32-S3 memberi daya LED hijau dari pin 3V3-nya lewat resistor yang sangat kecil. Apa yang salah?

## hint:esp32-s3-tiny-resistor

Berapa hambatan yang dimiliki LED untuk membatasi arusnya?

## explain:esp32-s3-tiny-resistor

Resistor 1 Ω hampir tidak membatasi arus. LED menarik jauh lebih banyak daripada yang sanggup ditahannya, lalu terbakar. Beberapa ratus ohm menjaganya tetap aman.

## question:nodemcu-led-short

Papan mirip NodeMCU memberi daya LED dari pin 3V3-nya. LED tetap gelap. Apa yang salah?

## hint:nodemcu-led-short

Lihat kaki LED.

## explain:nodemcu-led-short

Kaki pendek LED ada di kolom sendirian, jadi tidak terhubung ke apa pun dan rangkaian terputus. Tekan ke kolom yang sama dengan kabel GND papan.
