## title

Lees een lichtmeter uit

## summary

Een BH1750-lichtmeter vertelt een board hoe helder het is, in lux, via twee draden. Maak er een nachtlampje mee.

## complete

Je lichtmeter werkt. De BH1750 meet het licht en stuurt een getal naar het board via I2C, met de pins SDA en SCL. Het board print de lux. Als het licht onder 50 lx komt, laat het programma van het board de led branden, als een nachtlampje.

## step:add-meter

Voeg een **BH1750**-lichtmeter toe. Zijn VCC-pin gaat naar de **5V**-pin van het board en zijn GND-pin bij de zwarte draad. Zijn SDA gaat naar **A4** van het board en zijn SCL naar **A5**. Het board voert zijn programma al uit.

## step:read-light

Druk op **Start**. Het board print het lichtniveau. Selecteer dan de lichtmeter en verlaag het **Lichtniveau** naar 20 lx. De led gaat aan.

## tip:read-light

Druk op **Start**, selecteer dan de lichtmeter en schuif het **Lichtniveau** omlaag.

## hint:needs-meter

Sleep een **BH1750** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:vcc-not-to-5v

De VCC van de lichtmeter moet in dezelfde kolom zitten als de **5V**-pin van het board.

## hint:gnd-not-to-minus

De GND van de lichtmeter moet in dezelfde kolom zitten als de zwarte draad.

## hint:sda-not-on-a4

De SDA van de lichtmeter moet in dezelfde kolom zitten als de **A4**-pin van het board.

## hint:scl-not-on-a5

De SCL van de lichtmeter moet in dezelfde kolom zitten als de **A5**-pin van het board.

## hint:no-reading

Het board heeft geen lichtmeting geprint. Druk op **Start** en controleer de vier draden van de lichtmeter.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:light-still-bright

De led is donker. Selecteer de lichtmeter en verlaag het **Lichtniveau** onder 50 lx terwijl de Schakeling loopt.

## deeper:lux-scale

Lux meet hoeveel licht er op een oppervlak valt. Een donkere kamer is ongeveer 1 lx, een woonkamer ongeveer 100 lx, een kantoor ongeveer 500 lx en felle zon meer dan 50 000 lx. Een LDR geeft alleen een veranderende weerstand, maar de BH1750 geeft een getal in echte eenheden, berekend in de chip.
