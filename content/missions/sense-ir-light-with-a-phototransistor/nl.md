## title

Detecteer IR-licht met een fototransistor

## summary

Een IR-fototransistor laat stroom door als infrarood licht hem raakt. Gebruik er een om een led te laten branden als het IR donker wordt.

## complete

Je IR-detector werkt. Infrarood licht op de fototransistor laat stroom van zijn C-pootje naar zijn E-pootje lopen, dus C blijft laag. Onderbreek het infrarood en hij stopt met geleiden. C stijgt, en de NPN-transistor zet de led aan.

## step:add-photo

Voeg een **IR-fototransistor** toe. Zijn C-pootje gaat naar de kolom waar de twee weerstanden van 10 kΩ samenkomen. Zijn E-pootje komt bij de zwarte draad. Druk op **Start**. Het IR-licht is fel, dus de led blijft donker.

## step:cut-the-ir

Selecteer de fototransistor en schuif het **IR-licht** omlaag naar 0,01 mW/cm². De led gaat aan.

## tip:cut-the-ir

Selecteer de fototransistor en schuif dan het **IR-licht** omlaag terwijl de Schakeling loopt.

## hint:needs-photo

Sleep een **IR-fototransistor** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:photo-not-in-loop

Er loopt geen stroom door de fototransistor. Zijn C-pootje moet in dezelfde kolom zitten als de twee weerstanden van 10 kΩ, en zijn E-pootje in die van de zwarte draad.

## hint:e-not-to-minus

Het E-pootje van de fototransistor moet in dezelfde kolom zitten als de zwarte draad.

## hint:led-dark

De led brandt, maar het IR-licht is fel. Controleer de pootjes van de fototransistor.

## hint:led-lit-early

De led brandt, maar het IR-licht is fel. Controleer de pootjes van de fototransistor.

## hint:led-lit

De ledstroom klopt nog niet.

## hint:ir-still-bright

De led is nog steeds donker. Selecteer de fototransistor en schuif het **IR-licht** omlaag naar 0,01 mW/cm².

## deeper:invisible-light

Je ogen kunnen infrarood licht niet zien, maar een fototransistor wel. Licht op zijn basisgebied maakt een stroom, die wordt versterkt zoals de stroom in de basis van een transistor. Hij wordt gebruikt in afstandsbedieningen, lijnsensoren en alarmen met een onderbroken lichtstraal.
