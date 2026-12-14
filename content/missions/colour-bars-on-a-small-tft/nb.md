## title

Fargestolper på en liten TFT

## summary

Den 1,8 tommer store TFT-en viser farger. Koble den opp og tegn tre stolper: rød, grønn og blå.

## complete

Tre fargestolper. Hver prikk får 16 biter: fem til rød, seks til grønn og fem til blå. Hvilken som helst liten TFT med denne koblingen gjør den samme jobben, og bare Programmets bibliotek endrer seg.

## step:add-power

Kortet har et **C**-Program som tegner stolpene. Velg kortet for å lese det.

Legg til **1,8" TFT**. Alle TFT-er fra skuffen **Deler** har de samme pinnene, men bruk denne. Koble **GND** til **GND**. Koble **VCC** og **LED** (bakgrunnslyset) til **5V**. Så de fem signalledningene. **SCK** går til **D13** og **MOSI** til **D11**. **CS** går til **D10**, **DC** til **D9** og **RESET** til **D8**.

## step:run-it

Trykk på **Kjør**. Tre fargestolper dukker opp: rød, grønn og blå.

## tip:run-it

Trykk på **Kjør** og se på TFT-en.

## hint:needs-tft

Dra en **1,8" TFT** fra skuffen **Deler**.

## hint:tft-not-powered

TFT-en trenger **GND** på **GND**, og både **VCC** og **LED** på **5V**.

## hint:tft-not-wired

Sjekk de fem signalledningene: **SCK** til **D13**, **MOSI** til **D11**, **CS** til **D10**, **DC** til **D9** og **RESET** til **D8**.

## hint:tft-blank

Skjermen viser ingen stolper ennå. Sjekk at **SCK** og **MOSI** ikke er byttet om, og trykk så på **Kjør**.

## deeper:rgb565

En fargeprikk er 16 biter: 5 til rød, 6 til grønn og 5 til blå. Grønn får den ekstra biten fordi øynene våre er best til å skille mellom grønne nyanser. Det gir 65 536 farger.
