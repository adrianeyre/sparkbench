## title

Bogstaver på et segmentdisplay

## summary

Syv segmenter kan kun tegne nogle få bogstaver. Et 14-segment-display kan stave rigtige ord. Få det til at sige COOL.

## complete

Displayet staver COOL. Fjorten segmenter pr. tegn er nok til hele alfabetet, og en lille chip bagpå, HT16K33, tager imod bogstaverne over I2C.

## step:add-display

Boardet har et **C**-program, der skriver fire bogstaver. Vælg boardet for at læse det.

Tilføj **14-segment-displayet**. Forbind **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## step:run-it

Tryk på **Kør**. Displayet staver **COOL**. Ændr et bogstav i Programmet, og kør det igen.

## tip:run-it

Tryk på **Kør**, og læs displayet.

## hint:needs-display

Træk et **14-segment-display** fra skuffen **Dele**.

## hint:display-not-wired

Displayet skal have fire ledninger: **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## hint:display-dark

Displayet er mørkt. Tjek, at **SDA** og **SCL** ikke er byttet om. Programmet leder efter det på adresse 0x70, så lad dens indstilling **Adresse** være.

## deeper:address

På I2C har hver del en adresse, som et husnummer. Dette display starter på 0x70, og dets loddepuder kan flytte det op til 0x77. Programmet skal spørge efter det rigtige nummer, ellers svarer ingen.
