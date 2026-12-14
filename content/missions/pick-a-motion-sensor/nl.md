## title

Kies een bewegingssensor

## summary

Een PIR of een mini-PIR zet zijn uitgang hoog als er iets warms dichtbij beweegt. Laat er een led mee branden.

## complete

Je bewegingslicht werkt. Als er niets beweegt, blijft de OUT-pin van de module laag. Komt er iemand binnen bereik, dan gaat OUT hoog en brandt de led. Een PIR voelt lichaamswarmte die beweegt.

## step:add-module

Voeg een **bewegingssensor**-module toe. De **PIR-bewegingssensor** of de **Mini-PIR-sensor** kan. Zijn VCC komt bij de rode draad, zijn GND bij de zwarte draad en zijn OUT bij de weerstand van 330 Ω. Druk op **Start**. Er is niemand in de buurt, dus de led blijft donker.

## step:someone-comes

Selecteer de module en zet de **Afstand tot obstakel** omlaag naar 100 cm, alsof er iemand aan komt lopen. De led gaat branden.

## tip:someone-comes

Selecteer de module en schuif dan de **Afstand tot obstakel** omlaag terwijl de schakeling draait.

## hint:needs-module

Sleep een **bewegingssensor**-module uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:vcc-not-to-plus

De VCC van de module moet een kolom delen met de rode draad.

## hint:gnd-not-to-minus

De GND van de module moet een kolom delen met de zwarte draad.

## hint:out-not-to-led

De OUT van de module moet een kolom delen met de weerstand van 330 Ω.

## hint:led-dark

De led brandt, maar er is niemand in de buurt. Controleer of OUT niet met de rode draad is verbonden.

## hint:led-lit-early

De led brandt, maar er is niemand in de buurt. Controleer of OUT niet met de rode draad is verbonden.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:nobody-near

De led is nog donker. Selecteer de module en zet de **Afstand tot obstakel** omlaag naar 100 cm.

## deeper:three-kinds

Een PIR-sensor (passief infrarood) let op een warm lichaam dat door zijn gezichtsveld beweegt. De mini-PIR doet hetzelfde in een kleinere behuizing. De RCWL-0516-radarmodule is anders: hij zendt radiogolven uit en luistert naar beweging in wat terugkaatst. Zo kijkt hij door dunne wanden en plastic heen, wat een PIR niet kan.
