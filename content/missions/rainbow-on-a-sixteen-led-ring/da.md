## title

Regnbue på en ring med 16 LED'er

## summary

Forvandl en ring af 16 adresserbare LED'er til en regnbue, der drejer rundt. Én datatråd bestemmer farven på hver LED.

## complete

Regnbuen drejer rundt. Hver LED sender dataene videre til den næste, så én ledning når alle seksten. Enhver adresserbar LED-del virker på samme måde: det er kun antallet af LED'er, der ændrer sig.

## step:add-ring

En USB-forsyning leverer 5 V til den røde skinne, og boardet henter sin strøm derfra. Boardet har et **C**-program, der laver en regnbue. Vælg boardet for at læse det.

Sæt **RGB-LED-ring (16 LED'er)** i med en **330 Ω modstand** fra **D6** til dens **DIN**. Sæt en **1000 µF kondensator** på tværs af skinnerne. Forbind ringens **VCC** til **+** og **GND** til **−**.

## step:run-it

Tryk på **Kør**. Alle seksten LED'er lyser i alle regnbuens farver, og farverne drejer rundt på ringen.

## tip:run-it

Tryk på **Kør** og se på ringen.

## hint:needs-ring

Træk en **RGB-LED-ring (16 LED'er)** fra skuffen **Dele**.

## hint:ring-not-powered

Ringen skal have **VCC** på den røde **+**-skinne og **GND** på den blå **−**-skinne.

## hint:needs-capacitor

Sæt en **1000 µF kondensator** på tværs af skinnerne: **+** til **+**, **−** til **−**.

## hint:ring-dark

Ringen forbliver mørk. Tjek, at **330 Ω modstanden** går fra **D6** til **DIN**, ikke til **DOUT**. Tryk derefter på **Kør**.

## deeper:hue

Programmet vælger en farve til hver LED ud fra dens farvetone, et tal fra 0 til 255, der går rundt på farvehjulet. LED 0 får starttallet, og hver næste LED får 16 mere. Hver gang rundt flytter starttallet sig lidt, og regnbuen drejer.
