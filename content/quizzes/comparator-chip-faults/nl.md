## title

Fouten in comparatorchips

## summary

Elke comparator zou zijn uitgang laag moeten trekken en de led moeten laten branden. Zoek wat hem tegenhoudt.

## question:lm2903-unpowered

De led blijft donker. Welke draad zit op de verkeerde plek?

## hint:lm2903-unpowered

Een chip heeft stroom nodig op zijn voedingspin. Volg hem naar de +-rail.

## explain:lm2903-unpowered

De draad naar de voedingspin van de LM2903 zit één kolom ernaast. Zonder stroom kan hij zijn uitgang niet laag trekken.

## question:lm2903-led-backwards

De LM2903 trekt laag, maar de led blijft donker. Wat is er mis?

## hint:lm2903-led-backwards

Welke kant moet de led op wijzen, tussen + en de uitgang?

## explain:lm2903-led-backwards

De led zit verkeerd om, dus hij blokkeert de stroom naar de uitgang.

## question:lm2901-reference

De led blijft donker. Welke weerstand heeft de verkeerde waarde?

## hint:lm2901-reference

De +-ingang moet onder de −-ingang liggen. Welke weerstand bepaalt de +-ingang?

## explain:lm2901-reference

De onderste weerstand op de +-ingang is 47 kΩ, niet 4,7 kΩ. Dat tilt de +-ingang boven de −-ingang, dus de uitgang van de LM2901 blijft uit.

## question:lm2901-unpowered

De led blijft donker. Welke draad zit op de verkeerde plek?

## hint:lm2901-unpowered

Pin 3 van de chip is zijn voeding.

## explain:lm2901-unpowered

De draad naar pin 3 zit één kolom ernaast, dus de LM2901 heeft geen stroom.
