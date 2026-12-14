## title

Wat een boardpin geeft

## summary

Elk board heeft een voedingspin met een vaste spanning. Bereken wat hij aan een led geeft.

## question:uno-5v-current

De 5V-pin van een board in Uno-stijl voedt een weerstand van 330 Ω en een rode led, waarover ongeveer 2 V valt. Welke stroom loopt er?

## explain:uno-5v-current

De weerstand neemt 5 V − 2 V = 3 V. Dan is 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

De 5V-pin van een board in Mega-stijl voedt een weerstand van 330 Ω en een led. Hoeveel spanning staat er op de 5V-pin?

## explain:mega-5v-pin

De regelaar van het board houdt de pin op 5 V. De led neemt een beetje stroom, maar de regelaar is sterk genoeg om de spanning op 5 V te houden.

## question:pico-w-3v3-current

De 3V3-pin van een board in Pico W-stijl voedt een weerstand van 220 Ω en een rode led, waarover ongeveer 1,7 V valt. Welke stroom loopt er?

## explain:pico-w-3v3-current

De weerstand neemt 3,3 V − 1,7 V = 1,6 V. Dan is 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

De 3V3-pin van een board in ESP32-S3-stijl voedt een weerstand van 220 Ω en een led. Hoeveel spanning staat er op de 3V3-pin?

## explain:esp32-s3-3v3-pin

Dit board werkt op 3,3 V, niet op 5 V. De regelaar houdt de 3V3-pin op 3,3 V terwijl de led brandt.

## question:esp32-3v3-current

De 3V3-pin van een board in ESP32-stijl voedt een weerstand van 100 Ω en een rode led, waarover ongeveer 1,8 V valt. Welke stroom loopt er?

## explain:esp32-3v3-current

De weerstand neemt 3,3 V − 1,8 V = 1,5 V. Dan is 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Een Pro Mini-achtig bord heeft geen USB-aansluiting, dus een USB-serieel-adapter (jumper op 5 V) gaat in de pinnen VCC en GND. De VCC-pin van het bord voedt ook een weerstand van 330 Ω en een rode led. Welke spanning staat er op de VCC-pin?

## explain:pro-mini-adapter-vcc

De adapter maakt van de USB van de computer de voeding en de Serial van het bord. Zijn VCC-pin geeft de 5 V van de USB door, dus de VCC van het bord staat op ongeveer 5 V terwijl de led brandt. Het bord laat de USB-chip weg om klein te blijven, en je steekt de adapter erin als je hem nodig hebt.
