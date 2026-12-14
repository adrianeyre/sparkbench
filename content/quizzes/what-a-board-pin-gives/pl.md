## title

Co daje pin płytki

## summary

Każda płytka ma pin zasilania o stałym napięciu. Oblicz, co daje diodzie LED.

## question:uno-5v-current

Pin 5V płytki w stylu Uno zasila rezystor 330 Ω i czerwoną diodę LED, na której spada około 2 V. Jaki prąd płynie?

## explain:uno-5v-current

Na rezystorze jest 5 V − 2 V = 3 V. Wtedy 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

Pin 5V płytki w stylu Mega zasila rezystor 330 Ω i diodę LED. Jakie napięcie jest na pinie 5V?

## explain:mega-5v-pin

Stabilizator płytki trzyma pin na 5 V. Dioda LED bierze trochę prądu, ale stabilizator jest dość mocny, by napięcie zostało na 5 V.

## question:pico-w-3v3-current

Pin 3V3 płytki w stylu Pico W zasila rezystor 220 Ω i czerwoną diodę LED, na której spada około 1,7 V. Jaki prąd płynie?

## explain:pico-w-3v3-current

Na rezystorze jest 3,3 V − 1,7 V = 1,6 V. Wtedy 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

Pin 3V3 płytki w stylu ESP32-S3 zasila rezystor 220 Ω i diodę LED. Jakie napięcie jest na pinie 3V3?

## explain:esp32-s3-3v3-pin

Ta płytka działa na 3,3 V, nie na 5 V. Jej stabilizator trzyma pin 3V3 na 3,3 V, gdy dioda LED świeci.

## question:esp32-3v3-current

Pin 3V3 płytki w stylu ESP32 zasila rezystor 100 Ω i czerwoną diodę LED, na której spada około 1,8 V. Jaki prąd płynie?

## explain:esp32-3v3-current

Na rezystorze jest 3,3 V − 1,8 V = 1,5 V. Wtedy 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Płytka typu Pro Mini nie ma gniazda USB, więc przejściówkę USB-szeregową (zworka na 5 V) podłącza się do jej pinów VCC i GND. Pin VCC płytki zasila też rezystor 330 Ω i czerwoną diodę LED. Jakie napięcie jest na pinie VCC?

## explain:pro-mini-adapter-vcc

Przejściówka zamienia USB komputera na zasilanie płytki i jej Serial. Jej pin VCC przekazuje 5 V z USB, więc VCC płytki ma około 5 V, gdy dioda świeci. Płytka nie ma układu USB, żeby była mała, a przejściówkę podłączasz, gdy jest potrzebna.
