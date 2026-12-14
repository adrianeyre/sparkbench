## title

Een donkerlicht met een dubbele op-amp

## summary

Elke dubbele op-amp kan als comparator werken. Gebruik er een om een led aan te zetten als een lichtsensor duisternis ziet.

## complete

Je donkerlicht werkt. De op-amp heeft geen terugkoppeling, dus hij vraagt alleen welke ingang hoger is. Als de kant van de lichtsensor boven de kant van de draaiknop uitkomt, springt de uitgang hoog en gaat de led branden. Een LM358, TL072, NE5532, MCP6002 of LM2904 zou deze klus allemaal kunnen doen.

## step:add-op-amp

Dit bord werkt op 5 V. Voeg een **dubbele op-amp** toe. Een **LM358** is een goed begin. Een **TL072**, **NE5532**, **MCP6002** of **LM2904** kan ook. Tel de pinnen vanaf de inkeping: pin 8 gaat naar de rode draad en pin 4 naar de zwarte. Pin 3 (+) komt bij de lichtsensor. Pin 2 (−) komt bij het middelste pootje van de draaiknop. Druk op **Start**.

## step:add-led

Voeg een **led** toe van de weerstand van 330 Ω naar de zwarte draad. Zijn lange pootje wijst naar de weerstand. Druk op **Start**. De kamer is licht, dus de led is uit. Selecteer de lichtsensor en schuif het **Lichtniveau** omlaag naar 1 lux.

## hint:needs-op-amp

Sleep een dubbele op-amp uit de lade **Onderdelen**. Een LM358 is een goede keuze.

## hint:short-circuit

De plus- en de minkant zijn direct verbonden. Haal de draad weg die ze verbindt.

## hint:no-power

Pin 8 moet in dezelfde kolom zitten als de rode draad. Pin 4 moet in dezelfde kolom zitten als de zwarte draad.

## hint:plus-not-on-sensor

Pin 3 (de +-ingang van de eerste op-amp) moet in dezelfde kolom zitten als de lichtsensor.

## hint:minus-not-on-knob

Pin 2 (de −-ingang van de eerste op-amp) moet in dezelfde kolom zitten als het middelste pootje van de draaiknop.

## hint:led-not-on-output

De weerstand en de led moeten een keten vormen van pin 1, de uitgang, naar de zwarte draad. Het lange pootje van de led wijst naar de weerstand.

## hint:led-current

De led doet nog niet wat hij moet doen.

## hint:still-bright

De led is donker. Maak het donker: selecteer de lichtsensor en verlaag het **Lichtniveau** terwijl de schakeling loopt.

## deeper:low-supply

Alle dubbele op-amps hier hebben dezelfde acht pootjes, dus ze zijn vrij verwisselbaar. Controleer wel de voeding. De MCP6002 is een onderdeel van 5,5 V. Hij zou beschadigd raken door 9 V. Daarom werkt dit bord op 5 V, wat ze allemaal accepteren. De MCP6002 kan zijn uitgang ook bijna tot aan elke rail laten zwaaien. Een LM358 of LM2904 stopt ongeveer 1,5 V onder de voeding.
