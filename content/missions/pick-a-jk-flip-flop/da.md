## title

Vælg en JK-flip-flop

## summary

Med J og K holdt høje skifter en JK-flip-flop ved hver clockflanke.

## complete

Hvert tryk skiftede LED'en: tændt, så slukket, så tændt igen. Med både J og K høje skifter JK-flip-floppen. 74HCT112 og 74LS112 rummer to af dem hver.

## step:add-chip

En **trykknap** er klar til at være clock. Tilføj en **JK-flip-flop**-chip på tværs af mellemrummet i midten, ved den. Enhver duer: en 74HCT112 eller en 74LS112.

## step:add-led

Tilføj en 330 Ω-**modstand** og en rød **LED** fra Q-udgangen til −siden. Tryk på **Kør**. Tryk én gang på knappen med **Tryk og hold**. LED'en lyser. Tryk igen, og den slukker.

## hint:needs-chip

Træk JK-flip-flop-chippen fra skuffen **Dele** til mellemrummet i midten.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:did-not-toggle

LED'en er slukket. Tryk på clockknappen én gang og slip. Denne chip skifter, når clocken falder, altså når du slipper.

## deeper:toggle

En JK-flip-flop har to styreindgange. J=1, K=0 sætter Q højt. J=0, K=1 sætter det lavt. J=1, K=1 får det til at **skifte**. Denne chip reagerer, når clocken falder fra høj til lav.
