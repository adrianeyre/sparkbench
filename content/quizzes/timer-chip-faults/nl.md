## title

Fouten in timerchips

## summary

Elke timerchip zou een led moeten laten knipperen. Zoek de fout in elke schakeling.

## question:icm7555-reset

De led knippert nooit. Welke draad gaat naar de verkeerde rail?

## hint:icm7555-reset

Pin 4 (reset) moet hoog worden gehouden om de timer te laten lopen.

## explain:icm7555-reset

De draad van pin 4 gaat naar de −-rail. Een lage reset stopt de ICM7555, en zijn uitgang blijft laag.

## question:tlc555-no-power

De led knippert nooit. Welke draad zit op de verkeerde plek?

## hint:tlc555-no-power

Pin 8 is de voeding van de chip. Volg zijn draad.

## explain:tlc555-no-power

De draad naar pin 8 zit één kolom ernaast, dus de TLC555 heeft geen stroom.

## question:lmc555-led-backwards

De LMC555 loopt, maar de led brandt nooit. Wat is er mis?

## hint:lmc555-led-backwards

Controleer welke kant de led op wijst.

## explain:lmc555-led-backwards

De led zit verkeerd om, dus hij blokkeert de stroom van de uitgang.

## question:icm7556-second-reset

De groene led knippert, maar de rode nooit. Welke draad gaat naar de verkeerde rail?

## hint:icm7556-second-reset

Elke timer heeft zijn eigen resetpin: 4 en 10.

## explain:icm7556-second-reset

Pin 10 is met − verbonden, dus de tweede timer van de ICM7556 wordt in reset gehouden. De eerste timer loopt nog steeds.

## question:icm7556-no-power

Geen van beide leds knippert. Welke draad zit op de verkeerde plek?

## hint:icm7556-no-power

Pin 14 is de voeding van de chip.

## explain:icm7556-no-power

De draad naar pin 14 zit één kolom ernaast, dus geen van beide timers heeft stroom.
