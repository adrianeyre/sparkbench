## title

Hvad et boardben giver

## summary

Hvert board har et strømben med en bestemt spænding. Find ud af, hvad det giver en LED.

## question:uno-5v-current

5V-benet på et Uno-lignende board forsyner en modstand på 330 Ω og en rød LED, der taber omkring 2 V. Hvilken strøm løber der?

## explain:uno-5v-current

Modstanden tager 5 V − 2 V = 3 V. Så er 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

5V-benet på et Mega-lignende board forsyner en modstand på 330 Ω og en LED. Hvilken spænding er der på 5V-benet?

## explain:mega-5v-pin

Boardets regulator holder benet på 5 V. LED'en tager lidt strøm, men regulatoren er stærk nok til, at spændingen bliver ved 5 V.

## question:pico-w-3v3-current

3V3-benet på et Pico W-lignende board forsyner en modstand på 220 Ω og en rød LED, der taber omkring 1,7 V. Hvilken strøm løber der?

## explain:pico-w-3v3-current

Modstanden tager 3,3 V − 1,7 V = 1,6 V. Så er 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

3V3-benet på et ESP32-S3-lignende board forsyner en modstand på 220 Ω og en LED. Hvilken spænding er der på 3V3-benet?

## explain:esp32-s3-3v3-pin

Dette board kører på 3,3 V, ikke 5 V. Dets regulator holder 3V3-benet på 3,3 V, mens LED'en lyser.

## question:esp32-3v3-current

3V3-benet på et ESP32-lignende board forsyner en modstand på 100 Ω og en rød LED, der taber omkring 1,8 V. Hvilken strøm løber der?

## explain:esp32-3v3-current

Modstanden tager 3,3 V − 1,8 V = 1,5 V. Så er 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Et Pro Mini-agtigt board har intet USB-stik, så en USB-seriel-adapter (med jumperen på 5 V) sættes i dets VCC- og GND-ben. Boardets VCC-ben forsyner også en 330 Ω-modstand og en rød LED. Hvilken spænding er der på VCC-benet?

## explain:pro-mini-adapter-vcc

Adapteren gør computerens USB til boardets strøm og dets Serial. Dens VCC-ben sender USB'ens 5 V videre, så boardets VCC ligger på omkring 5 V, mens LED'en lyser. Boardet udelader USB-chippen for at forblive lille, og du sætter adapteren i, når du har brug for den.
