## title

Knopmeter op een kleine OLED

## summary

Een knop stelt een getal in van 0 tot 1023. Toon het op een smalle OLED die maar 32 puntjes hoog is, met een balk die zich dienovereenkomstig vult.

## complete

Het kleine scherm volgt de knop. Elke OLED op deze bedrading zou werken: ze delen allemaal vier draden, voeding, massa, SCL en SDA, en het programma kiest de schermgrootte.

## step:add-oled

Het bord heeft een **C**-programma en een knop is al aangesloten op **A0**. Selecteer het bord om het programma te lezen.

Voeg een **OLED-scherm (128×32)** toe. Elke kleine OLED uit de lade **Onderdelen** kan, maar gebruik deze. Verbind **GND** met **GND**, **VCC** met **5V**, **SDA** met **A4** en **SCL** met **A5**.

## step:turn-it

Druk op **Start**. Het getal en de balk volgen de knop. Draai de knop helemaal open: de balk vult het scherm.

## tip:turn-it

Druk op **Start** en draai dan de knop open.

## hint:needs-oled

Sleep een **OLED-scherm (128×32)** uit de lade **Onderdelen**.

## hint:oled-not-wired

De OLED heeft vier draden nodig: **GND** naar **GND**, **VCC** naar **5V**, **SDA** naar **A4** en **SCL** naar **A5**.

## hint:oled-blank

Het scherm toont nog niets. Controleer of **SDA** en **SCL** niet verwisseld zijn en druk dan op **Start**.

## deeper:sizes

De OLED van 128×32 heeft 128 puntjes breed en 32 hoog: de helft van de hoogte van de gewone 128×64. Hij gebruikt dezelfde chip en dezelfde vier draden. Alleen het programma verandert: er staat 32 in plaats van 64.
