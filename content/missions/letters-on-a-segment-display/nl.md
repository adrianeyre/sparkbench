## title

Letters op een segmentdisplay

## summary

Zeven segmenten kunnen maar een paar letters tekenen. Een 14-segmentdisplay kan echte woorden spellen. Laat het COOL zeggen.

## complete

Het display spelt COOL. Veertien segmenten per teken is genoeg voor het hele alfabet, en een kleine chip aan de achterkant, de HT16K33, neemt de letters over I2C aan.

## step:add-display

Het bord heeft een **C**-programma dat vier letters schrijft. Selecteer het bord om het te lezen.

Voeg het **14-segmentdisplay** toe. Verbind **GND** met **GND**, **VCC** met **5V**, **SDA** met **A4** en **SCL** met **A5**.

## step:run-it

Druk op **Start**. Het display spelt **COOL**. Verander een letter in het programma en start het opnieuw.

## tip:run-it

Druk op **Start** en lees het display.

## hint:needs-display

Sleep een **14-segmentdisplay** uit de lade **Onderdelen**.

## hint:display-not-wired

Het display heeft vier draden nodig: **GND** naar **GND**, **VCC** naar **5V**, **SDA** naar **A4** en **SCL** naar **A5**.

## hint:display-dark

Het display is donker. Controleer of **SDA** en **SCL** niet verwisseld zijn. Het programma zoekt het op adres 0x70, dus laat de instelling **Adres** met rust.

## deeper:address

Bij I2C heeft elk onderdeel een adres, zoals een huisnummer. Dit display begint op 0x70 en zijn soldeerpads kunnen het verschuiven tot 0x77. Het programma moet naar het juiste nummer vragen, anders antwoordt niemand.
