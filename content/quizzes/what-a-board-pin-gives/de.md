## title

Was ein Board-Pin liefert

## summary

Jedes Board hat einen Strom-Pin mit einer festen Spannung. Berechne, was er einer LED gibt.

## question:uno-5v-current

Der 5V-Pin eines Boards im Uno-Stil speist einen 330-Ω-Widerstand und eine rote LED, an der etwa 2 V abfallen. Welcher Strom fließt?

## explain:uno-5v-current

Am Widerstand liegen 5 V − 2 V = 3 V. Dann ist 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

Der 5V-Pin eines Boards im Mega-Stil speist einen 330-Ω-Widerstand und eine LED. Welche Spannung liegt am 5V-Pin?

## explain:mega-5v-pin

Der Spannungsregler des Boards hält den Pin auf 5 V. Die LED zieht etwas Strom, aber der Regler ist stark genug, dass die Spannung bei 5 V bleibt.

## question:pico-w-3v3-current

Der 3V3-Pin eines Boards im Pico-W-Stil speist einen 220-Ω-Widerstand und eine rote LED, an der etwa 1,7 V abfallen. Welcher Strom fließt?

## explain:pico-w-3v3-current

Am Widerstand liegen 3,3 V − 1,7 V = 1,6 V. Dann ist 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

Der 3V3-Pin eines Boards im ESP32-S3-Stil speist einen 220-Ω-Widerstand und eine LED. Welche Spannung liegt am 3V3-Pin?

## explain:esp32-s3-3v3-pin

Dieses Board läuft mit 3,3 V, nicht mit 5 V. Sein Regler hält den 3V3-Pin auf 3,3 V, während die LED leuchtet.

## question:esp32-3v3-current

Der 3V3-Pin eines Boards im ESP32-Stil speist einen 100-Ω-Widerstand und eine rote LED, an der etwa 1,8 V abfallen. Welcher Strom fließt?

## explain:esp32-3v3-current

Am Widerstand liegen 3,3 V − 1,8 V = 1,5 V. Dann ist 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Eine Platine im Pro-Mini-Stil hat keine USB-Buchse, darum wird ein USB-Seriell-Adapter (Jumper auf 5 V) an ihre Pins VCC und GND gesteckt. Der VCC-Pin der Platine speist außerdem einen 330-Ω-Widerstand und eine rote LED. Welche Spannung liegt am VCC-Pin?

## explain:pro-mini-adapter-vcc

Der Adapter macht aus dem USB des Computers die Versorgung der Platine und ihre serielle Verbindung (Serial). Sein VCC-Pin gibt die 5 V vom USB weiter, also liegt VCC der Platine bei etwa 5 V, während die LED leuchtet. Die Platine lässt den USB-Chip weg, um klein zu bleiben, und du steckst den Adapter an, wenn du ihn brauchst.
