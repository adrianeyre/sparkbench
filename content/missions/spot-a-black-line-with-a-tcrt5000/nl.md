## title

Zie een zwarte lijn met een TCRT5000

## summary

Een TCRT5000 schijnt infrarood op de grond en let op wat terugkaatst. Een zwarte lijn stuurt minder terug.

## complete

Je lijndetector werkt. De TCRT5000 heeft een infrarood-led en een fototransistor naast elkaar. Witte grond kaatst veel licht terug, dus de fototransistor geleidt en de led blijft uit. Een zwarte lijn kaatst weinig terug, de fototransistor stopt en de NPN-transistor laat de led branden.

## step:add-sensor

Voeg een **reflectiesensor TCRT5000** toe. Zijn A-pootje gaat naar de weerstand van 220 Ω en zijn K-pootje bij de zwarte draad. Zijn C-pootje gaat naar de pull-upweerstand van 10 kΩ en zijn E-pootje bij de zwarte draad. Druk op **Start**. De grond is wit, dus de led blijft donker.

## step:cross-the-line

Selecteer de sensor en schuif **Oppervlak eronder** omlaag naar 5, bijna zwart. Er kaatst weinig licht terug en de led gaat aan.

## tip:cross-the-line

Selecteer de sensor en schuif dan **Oppervlak eronder** omlaag terwijl de Schakeling draait.

## hint:needs-sensor

Sleep een **reflectiesensor TCRT5000** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:k-not-to-minus

Het K-pootje van de sensor moet een kolom delen met de zwarte draad.

## hint:e-not-to-minus

Het E-pootje van de sensor moet een kolom delen met de zwarte draad.

## hint:sensor-not-in-loop

De pootjes van de sensor moeten de weerstanden raken: A gaat naar de weerstand van 220 Ω en C naar die van 10 kΩ.

## hint:led-dark

De led brandt, maar de grond is wit. Controleer de pootjes van de sensor.

## hint:led-lit-early

De led brandt, maar de grond is wit. Controleer de pootjes van de sensor.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:surface-still-white

De led is nog donker. Selecteer de sensor en schuif **Oppervlak eronder** omlaag richting zwart.

## deeper:distance-matters

De sensor werkt het best op ongeveer 2 of 3 mm van het oppervlak. Til je hem hoger, dan komt er minder licht terug, zelfs van wit papier. Daarom monteren lijnvolgrobots de sensoren laag, vlak boven de grond.
