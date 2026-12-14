## title

Bokstaver på et segmentdisplay

## summary

Sju segmenter kan bare tegne noen få bokstaver. Et 14-segmentdisplay kan stave ekte ord. Få det til å si COOL.

## complete

Displayet staver COOL. Fjorten segmenter per tegn er nok til hele alfabetet, og en liten brikke på baksiden, HT16K33, tar imot bokstavene over I2C.

## step:add-display

Kortet har et **C**-program som skriver fire bokstaver. Velg kortet for å lese det.

Legg til **14-segmentdisplayet**. Koble **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## step:run-it

Trykk **Kjør**. Displayet staver **COOL**. Endre en bokstav i programmet og kjør det igjen.

## tip:run-it

Trykk **Kjør** og les av displayet.

## hint:needs-display

Dra et **14-segmentdisplay** fra skuffen **Deler**.

## hint:display-not-wired

Displayet trenger fire ledninger: **GND** til **GND**, **VCC** til **5V**, **SDA** til **A4** og **SCL** til **A5**.

## hint:display-dark

Displayet er mørkt. Sjekk at **SDA** og **SCL** ikke er byttet om. Programmet leter etter det på adresse 0x70, så la innstillingen **Adresse** stå i fred.

## deeper:address

På I2C har hver del en adresse, som et husnummer. Dette displayet starter på 0x70, og loddeputene kan flytte det opp til 0x77. Programmet må spørre etter riktig nummer, ellers svarer ingen.
