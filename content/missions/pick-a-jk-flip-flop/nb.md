## title

Velg en JK-vippe

## summary

Med J og K holdt høye bytter en JK-vippe ved hver klokkeflanke.

## complete

Hvert trykk byttet LED-en: på, så av, så på igjen. Med både J og K høye bytter JK-vippen hele tiden. 74HCT112 og 74LS112 rommer to av dem hver.

## step:add-chip

En **trykknapp** er klar til å fungere som klokke. Legg til en **JK-vippe**-brikke på tvers av gapet i midten, ved den. Hvilken som helst duger: en 74HCT112 eller en 74LS112.

## step:add-led

Legg til en 330 Ω-**motstand** og en rød **LED** fra Q-utgangen til −siden. Trykk på **Kjør**. Trykk én gang på knappen med **Trykk og hold**. LED-en lyser. Trykk igjen, og den slukker.

## hint:needs-chip

Dra JK-vippe-brikken fra skuffen **Deler** til gapet i midten.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:did-not-toggle

LED-en er av. Trykk på klokkeknappen én gang og slipp. Denne brikken bytter når klokka faller, altså når du slipper.

## deeper:toggle

En JK-vippe har to styreinnganger. J=1, K=0 setter Q høyt. J=0, K=1 setter den lavt. J=1, K=1 får den til å **bytte**. Denne brikken reagerer når klokka faller fra høy til lav.
