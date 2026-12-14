## title

Vælg en port med fire indgange

## summary

En AND med fire indgange tænder en LED, kun når alle fire kontakter er tændt.

## complete

AND med 4 indgange kræver, at alle fire kontakter er tændt. Porte med fire indgange findes som AND, NAND, OR og NOR i 74HC- og CD4000-serien.

## step:add-chip

En **DIP-kontakt** med fire kontakter er klar, alle tændt. Tilføj en portchip med fire indgange hen over midtergabet. Denne mission bruger AND-udgaven, 74HC21. CD4082 er den samme port i 4000-serien.

## step:add-led

Tilføj en 330 Ω **modstand** og en grøn **LED** fra chippens udgang til −-siden. Tryk på **Kør**. Alle fire indgange er høje, så LED'en lyser.

## hint:needs-gate

Træk chippen med porten med 4 indgange fra skuffen **Dele** til midtergabet.

## hint:short-circuit

- og − er forbundet direkte. Fjern den Ledning, der forbinder dem.

## hint:needs-led

Træk en LED fra skuffen **Dele**.

## hint:led-off-when-it-should-be-on

LED'en er slukket. Tjek, at alle fire kontakter er tændt, og at chippen er AND-udgaven (74HC21).

## deeper:unused

En port med 4 indgange har ingen ledige indgange: alle fire skal sættes. På en rigtig chip kan en ubrugt indgang opfange støj. Hold altid hver indgang høj eller lav.
