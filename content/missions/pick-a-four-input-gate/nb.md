## title

Velg en port med fire innganger

## summary

En OG med fire innganger tenner en LED bare når alle fire bryterne er på.

## complete

OG-porten med 4 innganger trenger alle fire bryterne på. Porter med fire innganger finnes som OG, NOG, ELLER og NELLER, i 74HC- og CD4000-serien.

## step:add-chip

En **DIP-bryter** med fire brytere er klar, alle på. Legg til en portbrikke med fire innganger over midtgapet. Denne oppgaven bruker OG-porten, 74HC21. CD4082 er den samme porten i 4000-serien.

## step:add-led

Legg til en 330 Ω **motstand** og en grønn **LED** fra utgangen på brikken til −-siden. Trykk på **Kjør**. Alle fire inngangene er høye, så LED-en lyser.

## hint:needs-gate

Dra portbrikken med 4 innganger fra skuffen **Deler** til midtgapet.

## hint:short-circuit

- og − er koblet sammen direkte. Fjern Ledningen som kobler dem.

## hint:needs-led

Dra en LED fra skuffen **Deler**.

## hint:led-off-when-it-should-be-on

LED-en er av. Sjekk at alle fire bryterne er på, og at brikken er OG-porten (74HC21).

## deeper:unused

En port med 4 innganger har ingen ledige innganger: alle fire må settes. På en ekte brikke kan en inngang som står åpen, fange opp støy. Hold alltid hver inngang høy eller lav.
