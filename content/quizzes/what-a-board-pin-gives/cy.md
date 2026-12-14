## title

Beth mae pin bwrdd yn ei roi

## summary

Mae gan bob bwrdd bin pŵer ar foltedd penodol. Cyfrifwch beth mae'n ei roi i LED.

## question:uno-5v-current

Mae pin 5V bwrdd tebyg i Uno yn bwydo gwrthydd 330 Ω a LED coch, sy'n gollwng tua 2 V. Pa gerrynt sy'n llifo?

## explain:uno-5v-current

Mae'r gwrthydd yn cymryd 5 V − 2 V = 3 V. Yna 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

Mae pin 5V bwrdd tebyg i Mega yn bwydo gwrthydd 330 Ω a LED. Beth yw'r foltedd ar y pin 5V?

## explain:mega-5v-pin

Mae rheolydd y bwrdd yn dal y pin ar 5 V. Mae'r LED yn cymryd ychydig o gerrynt, ond mae'r rheolydd yn ddigon cryf i'r foltedd aros ar 5 V.

## question:pico-w-3v3-current

Mae pin 3V3 bwrdd tebyg i Pico W yn bwydo gwrthydd 220 Ω a LED coch, sy'n gollwng tua 1.7 V. Pa gerrynt sy'n llifo?

## explain:pico-w-3v3-current

Mae'r gwrthydd yn cymryd 3.3 V − 1.7 V = 1.6 V. Yna 1.6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

Mae pin 3V3 bwrdd tebyg i ESP32-S3 yn bwydo gwrthydd 220 Ω a LED. Beth yw'r foltedd ar y pin 3V3?

## explain:esp32-s3-3v3-pin

Mae'r bwrdd hwn yn rhedeg ar 3.3 V, nid 5 V. Mae ei reolydd yn dal y pin 3V3 ar 3.3 V tra bo'r LED yn tywynnu.

## question:esp32-3v3-current

Mae pin 3V3 bwrdd tebyg i ESP32 yn bwydo gwrthydd 100 Ω a LED coch, sy'n gollwng tua 1.8 V. Pa gerrynt sy'n llifo?

## explain:esp32-3v3-current

Mae'r gwrthydd yn cymryd 3.3 V − 1.8 V = 1.5 V. Yna 1.5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Does gan fwrdd arddull Pro Mini ddim soced USB, felly mae addasydd USB-cyfresol (ei siwmper ar 5 V) yn plygio i'w binnau VCC a GND. Mae pin VCC y bwrdd hefyd yn bwydo gwrthydd 330 Ω a LED coch. Pa foltedd sydd ar y pin VCC?

## explain:pro-mini-adapter-vcc

Mae'r addasydd yn troi USB y cyfrifiadur yn bŵer y bwrdd a'i Serial. Mae ei bin VCC yn pasio 5 V yr USB ymlaen, felly mae VCC y bwrdd tua 5 V tra bo'r LED yn tywynnu. Mae'r bwrdd yn gadael y sglodyn USB allan i aros yn fach, ac rydych chi'n plygio'r addasydd i mewn pan fydd ei angen.
