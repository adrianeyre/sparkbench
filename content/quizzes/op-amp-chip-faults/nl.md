## title

Fouten in op-ampchips

## summary

Elke op-amp zou een led moeten laten branden. Zoek de ene fout in elke schakeling.

## question:tl072-unpowered

De led blijft donker. Welke draad zit op de verkeerde plek?

## hint:tl072-unpowered

Pin 8 van de chip is zijn voeding. Volg zijn draad.

## explain:tl072-unpowered

De draad naar pin 8 zit één kolom ernaast, dus de TL072 heeft geen stroom en zijn uitgang blijft op 0 V.

## question:ne5532-led-backwards

De uitgang van de NE5532 is hoog, maar de led blijft donker. Wat is er mis?

## hint:ne5532-led-backwards

Controleer welke kant de led op wijst.

## explain:ne5532-led-backwards

De led zit verkeerd om, dus hij blokkeert de stroom van de uitgang.

## question:mcp6002-ground

De led blijft donker. Welke draad gaat naar de verkeerde rail?

## hint:mcp6002-ground

Pin 4 van de chip moet naar − gaan.

## explain:mcp6002-ground

De draad van pin 4 gaat naar de +-rail. Beide voedingspins zitten op +, dus de MCP6002 heeft geen stroom.

## question:lm2904-reference

De LM2904 laat de led nooit branden. Welk onderdeel heeft de verkeerde instelling?

## hint:lm2904-reference

De −-ingang moet onder de +-ingang blijven, die op ongeveer 4,1 V zit.

## explain:lm2904-reference

De knop staat helemaal open, dus de −-ingang zit rond 4,75 V. Dat is boven de +-ingang van 4,1 V, dus de uitgang blijft laag.

## question:tl071-follower-loose

De led van de TL071-volger blijft donker. Welk onderdeel zit op de verkeerde plek?

## hint:tl071-follower-loose

Controleer of elk pootje van de ledweerstand een rij deelt met iets.

## explain:tl071-follower-loose

Eén pootje van de ledweerstand zit in een rij voor zichzelf, dus de uitgang kan de led niet bereiken.
