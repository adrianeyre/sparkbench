## title

Sveip over en bevegelsessensor

## summary

En APDS-9960 ser en hånd som sveiper forbi. Et kort gjør hvert sveip om til en tent LED.

## complete

Bevegelsessensoren din virker. APDS-9960 har fire bittesmå lyssensorer som ser en hånd passere. Kortet spør den over I2C hvilken vei hånden gikk, skriver ut svaret og tenner den LED-en. Den går på 3,3 V, så VCC kobles til pinne 3V3 på kortet.

## step:add-sensor

Legg til en **APDS-9960 bevegelsessensor**. VCC går til pinne **3V3** på kortet, **ikke** 5V-pinnen, som kan skade den. GND går ved den svarte ledningen, SDA til **A4** og SCL til **A5**.

## step:swipe-left

Trykk **Kjør**. Velg sensoren og trykk **Sveip til venstre**. Kortet skriver ut Left og den gule LED-en lyser.

## tip:swipe-left

Trykk **Kjør**, velg så sensoren og trykk **Sveip til venstre**.

## hint:needs-sensor

Dra en **APDS-9960 bevegelsessensor** fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:vcc-not-to-3v3

VCC på sensoren må dele kolonne med pinne **3V3** på kortet.

## hint:gnd-not-to-minus

GND på sensoren må dele kolonne med den svarte ledningen.

## hint:sda-not-on-a4

SDA på sensoren må dele kolonne med pinne **A4** på kortet.

## hint:scl-not-on-a5

SCL på sensoren må dele kolonne med pinne **A5** på kortet.

## hint:no-swipe

Kortet har ikke sett noe sveip. Trykk **Kjør**, og trykk så **Sveip til venstre**.

## hint:left-lit

Strømmen i den gule LED-en er ikke riktig ennå.

## hint:no-swipe-seen

Den gule LED-en er mørk. Trykk **Kjør**, velg sensoren og trykk **Sveip til venstre**.

## deeper:more-than-gestures

APDS-9960 har fire jobber. Den leser bevegelser, hvor nær en hånd er, fargen foran den og lyset i rommet. Hver av dem er en egen stimulus på delen. Dette oppdraget bruker bare bevegelsene.
