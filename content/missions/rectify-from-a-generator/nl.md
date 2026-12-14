## title

Gelijkrichten en afvlakken

## summary

Een functiegenerator zwaait twee kanten op. Een bruggelijkrichter en een condensator maken er een constante spanning van.

## complete

De brug liet het zwaaien van de generator één kant op stromen, en de condensator vulde de gaten tussen de bulten. Er blijft maar een kleine rimpel over, dus de led brandt gelijkmatig.

## step:add-bridge

De voeding is een **functiegenerator**. Zijn spanning zwaait 50 keer per seconde tussen + en −. Voeg een **bruggelijkrichter** toe. Zijn twee **~**-pootjes gaan naar de rode en zwarte draad. Zijn **+**-pootje gaat naar de weerstand.

## step:add-led

Voeg de **led** toe van de weerstand naar het **−**-pootje van de brug, lang pootje bij de weerstand. Druk op **Start**. Hij brandt, maar hij flikkert een beetje, 100 keer per seconde.

## step:add-capacitor

Voeg een **elektrolytische condensator** toe over het **+**- en **−**-pootje van de brug. Zijn lange pootje, gemarkeerd met **+**, gaat naar het **+**-pootje van de brug. Zet zijn **Capaciteit** op 470 µF. Druk op **Start**. De spanning blijft nu hoog tussen de bulten.

## hint:needs-generator

De voeding moet een functiegenerator zijn. Laat hem zoals hij is.

## hint:needs-bridge

Sleep een bruggelijkrichter uit de la **Onderdelen** op het bord.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:ac-not-joined

De twee pootjes gemarkeerd met ~ nemen de zwaaiende spanning op: een naar de rode draad, een naar de zwarte draad.

## hint:dc-not-to-resistor

Het +-pootje van de brug moet een kolom delen met de weerstand.

## hint:led-not-in-place

De led gaat van de weerstand naar het −-pootje van de brug: lang pootje bij de weerstand.

## hint:keep-running

Laat **Start** even doorlopen.

## hint:led-dark

De led blijft donker. Zit hij de goede kant op?

## hint:needs-capacitor

Sleep een elektrolytische condensator uit de la **Onderdelen** op het bord.

## hint:capacitor-not-in-place

De condensator gaat over het + en − pootje van de brug, met zijn +-pootje bij het +-pootje van de brug.

## hint:not-smooth

De spanning zakt nog steeds laag tussen de bulten. Zit de condensator op zijn plek?

## deeper:ripple

Zonder de condensator valt de uitgang van de brug 100 keer per seconde naar nul. De condensator slaat op elke piek lading op en geeft die terug in de gaten. Een grotere condensator geeft een kleinere rimpel. Een brug verliest ongeveer 1,4 V, omdat er telkens twee diodes geleiden.
