## title

De broodrooster die opspringt

## summary

Een beveiliging zet de broodrooster één keer uit, als het brood klaar is, en blijft uit.

## overview

Een broodrooster houdt je brood niet warm. Hij verwarmt het één keer, stopt dan en laat het opspringen.

Zijn schakelaar is dus een **beveiliging**, geen gewone thermostaat. Die gaat één keer open als het heet genoeg is, en blijft dan open. Hij sluit niet weer als de broodrooster afkoelt. Voor de volgende snee moet je de hendel weer omlaag drukken.

Waterkokers werken net zo. Stoom raakt een bimetaalschijfje, dat omklapt en de waterkoker uitzet.

## components

- **Lichtnet**: 230 V wisselspanning.
- **Thermostaat**: zijn **Werking** staat op **Eén keer uitschakelen**, bij 150 °C.
- **Verwarmingselement**: 1000 W. Alleen zou het 250 °C halen.

## circuit

Druk op **Start** en selecteer het verwarmingselement. Het warmt snel op.

Bij 150 °C gaat de beveiliging open. Het element begint af te koelen, en de beveiliging blijft open, ook als het weer koud is. Selecteer de thermostaat om zijn contacten te zien.

Druk weer op **Start** voor de volgende snee.

## maths

Als het aan bleef, zou het element {{ heater.maxTemperature : °C }} halen. Het schakelt uit bij {{ thermostat.setTemperature : °C }}. De tijd die dat duurt is:

$$ t = τ × ln((T_max − 20) / (T_max − T_cut)) $$

Met een opwarmtijd τ van {{ heater.warmUpTime : s }} is dat ongeveer {{ heater.warmUpTime * 0.83 : s }}. Zet de ingestelde temperatuur hoger voor bruiner brood.

## deeper:real-toasters

Veel echte broodroosters gebruiken een timer, geen thermostaat. Een kleine condensator laadt op via een weerstand; als hij een bepaalde spanning haalt, laat een elektromagneet de hendel los en springt het brood op. De bruiningsknop verandert de weerstand, en dus de tijd. Oude broodroosters gebruikten een bimetaalstrip met een eigen klein verwarmingselement.
