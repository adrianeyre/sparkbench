## title

Find et hjerteslag

## summary

En MAX30102 sender lys ind i en fingerspids og ser det dæmpes ved hvert hjerteslag. Et board tæller slagene.

## complete

Din pulsmåler virker. Blod optager mere lys, hver gang hjertet presser det gennem din finger. MAX30102 sender lysmålingerne til boardet over I2C. Boardet finder dalene, måler tiden mellem dem og skriver slag i minuttet.

## step:add-sensor

Tilføj en **MAX30102 pulssensor**. Dens VIN går til boardets **5V**-ben og dens GND ved den sorte ledning. Dens SDA går til **A4** og dens SCL til **A5**.

## step:put-a-finger-on

Tryk på **Kør** og åbn **Serial-monitor**. Vælg sensoren og slå **Finger på sensoren** til. Efter nogle slag skriver boardet slag i minuttet.

## tip:put-a-finger-on

Tryk på **Kør**, vælg derefter sensoren og slå **Finger på sensoren** til.

## hint:needs-sensor

Træk en **MAX30102 pulssensor** fra skuffen **Dele**.

## hint:short-circuit

Plus- og minussiden er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:vin-not-to-5v

Sensorens VIN skal dele kolonne med boardets **5V**-ben.

## hint:gnd-not-to-minus

Sensorens GND skal dele kolonne med den sorte ledning.

## hint:sda-not-on-a4

Sensorens SDA skal dele kolonne med boardets **A4**-ben.

## hint:scl-not-on-a5

Sensorens SCL skal dele kolonne med boardets **A5**-ben.

## hint:no-beats

Boardet har ikke fundet et slag endnu. Tryk på **Kør**, slå **Finger på sensoren** til og vent nogle sekunder.

## deeper:red-and-infrared

MAX30102 har en rød LED og en infrarød LED. Blod, der bærer ilt, optager dem forskelligt. Hvis man sammenligner de to målinger, kan man se, hvor meget ilt blodet bærer. Denne mission tæller kun slag ud fra det infrarøde lys.
