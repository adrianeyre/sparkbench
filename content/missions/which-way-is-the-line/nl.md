<!-- Mission 116. Words only: the circuit and checks are in which-way-is-the-line.json. -->

## title

Welke kant is de lijn?

## summary

Zet een lijnsensorrij onder de robot. Die ziet aan welke kant de zwarte lijn ligt, en de robot draait ernaartoe.

## complete

Je robot vond de lijn en volgde hem tot het eind. Aan het begin zag alleen de sensor links van het midden de tape. Het programma zette het linkerwiel stil, dus draaide de robot naar links de lijn op.

## step:add-array

Voeg de **lijnsensorrij met 5 kanalen** toe. De vijf sensoren zitten op een rij onder de voorkant van de robot. Elke uitgang wordt HIGH boven een zwarte lijn. De draden naar het bord zitten er al.

## step:find-the-line

Open de **Arena** en druk op **Start**. De robot begint net rechts van de lijn. Hij moet naar links de lijn op draaien en hem dan volgen tot de doelzone aan het eind.

## tip:find-the-line

Kies **Arena** boven de Werkbank en druk dan op **Start**. Start je op de Werkbank, dan blijft de robot opgekrikt en kan hij niet rijden. Gebeurt dat, druk dan op **Reset** en start opnieuw in de Arena.

## hint:needs-array

Voeg de lijnsensorrij met 5 kanalen toe uit de onderdelenlade.

## hint:array-unpowered

De VCC van de rij moet verbonden zijn met de 5V van het bord. Zet de rij waar de doorzichtige hint hem laat zien.

## hint:left-not-on-board

Uitgang D2 van de rij moet verbonden zijn met pin 3 van het bord. Zet de rij waar de doorzichtige hint hem laat zien.

## hint:middle-not-on-board

Uitgang D3 van de rij moet verbonden zijn met pin 10 van het bord. Zet de rij waar de doorzichtige hint hem laat zien.

## hint:right-not-on-board

Uitgang D4 van de rij moet verbonden zijn met pin 11 van het bord. Zet de rij waar de doorzichtige hint hem laat zien.

## hint:missed-the-end

De robot kwam niet bij het eind van de lijn. Kijk of je in de Arena hebt gestart.

## hint:lost-the-line

De robot reed van de lijn af. Kijk de draden van de rij na: de linkersensor moet naar pin 3 en de rechter naar pin 11.

## deeper:infrared-reflection

Elke sensor heeft een infrarood-led en een lichtsensor naast elkaar. Witte tape en een lichte vloer kaatsen het meeste licht terug. Zwarte tape slokt het op. Een comparator op de rij maakt van elke meting HIGH (donker) of LOW (licht). De knop **Gevoeligheid** bepaalt waar hij omslaat.
