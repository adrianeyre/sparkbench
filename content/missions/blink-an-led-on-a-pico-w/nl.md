## title

Een led laten knipperen op een Pico W

## summary

Een Pico W-achtig bord heeft wifi, en zijn eigen kleine led zit aan de wifi-chip. Sluit een tweede led aan op pin GP15 en kijk hoe de twee om de beurt branden.

## complete

De twee leds wisselen elkaar af. Het Programma op de Pico W zet zijn eigen led en pin GP15 elke halve seconde tegengesteld. De eigen led heeft geen pinnummer: hij zit op de wifi-chip, dus MicroPython noemt hem Pin("LED"). Jouw led heeft een weerstand nodig, want een pin kan zijn eigen stroom niet begrenzen.

## step:add-led

Het **Pico W-achtige bord** ligt op de **Werkbank** met zijn Programma geladen. Selecteer het en lees het Programma. Voeg een **weerstand** toe van pin **GP15** naar het lange pootje (de anode) van een **led**. Zet het korte pootje van de led in de kolom van de **GND**-pin van het bord. Druk op **Hint** om te zien waar ze heen gaan.

## step:run

Druk op **Start**. Kijk naar jouw led en de kleine op het bord. Ze wisselen elkaar af.

## tip:run

Druk op **Start** en kijk hoe de twee leds elkaar afwisselen.

## hint:needs-led

Sleep een **led** uit de la **Onderdelen**.

## hint:needs-resistor

Sleep een **weerstand** uit de la **Onderdelen**.

## hint:led-not-wired

De weerstand en de led moeten één pad vormen van de **GP15**-pin van het bord naar zijn **GND**-pin. Het lange pootje van de led (de anode) moet naar de weerstand wijzen.

## hint:led-dark

Druk op **Start** en wacht een seconde. De led gloeit zolang het bord GP15 hoog houdt.

## deeper:why-resistor

Een pin op het bord geeft 3,3 V. Een rode led laat ongeveer 2 V vallen, dus de weerstand neemt de rest:

$$ I = (3.3 V - 2 V) / 220 Ω ≈ 6 mA $$

Dat is helder genoeg en veilig. Een pin kan niet veel meer dan 12 mA geven, dus de weerstand houdt ook het bord tevreden.
