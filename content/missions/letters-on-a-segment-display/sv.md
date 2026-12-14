## title

Bokstäver på en segmentdisplay

## summary

Sju segment kan bara rita några få bokstäver. En 14-segmentsdisplay kan stava riktiga ord. Få den att säga COOL.

## complete

Displayen stavar COOL. Fjorton segment per tecken räcker till hela alfabetet, och en liten krets på baksidan, HT16K33, tar emot bokstäverna över I2C.

## step:add-display

Kortet har ett **C**-program som skriver fyra bokstäver. Markera kortet för att läsa det.

Lägg till **14-segmentsdisplayen**. Koppla **GND** till **GND**, **VCC** till **5V**, **SDA** till **A4** och **SCL** till **A5**.

## step:run-it

Tryck på **Kör**. Displayen stavar **COOL**. Ändra en bokstav i Programmet och kör det igen.

## tip:run-it

Tryck på **Kör** och läs av displayen.

## hint:needs-display

Dra en **14-segmentsdisplay** från lådan **Delar**.

## hint:display-not-wired

Displayen behöver fyra kablar: **GND** till **GND**, **VCC** till **5V**, **SDA** till **A4** och **SCL** till **A5**.

## hint:display-dark

Displayen är mörk. Kolla att **SDA** och **SCL** inte är ombytta. Programmet letar efter den på adress 0x70, så låt dess inställning **Adress** vara.

## deeper:address

På I2C har varje del en adress, som ett husnummer. Den här displayen börjar på 0x70, och dess lödplattor kan flytta den upp till 0x77. Programmet måste fråga efter rätt nummer, annars svarar ingen.
