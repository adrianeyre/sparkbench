## title

Regnbue på en ring med 16 LED-er

## summary

Gjør en ring med 16 adresserbare LED-er om til en regnbue som snurrer. Én datatråd bestemmer fargen på hver LED.

## complete

Regnbuen snurrer. Hver LED sender dataene videre til den neste, så én ledning når alle seksten. Alle adresserbare LED-deler fungerer på samme måte: bare antallet LED-er endrer seg.

## step:add-ring

En USB-forsyning gir 5 V til den røde skinnen, og kortet henter strømmen sin derfra. Kortet har et **C**-program som lager en regnbue. Velg kortet for å lese det.

Sett inn **RGB-LED-ring (16 lysdioder)** med en **330 Ω motstand** fra **D6** til **DIN**. Sett inn en **1000 µF kondensator** over skinnene. Koble **VCC** på ringen til **+** og **GND** til **−**.

## step:run-it

Trykk på **Kjør**. Alle seksten LED-er lyser, i alle regnbuens farger, og fargene snurrer rundt ringen.

## tip:run-it

Trykk på **Kjør** og se på ringen.

## hint:needs-ring

Dra en **RGB-LED-ring (16 lysdioder)** fra skuffen **Deler**.

## hint:ring-not-powered

Ringen trenger **VCC** på den røde **+**-skinnen og **GND** på den blå **−**-skinnen.

## hint:needs-capacitor

Sett inn en **1000 µF kondensator** over skinnene: **+** til **+**, **−** til **−**.

## hint:ring-dark

Ringen forblir mørk. Sjekk at **330 Ω motstanden** går fra **D6** til **DIN**, ikke til **DOUT**. Trykk deretter på **Kjør**.

## deeper:hue

Programmet velger en farge for hver LED etter fargetonen, et tall fra 0 til 255 som går rundt fargehjulet. LED 0 får starttallet, og hver neste LED får 16 mer. Hver gang rundt flytter starttallet seg litt, og regnbuen snurrer.
