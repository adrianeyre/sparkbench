## title

Een PTC knijpt de stroom af

## summary

Een PTC-thermistor doet het tegenovergestelde van een NTC: hij krijgt meer weerstand als hij warm wordt. Gebruik hem om een led te beschermen.

## complete

Je beveiliging werkt. Een koude PTC is maar 1 kΩ, dus de led neemt ongeveer 5 mA op. Als de PTC opwarmt tot 100 °C, stijgt zijn weerstand naar meer dan 5 kΩ en daalt de stroom naar ongeveer 1 mA. Zo beschermt een PTC een schakeling: meer warmte betekent minder stroom, dus hij koelt weer af.

## step:add-ptc

Voeg een **PTC-thermistor** toe. Eén pootje gaat bij de rode draad en het andere bij de weerstand van 470 Ω. Druk op **Start**. Hij is koud, dus de led gloeit.

## step:heat-it

Selecteer de PTC en zet de **Temperatuur** op 100 °C. Zijn weerstand stijgt, dus de ledstroom daalt onder 2 mA.

## tip:heat-it

Selecteer de PTC-thermistor en schuif dan de **Temperatuur** omhoog terwijl de Schakeling draait.

## hint:needs-ptc

Sleep een **PTC-thermistor** uit de la **Onderdelen**.

## hint:short-circuit

De + en − kant zijn direct met elkaar verbonden. Haal de Draad weg die ze verbindt.

## hint:ptc-not-in-loop

De PTC, de weerstand en de led moeten één lus vormen van de rode draad naar de zwarte draad.

## hint:led-glow

De ledstroom klopt nog niet.

## hint:led-dim

De led is zwak of donker. Controleer of de PTC in de lus zit en geen Draad is.

## hint:led-weak

De ledstroom is nog niet laag genoeg.

## hint:ptc-still-cool

De stroom is nog hoog. Selecteer de PTC en zet de **Temperatuur** op 100 °C.

## deeper:ptc-fuse

Veel PTC-onderdelen zijn herstelbare zekeringen. Te veel stroom verwarmt ze, hun weerstand springt omhoog en de stroom zakt naar een straaltje. Als de fout verdwijnt en het onderdeel afkoelt, werkt het weer. De gesimuleerde PTC hier stijgt van 1 kΩ bij 25 °C naar ongeveer 5 kΩ bij 100 °C.
