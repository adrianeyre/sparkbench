## title

Storingen in sensorlampen

## summary

Elke sensor laat in rust een led branden. Eén fout heeft dat tegengehouden. Zoek de fout in elke schakeling.

## question:ldr-lamp-backwards

De GL5516 laat stroom door bij kamerlicht, maar de led blijft donker. Wat is er mis?

## hint:ldr-lamp-backwards

Controleer welke kant de led op wijst.

## explain:ldr-lamp-backwards

De led zit verkeerd om, dus hij blokkeert de stroom.

## question:ldr-lamp-huge-resistor

De led is veel te zwak om te zien. Welk onderdeel heeft de verkeerde waarde?

## hint:ldr-lamp-huge-resistor

Lees de waarde van de weerstand af.

## explain:ldr-lamp-huge-resistor

De weerstand is 10 MΩ, veel te groot. Ongeveer 330 Ω laat de led branden als de LDR in kamerlicht zit.

## question:ntc-loose

De led blijft donker. Welk onderdeel zit op de verkeerde plek?

## hint:ntc-loose

Controleer beide pootjes van de thermistor.

## explain:ntc-loose

Eén pootje van de thermistor zit in een eigen rij, dus de lus is onderbroken.

## question:heat-led-backwards

De warmteschakelaarmodule houdt OUT laag in een koele kamer, dus de led zou moeten branden. Hij blijft donker. Wat is er mis?

## hint:heat-led-backwards

Controleer welke kant de led op wijst.

## explain:heat-led-backwards

De led zit verkeerd om, dus hij blokkeert de stroom.

## question:gas-ground-loose

In schone lucht houdt de gassensormodule OUT laag, dus de led zou moeten branden. Hij blijft donker. Wat is er mis?

## hint:gas-ground-loose

Controleer de GND-pin van de module.

## explain:gas-ground-loose

De GND-pin van de module zit in een eigen rij. OUT heeft geen pad naar aarde, dus er loopt geen stroom door de led.

## question:water-out-loose

Bij droge plaatjes houdt de watersensormodule OUT laag, dus de led zou moeten branden. Hij blijft donker. Wat is er mis?

## hint:water-out-loose

Volg de OUT-pin van de module naar de led.

## explain:water-out-loose

De OUT-pin van de module zit in een eigen rij. Hij is met niets verbonden, dus er bereikt geen stroom de led.
