## title

Aanraakvlakken op een toetsenbord

## summary

Een MPR121 voelt een vinger in de buurt van een van twaalf vlakken, zonder bewegende delen. Een board toont de vlakken die je aanraakt.

## complete

Je aanraaktoetsenbord werkt. De MPR121-chip voelt de kleine verandering in elk vlak als een vinger dichterbij komt. Het board vraagt hem via I2C welke vlakken worden aangeraakt, print het nummer van elk vlak en laat de led branden zolang een vlak wordt aangeraakt.

## step:add-led

Het **aanraaktoetsenbord (MPR121)** ligt al op de Werkbank, verbonden met het board: VCC naar **3V3**, SDA naar **A4** en SCL naar **A5**. Voeg een rode **led** en een weerstand van 220 Ω toe om een aanraking te laten zien. De weerstand gaat van de **D13**-pin van het board naar het lange pootje van de led. Het korte pootje komt bij de zwarte draad.

## step:touch-a-pad

Druk op **Start**. Selecteer het toetsenbord en druk op **Aanraakvlak 5**. Het board print dat het vlak is aangeraakt, en de led brandt.

## tip:touch-a-pad

Druk op **Start**, selecteer dan het toetsenbord en druk op **Aanraakvlak 5**.

## hint:needs-led

Sleep een **led** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:keypad-sda-not-on-a4

De SDA-draad van het toetsenbord moet de **A4**-pin van het board bereiken. Hij zit er al aan: verplaats hem niet.

## hint:led-not-on-d13

De weerstand en de led moeten een keten vormen van de **D13**-pin van het board naar de zwarte draad. Het lange pootje van de led wijst naar de weerstand.

## hint:no-touch

Het board heeft geen aanraking gezien. Druk op **Start** en druk dan op **Aanraakvlak 5**.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:no-touch-seen

De led is donker. Druk op **Start**, selecteer het toetsenbord en druk op **Aanraakvlak 5**.

## deeper:capacitive-touch

Een vinger bij een vlak voegt er een klein beetje capaciteit aan toe. De MPR121 laadt en ontlaadt elk vlak vele malen per seconde en merkt de verandering op. Er hoeft niets ingedrukt te worden, en het vlak kan achter een dun laagje plastic zitten.
