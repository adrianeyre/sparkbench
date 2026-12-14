## title

Farvebjælker på en lille TFT

## summary

Den 1,8 tommer store TFT viser farver. Slut den til og tegn tre bjælker: rød, grøn og blå.

## complete

Tre bjælker i farver. Hver prik får 16 bit: fem til rød, seks til grøn og fem til blå. Enhver lille TFT på denne ledningsføring gør det samme, og kun Programmets bibliotek ændrer sig.

## step:add-power

Boardet har et **C**-Program, der tegner bjælkerne. Vælg boardet for at læse det.

Tilføj **1,8" TFT**. Alle TFT'er fra skuffen **Dele** har de samme Pins, men brug denne. Forbind **GND** med **GND**. Forbind **VCC** og **LED** (baggrundslyset) med **5V**. Så de fem signalledninger. **SCK** går til **D13** og **MOSI** til **D11**. **CS** går til **D10**, **DC** til **D9** og **RESET** til **D8**.

## step:run-it

Tryk på **Kør**. Tre bjælker i farver dukker op: rød, grøn og blå.

## tip:run-it

Tryk på **Kør** og se på TFT'en.

## hint:needs-tft

Træk en **1,8" TFT** fra skuffen **Dele**.

## hint:tft-not-powered

TFT'en skal have **GND** på **GND**, og både **VCC** og **LED** på **5V**.

## hint:tft-not-wired

Tjek de fem signalledninger: **SCK** til **D13**, **MOSI** til **D11**, **CS** til **D10**, **DC** til **D9** og **RESET** til **D8**.

## hint:tft-blank

Skærmen viser ingen bjælker endnu. Tjek, at **SCK** og **MOSI** ikke er byttet om, og tryk så på **Kør**.

## deeper:rgb565

En farveprik er 16 bit: 5 til rød, 6 til grøn og 5 til blå. Grøn får den ekstra bit, fordi vores øjne er bedst til at kende forskel på grønne nuancer. Det giver 65.536 farver.
