## title

Udløs et lydmodul

## summary

Nogle moduler venter på en udløser. Et tryk på en knap får et lydeffektmodul eller en tromme til at spille én gang.

## complete

Modulet spiller én gang, når du trykker på knappen. Mens knappen er oppe, holder en svag modstand inde i modulet TRIG på 0 V. Når du trykker på knappen, forbindes TRIG til +, så den går høj, og modulet starter sin lyd. En dørklokke, en tromme, en stortrommepad eller et lasermodul virker alle på samme måde.

## step:add-module

Tilføj et **udløst lydmodul**. Et **Lydeffektmodul** er en god start. En **Dørklokke**, et **Trommemodul**, en **Stortrommepad** eller et **Laserlydmodul** duer også. Dets VCC-ben går til den røde ledning og dets GND-ben til den sorte ledning. Lad dets TRIG-ben stå i en kolonne for sig selv for nu.

## step:add-button

Tilføj en **trykknap** fra den røde ledning til modulets TRIG-ben. Tryk på **Kør**, markér så knappen og brug **Tryk og hold**.

## hint:needs-module

Træk et **udløst lydmodul** fra skuffen **Dele**.

## hint:short-circuit

Plussiden og minussiden er forbundet direkte. Fjern ledningen, der forbinder dem.

## hint:module-power

Modulets VCC-ben skal dele kolonne med den røde ledning.

## hint:module-ground

Modulets GND-ben skal dele kolonne med den sorte ledning.

## hint:needs-button

Træk en **trykknap** fra skuffen **Dele**.

## hint:trigger-low

Udløseren er stadig lav. Hold knappen nede med **Tryk og hold**, og tjek, at den forbinder + til TRIG-benet.

## deeper:edge-trigger

Disse moduler starter på den stigende flanke, i det øjeblik TRIG går fra lav til høj. Så spiller de til ende, selv hvis du slipper med det samme. Den svage modstand indeni holder TRIG på 0 V, så indgangen aldrig flyder, og modulet aldrig spiller af sig selv.
