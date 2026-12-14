## title

Zonnepanelen op het dak

## summary

Een paneel op het dak voedt een omvormer, die de lampen in een huis laat branden. Het paneel moet meer vermogen leveren dan ze gebruiken.

## overview

Zonnepanelen op een dak kijken naar de zon. Elk geeft tot ongeveer 300 W in volle zon. Een **omvormer** maakt van hun gelijkstroom netstroom voor het huis.

De omvormer is niet perfect. Hij verliest wat vermogen als warmte, en gebruikt een beetje om zelf te draaien. Dus de panelen moeten meer leveren dan de lampen en de rest gebruiken.

Als de zon achter een wolk gaat, leveren de panelen minder. Echte huizen zitten ook aan het net, dat het verschil aanvult.

## components

- **Zonnepaneel**: 300 W in volle zon.
- **Omvormer**: ongeveer 90 % rendement, en hij gebruikt zelf 10 W.
- **Twee lampen**: een lamp van 100 W in de keuken en een van 60 W in de gang.

## circuit

Druk op **Start**. Beide lampen branden. Selecteer het zonnepaneel om zijn spanning en stroom te zien.

Schuif het **Zonlicht** langzaam omlaag. Eerst blijven de lampen aan. Als het paneel niet meer genoeg vermogen kan leveren, daalt zijn spanning en stopt de omvormer.

## maths

De lampen gebruiken {{ kitchen.wattage + hall.wattage : W }}. De omvormer doet er 10 W bij en heeft 90 % rendement, dus het paneel moet leveren:

$$ P_panel = (P_lamps + 10) / 0.9 = {{ (kitchen.wattage + hall.wattage + 10) / 0.9 : W }} $$

De simulator meet {{ P(panel) }} uit het paneel.

## deeper:mppt

Een paneel geeft zijn grootste vermogen bij één spanning, hier ongeveer 31 V: zijn maximumvermogenspunt. Echte omvormers verschuiven steeds hun ingangsspanning om dat punt te vinden als het licht verandert. Dat heet MPPT, maximum power point tracking. Panelen op een dak worden vaak in strings van tien of meer geschakeld, dus de omvormer ziet een paar honderd volt.
