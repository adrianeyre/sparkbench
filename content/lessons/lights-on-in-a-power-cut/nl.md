## title

Licht bij een stroomstoring

## summary

Een accu-noodvoeding laadt op van het lichtnet. Als het net uitvalt, houdt de accu het licht aan.

## overview

Bij een **stroomstoring** valt het lichtnet uit. Lampen, koelkasten en routers stoppen allemaal.

Een **accu-noodvoeding** lost dat op. Zolang er stroom is, laadt hij een grote accu op. De accu voedt een **omvormer**, die netstroom maakt voor de lampen.

Als het net uitvalt, verandert er niets voor de lampen. Ze brandden al die tijd op de accu. De accu wordt alleen niet meer opgeladen.

## components

- **Lichtnet**: 230 V wisselspanning.
- **Accu-noodvoeding**: een accu van 24 V met een lader. Zijn groene lampje brandt tijdens het laden.
- **Omvormer**: maakt van de gelijkstroom van de accu netstroom.
- **Lamp**: 60 W.

## circuit

Druk op **Start**. De lamp brandt, en het groene laadlampje ook.

Selecteer het lichtnet en vink **Schakelaar aan** uit, zoals bij een stroomstoring. Het laadlampje gaat uit, maar de lamp blijft branden.

## maths

De lamp gebruikt {{ lamp.wattage : W }}. De omvormer heeft 90 % rendement en gebruikt zelf 10 W, dus de accu levert:

$$ P_battery = (P_lamp + 10) / 0.9 = {{ (lamp.wattage + 10) / 0.9 : W }} $$

Een accu van 24 V met 100 Ah slaat 2,4 kWh op, dus hij kan deze lamp vele uren laten branden.

## deeper:ups

De UPS (noodstroomvoeding) van een computer werkt zo. Een "online" UPS voedt zijn belasting altijd via de omvormer, dus er is helemaal geen onderbreking als het net uitvalt. Een goedkopere "standby" UPS voedt de belasting via het net en schakelt in een paar milliseconden over op zijn omvormer als het net uitvalt.
