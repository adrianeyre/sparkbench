## title

Utløs en lydmodul

## summary

Noen moduler venter på en utløser. Et trykk på en knapp får en lydeffektmodul eller en tromme til å spille én gang.

## complete

Modulen spiller én gang når du trykker på knappen. Mens knappen er oppe, holder en svak motstand inne i modulen TRIG på 0 V. Når du trykker på knappen, kobles TRIG til +, så den går høy, og modulen starter lyden sin. En dørklokke, en tromme, en stortrommepad eller en lasermodul fungerer alle på samme måte.

## step:add-module

Legg til en **utløst lydmodul**. En **Lydeffektmodul** er en god start. En **Dørklokke**, en **Trommemodul**, en **Stortrommepad** eller en **Laserlydmodul** går også bra. Dens VCC-ben går til den røde ledningen og dens GND-ben til den svarte ledningen. La TRIG-benet stå i en kolonne for seg selv foreløpig.

## step:add-button

Legg til en **trykknapp** fra den røde ledningen til modulens TRIG-ben. Trykk på **Kjør**, velg så knappen og bruk **Trykk og hold**.

## hint:needs-module

Dra en **utløst lydmodul** fra skuffen **Deler**.

## hint:short-circuit

Plussiden og minussiden er koblet direkte sammen. Fjern ledningen som kobler dem.

## hint:module-power

Modulens VCC-ben må dele kolonne med den røde ledningen.

## hint:module-ground

Modulens GND-ben må dele kolonne med den svarte ledningen.

## hint:needs-button

Dra en **trykknapp** fra skuffen **Deler**.

## hint:trigger-low

Utløseren er fortsatt lav. Hold inne knappen med **Trykk og hold**, og sjekk at den kobler + til TRIG-benet.

## deeper:edge-trigger

Disse modulene starter på den stigende flanken, i øyeblikket TRIG går fra lav til høy. Så spiller de til slutten, selv om du slipper med en gang. Den svake motstanden inni holder TRIG på 0 V, så inngangen aldri flyter og modulen aldri spiller av seg selv.
