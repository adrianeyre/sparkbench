## title

Hva en kortpinne gir

## summary

Hvert kort har en strømpinne med en bestemt spenning. Regn ut hva den gir en LED.

## question:uno-5v-current

5V-pinnen på et Uno-lignende kort mater en 330 Ω motstand og en rød LED, som tar omtrent 2 V. Hvor mye strøm går det?

## explain:uno-5v-current

Motstanden tar 5 V − 2 V = 3 V. Da er 3 V ÷ 330 Ω ≈ 9 mA.

## question:mega-5v-pin

5V-pinnen på et Mega-lignende kort mater en 330 Ω motstand og en LED. Hva er spenningen på 5V-pinnen?

## explain:mega-5v-pin

Regulatoren på kortet holder pinnen på 5 V. LED-en tar litt strøm, men regulatoren er sterk nok til at spenningen blir stående på 5 V.

## question:pico-w-3v3-current

3V3-pinnen på et Pico W-lignende kort mater en 220 Ω motstand og en rød LED, som tar omtrent 1,7 V. Hvor mye strøm går det?

## explain:pico-w-3v3-current

Motstanden tar 3,3 V − 1,7 V = 1,6 V. Da er 1,6 V ÷ 220 Ω ≈ 7 mA.

## question:esp32-s3-3v3-pin

3V3-pinnen på et ESP32-S3-lignende kort mater en 220 Ω motstand og en LED. Hva er spenningen på 3V3-pinnen?

## explain:esp32-s3-3v3-pin

Dette kortet går på 3,3 V, ikke 5 V. Regulatoren holder 3V3-pinnen på 3,3 V mens LED-en lyser.

## question:esp32-3v3-current

3V3-pinnen på et ESP32-lignende kort mater en 100 Ω motstand og en rød LED, som tar omtrent 1,8 V. Hvor mye strøm går det?

## explain:esp32-3v3-current

Motstanden tar 3,3 V − 1,8 V = 1,5 V. Da er 1,5 V ÷ 100 Ω = 15 mA.

## question:pro-mini-adapter-vcc

Et Pro Mini-aktig kort har ingen USB-kontakt, så en USB-seriell-adapter (med jumperen på 5 V) kobles til VCC- og GND-pinnene. Kortets VCC-pinne forsyner også en 330 Ω-motstand og en rød LED. Hvilken spenning er det på VCC-pinnen?

## explain:pro-mini-adapter-vcc

Adapteren gjør datamaskinens USB om til strøm og Serial for kortet. VCC-pinnen sender USB-ens 5 V videre, så kortets VCC ligger på omtrent 5 V mens LED-en lyser. Kortet dropper USB-brikken for å være lite, og du kobler til adapteren når du trenger den.
